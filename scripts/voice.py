"""Local Rob Run V3 voice continuity. Use scripts/voice.mjs for setup."""
import hashlib
import json
import os
import shutil
import sys
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".cache/voice/base"
os.chdir(ROOT)
os.environ.update(HF_HUB_OFFLINE="1", HF_HUB_DISABLE_TELEMETRY="1", TOKENIZERS_PARALLELISM="false")
roles = json.loads(Path("scripts/voices.json").read_text(encoding="utf-8-sig"))
manifest = json.loads(Path("scripts/voice-model.json").read_text(encoding="utf-8-sig"))


def sha(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def prepare():
    for role in roles.values():
        if sha(Path(role["file"])) != role["sha256"]:
            raise ValueError("Restore the approved WAV from Git: " + role["file"])
    for name, (size, digest) in manifest["files"].items():
        path = CACHE / name
        path.parent.mkdir(parents=True, exist_ok=True)
        if path.exists() and path.stat().st_size == size and sha(path) == digest:
            continue
        part = path.with_suffix(path.suffix + ".part")
        url = f'https://huggingface.co/{manifest["repo"]}/resolve/{manifest["revision"]}/{name}'
        print("Downloading", name, size, flush=True)
        if part.exists() and part.stat().st_size >= size and sha(part) != digest:
            part.unlink()
        if not part.exists() or part.stat().st_size != size:
            if shutil.which("curl"):
                cmd = ["curl", "-fsSL", "--retry", "4", "--connect-timeout", "30",
                       "--proto", "=https", "--proto-redir", "=https", "-o", str(part)]
                if subprocess.run(cmd + ["-C", "-", url]).returncode:
                    subprocess.run(cmd + [url], check=True)
            else:
                import requests
                with requests.get(url, stream=True, timeout=(30, 180)) as res:
                    res.raise_for_status()
                    with part.open("wb") as stream:
                        for chunk in res.iter_content(2**20):
                            stream.write(chunk)
        if part.stat().st_size != size or sha(part) != digest:
            part.unlink()
            raise ValueError("Download failed integrity check. Retry: " + name)
        part.replace(path)


def main(args):
    prepare()
    import torch
    import soundfile as sf
    from qwen_tts import Qwen3TTSModel
    if args == ["setup"]:
        print("Voice runtime ready, model and both V3 references verified")
        return
    hero, text, dest = args
    role = roles[hero]
    out = Path(dest)
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.exists():
        raise FileExistsError(out)
    torch.manual_seed(278)
    torch.set_num_threads(min(7, os.cpu_count() or 1))
    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    dtype = torch.float16 if device.startswith("cuda") else torch.float32
    print("Loading", manifest["repo"], device, hero, flush=True)
    model = Qwen3TTSModel.from_pretrained(str(CACHE), device_map=device, dtype=dtype,
                                        attn_implementation="sdpa", local_files_only=True)
    with torch.inference_mode():
        wav, rate = model.generate_voice_clone(
            text=text, language="Russian", ref_audio=str(ROOT / role["file"]),
            ref_text=role["text"], x_vector_only_mode=False,
            max_new_tokens=max(96, len(text) * 3))
    with out.open("xb") as stream:
        sf.write(stream, wav[0], rate, format="WAV", subtype="PCM_16")
    print(out, rate, "Hz", round(len(wav[0])/rate, 2), "s")


if __name__ == "__main__":
    main(sys.argv[1:])
