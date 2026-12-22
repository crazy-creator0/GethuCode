// Run a Python build script inside Pyodide 0.26.1 (the same Python the browser uses),
// with the repo folder mounted, so computed `expected` values match the grader.
// Setup once: npm install --no-save pyodide@0.26.1
// Usage: node scripts/run_in_pyodide.mjs scripts/build_ladder.py
import { loadPyodide } from 'pyodide';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const py = await loadPyodide();
await py.loadPackage(['numpy', 'pandas', 'matplotlib', 'scikit-learn', 'beautifulsoup4', 'sqlite3']);
py.FS.mkdirTree('/repo');
py.FS.mount(py.FS.filesystems.NODEFS, { root }, '/repo');
const script = '/repo/' + path.relative(root, path.resolve(process.argv[2])).split(path.sep).join('/');
py.runPython(`import sys, os; os.chdir('/repo'); sys.path.insert(0, '/repo/scripts'); sys.argv = [${JSON.stringify(script)}, '/repo']`);
await py.runPythonAsync(`scope = {'__name__': '__main__'}
exec(compile(open(${JSON.stringify(script)}).read(), ${JSON.stringify(script)}, 'exec'), scope)
if 'build' in scope:
    await scope['build']()`);
