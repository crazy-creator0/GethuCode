"""Generate the static workshop with node scripts/run_in_pyodide.mjs scripts/build_workshop.py."""
import json
from pathlib import Path
import sys
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

from workshop.practice import chapters
from workshop.projects import projects

root = Path(sys.argv[1])
dest = root / "public/backend"
dest.mkdir(parents=True, exist_ok=True)


def practice_step(step, n):
    sig = step.pop("signature")
    name = sig.split("(")[0]
    header = f"def {sig}:\n"
    solution = header + "\n".join("    " + line for line in step["code"].splitlines())
    starter = header + "    pass\n"
    scope = {}
    exec(solution, scope)
    cases = []
    for args in step.pop("cases"):
        answer = scope[name](*json.loads(json.dumps(args)))
        cases.append((args, answer))
    assert any(answer is not None for _, answer in cases)
    module = f"task_{n:02}"
    step.update(file=module+".py", code=solution,
                sample="\n".join(f"{name}({', '.join(map(repr, args))}) → {answer!r}"
                                 for args, answer in cases[:2]))
    check = f"""from {module} import {name}
import json
for args, expected in {cases!r}:
    actual = {name}(*args)
    assert json.dumps(actual, sort_keys=True) == json.dumps(expected, sort_keys=True), (
        f"Input {{args!r}}: expected {{expected!r}}, got {{actual!r}}")
"""
    return "# " + step["brief"] + "\n" + starter, check


def build_kit(key, group, project):
    files = group.pop("files", {})
    checks = []
    seen = set()
    notes = [group["title"], group["focus"], "", "Use Python 3.12. Extract the entire folder first."]
    if project:
        files["requirements.txt"] = group.pop("requirements")
        if files["requirements.txt"]:
            notes.extend(["Create and activate a virtual environment.", "python -m pip install -r requirements.txt"])
        group["install"] = bool(files["requirements.txt"])
    for n, step in enumerate(group["steps"], 1):
        if project:
            test = step.pop("test")
            files.setdefault(step["file"], "# Follow the workshop steps for this file.\n")
        else:
            starter, test = practice_step(step, n)
            files[step["file"]] = starter
        name = step["file"]
        step["action"] = "Append to" if name in seen else "Replace"
        seen.add(name)
        paths = [f for f in files if f.endswith(".py")] if project else [name]
        checks.append(dict(title=step["title"], files=paths, test=test))
        notes.extend(["", f"{n}. {step['title']} - {step['action']} {name}",
                      step["brief"], step["sample"], f"python check.py {n}"])
    notes.extend(["", "Run python check.py to verify every checkpoint."])
    if project:
        notes.extend(["", group["run"], group["tryIt"]])
    files["README.txt"] = "\n".join(notes) + "\n"
    files["check.py"] = (root / "scripts/workshop/check.py").read_text(encoding="utf-8")
    files["checks.json"] = json.dumps(checks, ensure_ascii=False, indent=2)
    with ZipFile(dest / (key+".zip"), "w") as archive:
        for name, text in sorted(files.items()):
            archive.writestr(ZipInfo(name), text.encode(), compress_type=ZIP_DEFLATED)
    print(key, len(checks))


catalog = {**chapters, **projects}
for key, group in catalog.items():
    build_kit(key, group, key in projects)
(dest / "catalog.json").write_text(json.dumps(catalog, indent=2, ensure_ascii=False)+"\n", encoding="utf-8")
