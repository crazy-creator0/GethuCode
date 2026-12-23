// With pyodide@0.26.1 installed, compile lesson fences and run the data track from clean namespaces.
import { loadPyodide } from 'pyodide';
import { readFileSync } from 'node:fs';
import { LESSONS } from '../js/data/lessons.js';

const py = await loadPyodide();
await py.loadPackage(['numpy', 'pandas', 'scikit-learn', 'matplotlib', 'sqlite3']);
const examples = [];
for (const { id, path } of LESSONS.filter(l => l.id.startsWith('python-'))) {
  const md = readFileSync(path, 'utf8').replace(/\r/g, '');
  for (const m of md.matchAll(/^```python( local)?\n([\s\S]*?)^```/gm)) {
    const code = m[2];
    const file = id + ':' + md.slice(0, m.index).split('\n').length;
    const run = !m[1] && (id === 'python-extras' ||
      /def transfer_funds\(|def measure\(\):\n {4}limit = asyncio|basket = \[cup\]|hash\(nested\)/.test(code));
    examples.push({ code, file, run });
  }
}
py.globals.set('examples_json', JSON.stringify(examples));
await py.runPythonAsync(`
import ast, json, inspect, contextlib, io, traceback, os, tempfile
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

examples = json.loads(examples_json)
failures = []
ran = 0
signing_key_checked = False
for item in examples:
    code, label = item["code"], item["file"]
    try:
        program = compile(code, label, "exec", flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
        if "def signing_key():" in code:
            # Exercise the actual configuration function without installing the local web stack.
            node = next(n for n in ast.parse(code).body if isinstance(n, ast.FunctionDef) and n.name == "signing_key")
            scope = {"os": os}
            exec(compile(ast.Module([node], type_ignores=[]), label, "exec"), scope)
            for raw in (None, "", "   ", "test-only"):
                os.environ.pop("JWT_SECRET", None)
                if raw is not None:
                    os.environ["JWT_SECRET"] = raw
                try:
                    value = scope["signing_key"]()
                except (KeyError, ValueError):
                    assert not (raw and raw.strip())
                else:
                    assert value == raw == "test-only"
            os.environ.pop("JWT_SECRET", None)
            signing_key_checked = True
        if not item["run"]:
            continue
        with tempfile.TemporaryDirectory() as tmp, contextlib.chdir(tmp), contextlib.redirect_stdout(io.StringIO()) as output:
            ns = {"__name__": "__main__"}
            result = eval(program, ns)
            if inspect.isawaitable(result):
                await result
            if "Verified total" in code:
                assert "999999000000" in output.getvalue()
            if not output.getvalue() and not plt.get_fignums():
                raise AssertionError("No visible output or figure")
            ran += 1
    except Exception:
        failures.append(label + " " + traceback.format_exc()[-450:])
    finally:
        plt.close("all")
print(len(examples), "examples checked,", ran, "ran independently")
for failure in failures:
    print(failure)
assert not failures
assert signing_key_checked and ran >= 59, "Missing critical examples"
`).catch(error => { throw new Error(error.message); });
