"""Find candidate references without executing or publishing incoming files."""
import argparse
import json
import os
import re
import shutil
import stat
import tarfile
import tempfile
import zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]
SKIP = {"node_modules", "__pycache__", "venv", "dist", "build", "target"}
BUNDLED = {"skills","episode15","episode-v3","src","qa","docs","scripts","templates",
           "renders","public","episodes","package-lock.json","package.json","cast.md",
           "LICENSE-Mishanya","AGENTS.md","README.md","CLAUDE.md","GEMINI.md"}
GROUPS = {
 "text": "txt md rtf srt vtt doc docx odt pdf csv tsv xls xlsx ppt pptx json yaml yml pages html ass",
 "image": "png jpg jpeg webp heif heic avif tiff tif bmp svg gif psd ai kra exr dng",
 "audio": "wav m4a aiff mp3 aac ogg opus flac wma amr",
 "video": "mp4 mov m4v mkv webm avi flv ts mts mpeg mpg 3gp",
 "scene": "blend obj glb gltf fbx dae usd usdz aep prproj",
 "archive": "zip tar tgz gz bz2 tbz2 txz xz 7z rar zst"
}
LIMIT = 2 * 1024**3
COUNT = 2000


def kind(p):
    for group, exts in GROUPS.items():
        if p.suffix.lower().lstrip('.') in exts.split():
            return group
    return "other"


def allowed(p):
    return not (p.name.startswith(('.', '~')) or p.name.lower() in SKIP or
                p.suffix.lower() in {'.pem','.key','.pfx','.kdbx','.p12'} or
                re.search(r'(?i)^(credentials|secrets?|passwords?|id_rsa|tokens?)([._-]|$)',p.name)
                or p.is_symlink() or getattr(p,'is_junction',lambda:False)())


def walk(path):
    if not allowed(path):
        return
    if path.is_file():
        yield path
    elif path.is_dir():
        for child in sorted(path.iterdir()):
            if path == ROOT and child.name in BUNDLED:
                continue
            yield from walk(child)


def unpack(file):
    # Flat, numbered output prevents traversal, overwrites and junction attacks.
    if zipfile.is_zipfile(file):
        archive = zipfile.ZipFile(file)
        def entries():
            for i in archive.infolist():
                if i.is_dir():
                    continue
                if stat.S_ISLNK(i.external_attr >> 16) or i.flag_bits & 1:
                    raise ValueError("link or encrypted entry")
                yield i.filename, i.file_size, lambda: archive.open(i)
    elif tarfile.is_tarfile(file):
        archive = tarfile.open(file)
        def entries():
            for i in archive:
                if i.isdir():
                    continue
                if not i.isfile():
                    raise ValueError("non-file entry")
                yield i.name, i.size, lambda: archive.extractfile(i)
    else:
        return None
    target = ROOT / "build" / "incoming"
    target.mkdir(exist_ok=True, parents=True)
    dest = Path(tempfile.mkdtemp(dir=target))
    result, total = [], 0
    try:
        with archive:
            for n,(name,size,opener) in enumerate(entries(),1):
                p = PurePosixPath(name.replace(chr(92),'/'))
                if p.is_absolute() or '..' in p.parts or ':' in name or not p.name:
                    raise ValueError("invalid archive path")
                total += size
                if size < 0 or total > LIMIT or n > COUNT:
                    raise ValueError("archive exceeds 2 GiB or 2000 files")
                if any(part.startswith('.') for part in p.parts) or not allowed(Path(p.name)):
                    continue
                leaf = re.sub(r'[^\w. -]', '_', p.name)[-120:].rstrip('. ')
                out = dest / (str(n)+'-'+leaf)
                with opener() as src, out.open('xb') as dst:
                    left = size
                    while left:
                        block = src.read(min(left, 1024**2))
                        if not block:
                            raise ValueError("truncated file")
                        dst.write(block)
                        left -= len(block)
                result.append(dict(source=name, path=str(out), kind=kind(out), size=size))
        return result
    except Exception:
        shutil.rmtree(dest)
        raise


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('paths',nargs='*')
    parser.add_argument('--unpack',action='store_true')
    a = parser.parse_args()
    output = []
    for path in a.paths or [ROOT]:
        p = Path(path).absolute()
        if not p.exists():
            output.append(dict(path=str(p),error='not found'))
            continue
        for f in walk(p):
            row = dict(path=str(f),kind=kind(f),size=f.stat().st_size)
            if a.unpack and kind(f)=='archive':
                try:
                    row['contents'] = unpack(f)
                    if row['contents'] is None:
                        row['error']='use a format-specific reader'
                except (ValueError,RuntimeError,OSError,EOFError,zipfile.BadZipFile,tarfile.TarError) as e:
                    row['error']=str(e)
            output.append(row)
    print(json.dumps(output,ensure_ascii=False,indent=2))
    if not output:
        print("Есть свой сценарий или придумать три идеи для ролика?")


if __name__ == '__main__':
    main()
