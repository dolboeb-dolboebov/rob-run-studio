from pathlib import Path
import tempfile, zipfile, tarfile, io, json, subprocess, sys
with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    (root/"черновик.txt").write_text("Двое в гараже", encoding="utf8")
    (root/"ref.unknown").write_bytes(b"sample")
    (root/".env").write_text("ignored")
    with zipfile.ZipFile(root/"story.zip","w") as z:
        z.writestr("a/сцена.md","Погоня")
        z.writestr("b/сцена.md","Финал")
    with zipfile.ZipFile(root/"bad.zip","w") as z:
        z.writestr("../out.txt","reject")
    with tarfile.open(root/"fx.tar.gz","w:gz") as t:
        entry=tarfile.TarInfo("take.wav")
        entry.size=3
        t.addfile(entry,io.BytesIO(b"wav"))
    data = subprocess.check_output([sys.executable,"-X","utf8","scripts/intake.py","--unpack",folder])
    items = {Path(i["path"]).name:i for i in json.loads(data)}
    assert len(items)==5 and "error" in items["bad.zip"]
    assert items["ref.unknown"]["kind"]=="other"
    assert items["черновик.txt"]["kind"]=="text"
    assert items["fx.tar.gz"]["contents"][0]["kind"]=="audio"
    assert [Path(k["path"]).read_text(encoding="utf8") for k in items["story.zip"]["contents"]]==["Погоня","Финал"]
    print("OK: mixed references, Unicode, duplicate names, hidden files, ZIP, TAR.GZ, unsafe paths")
