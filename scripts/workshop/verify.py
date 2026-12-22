"""Check the shipped archives with local CPython and the project dependencies."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
from zipfile import ZipFile

source = Path(__file__).resolve().parents[2] / "public/backend"
catalog = json.loads((source / "catalog.json").read_text(encoding="utf-8"))
for key, kit in catalog.items():
    with tempfile.TemporaryDirectory() as temp:
        with ZipFile(source / f"{key}.zip") as archive:
            archive.extractall(temp)
        folder = Path(temp)
        for n, step in enumerate(kit["steps"], 1):
            command = [sys.executable, "check.py", str(n)]
            blank = subprocess.run(command, cwd=temp, capture_output=True, timeout=45)
            assert blank.returncode and b"FAIL " in blank.stderr, (key, n, blank)
            path = folder / step["file"]
            earlier = path.read_text(encoding="utf-8") if step["action"] == "Append to" else ""
            path.write_text(earlier + "\n" + step["code"] + "\n", encoding="utf-8")
            subprocess.run(command, cwd=temp, check=True, timeout=45)
        if kit.get("run"):
            subprocess.run([sys.executable, "check.py"], cwd=temp, check=True, timeout=100)
        if key == "shelf":
            for args in (["makemigrations","shelf"], ["migrate"], ["check"]):
                subprocess.run([sys.executable,"manage.py",*args], cwd=temp, check=True)
        if key == "jobs":
            subprocess.run([sys.executable,"worker.py"], cwd=temp, check=True, timeout=10)
print("Verified all starter and reference checkpoints.")
