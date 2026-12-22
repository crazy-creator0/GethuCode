"""Local checkpoint runner. Run python check.py 1, or python check.py for all."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent
checks = json.loads((ROOT / "checks.json").read_text(encoding="utf-8"))


def run(check):
    # Isolate tutorial data from the learner's actual SQLite files.
    with tempfile.TemporaryDirectory() as directory:
        for name in check["files"]:
            target = Path(directory) / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / name, target)
        try:
            return subprocess.run([sys.executable, "-c", check["test"]],
                                  cwd=directory, timeout=30).returncode == 0
        except subprocess.TimeoutExpired:
            print("Timed out. Check for a blocked queue, socket or loop.")
            return False


if __name__ == "__main__":
    if len(sys.argv) > 2 or (len(sys.argv) == 2 and sys.argv[1] not in map(str, range(1,len(checks)+1))):
        sys.exit(f"Run python check.py [1-{len(checks)}]")
    numbers = [int(sys.argv[1])] if len(sys.argv) == 2 else range(1, len(checks)+1)
    for n in numbers:
        check = checks[n-1]
        if not run(check):
            sys.exit(f"FAIL {n} - {check['title']}")
        print(f"PASS {n} - {check['title']}")
