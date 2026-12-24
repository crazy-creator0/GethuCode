/* global process */
/**
 * Builds the C# of the lesson page into public/csharp-runtime/: the .NET runtime as WebAssembly, the real C# compiler,
 * and the libraries for web servers, Entity Framework and tests. Needs the .NET 10 SDK. The deploy workflow runs it before `npm run build`.
 * The folder is not in the repository. Without it, the page takes the files of the live site (js/engine/csharp/client.js).
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { DOTNET_VERSION, RUNTIME } from '../js/engine/csharp/version.js';

const here = fileURLToPath(new URL('csharp/', import.meta.url));
const target = fileURLToPath(new URL(`../public/csharp-runtime/${RUNTIME}/`, import.meta.url));
if (existsSync(target + 'files.json') && !process.argv.includes('--force')) { console.log('public/csharp-runtime is up to date (--force builds it again)'); process.exit(0); }

const temp = mkdtempSync(path.join(tmpdir(), 'csharp-runtime-'));
const env = { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1' };
const dotnet = (...args) => { try { return execFileSync('dotnet', args, { encoding: 'utf8', cwd: temp, env }); } catch (e) { console.error(e.stdout, e.stderr); process.exit(1); } };
cpSync(here, temp, { recursive: true });
dotnet('publish', 'runner', '-c', 'Release', '-o', path.join(temp, 'page'), `-p:RuntimeFrameworkVersion=${DOTNET_VERSION}`);
dotnet('publish', 'web', '-c', 'Release', '-o', path.join(temp, 'helpers'));

rmSync(target, { recursive: true, force: true });
mkdirSync(target + 'web', { recursive: true });
let total = 0;
const save = (name, bytes) => { const small = gzipSync(bytes, { level: 9 }); writeFileSync(target + name + '.gz', small); total += small.length; return small.length; };

// The page needs a part of the .NET libraries. The start-up list stands inside of dotnet.js.
const framework = path.join(temp, 'page/wwwroot/_framework/');
const UNUSED = /^(?:Microsoft\.VisualBasic|Microsoft\.Win32|System\.Private\.DataContract|System\.Text\.Encoding\.CodePages|System\.Data|System\.Net\.(?!Http|Primitives)|System\.ServiceModel|System\.ServiceProcess|System\.IO\.(?:Packaging|IsolatedStorage|Pipes)|System\.Formats\.Tar|System\.Drawing\.dll|System\.Web\.dll|System\.Transactions|System\.Security\.(?:AccessControl|Principal\.Windows|SecureString)|System\.Runtime\.Serialization\.(?:Xml|Json|Formatters)|System\.Reflection\.DispatchProxy|WindowsBase|mscorlib|System\.Configuration|System\.dll|System\.Numerics\.dll|System\.Core\.dll|System\.AppContext|System\.Resources\.Writer|System\.Resources\.Reader|System\.Diagnostics\.(?:FileVersionInfo|TextWriterTraceListener))/;
// ... and of those, a web server still wants these.
const FOR_WEB = /^(?:Microsoft\.Win32|System\.Net\.|System\.IO\.Pipes|System\.Security\.(?:AccessControl|Principal\.Windows)|System\.Text\.Encoding\.CodePages|System\.Diagnostics\.FileVersionInfo)/;
const list = /\/\*json-start\*\/([\s\S]*?)\/\*json-end\*\//;
const loader = readFileSync(framework + 'dotnet.js', 'utf8');
const config = JSON.parse(list.exec(loader)[1]);
const base = [], web = [];
for (const kind of ['coreAssembly', 'assembly']) {
  for (const a of config.resources[kind] || []) if (UNUSED.test(a.virtualPath) && FOR_WEB.test(a.virtualPath)) web.push(a.name);
  config.resources[kind] = (config.resources[kind] || []).filter(a => !UNUSED.test(a.virtualPath));
  base.push(...config.resources[kind].map(a => a.name));
}
for (const kind of ['coreAssembly', 'assembly', 'wasmNative']) for (const a of config.resources[kind] || []) { delete a.integrity; delete a.hash; save(a.name, readFileSync(framework + a.name)); }
writeFileSync(target + 'dotnet.js', loader.replace(list, () => '/*json-start*/' + JSON.stringify(config) + '/*json-end*/'));
for (const kind of ['jsModuleNative', 'jsModuleRuntime']) for (const a of config.resources[kind]) cpSync(framework + a.name, target + a.name);
const baseSize = total;
for (const name of web) save('web/' + name, readFileSync(framework + name));

// Everything for `web`: ASP.NET Core without the parts for HTML pages, Entity Framework, xUnit. Loaded when a program uses it.
const shared = dotnet('--list-runtimes').split('\n').map(l => /^Microsoft\.AspNetCore\.App (\S+) \[(.*)\]/.exec(l)).find(m => m?.[1] === DOTNET_VERSION);
if (!shared) throw new Error(`The ASP.NET Core runtime ${DOTNET_VERSION} is missing (js/engine/csharp/version.js).`);
const aspnet = path.join(shared[2], shared[1]);
const SKIP = /Razor|Components|SignalR|JSInterop|Pkcs|Cryptography\.Xml|Cbor|ViewFeatures|TagHelpers|Localization|HttpLogging|OutputCaching|ResponseCaching|Rewrite|Connections\.Client|\.Ini\.|\.Xml\.|KeyPerFile|CookiePolicy/;
const libraries = readdirSync(aspnet).filter(f => f.endsWith('.dll') && !SKIP.test(f)).map(f => path.join(aspnet, f));
const own = readdirSync(path.join(temp, 'helpers')).filter(f => f.endsWith('.dll')).map(f => path.join(temp, 'helpers', f));
const stripped = path.join(temp, 'stripped');
mkdirSync(stripped);
dotnet('run', 'strip.cs', '--', stripped, ...libraries);
for (const [folder, names] of [[stripped, readdirSync(stripped)], [path.join(temp, 'helpers'), own.map(f => path.basename(f))]])
  for (const name of names) if (!web.includes(name)) { web.push(name); save('web/' + name, readFileSync(path.join(folder, name))); }
// The helpers come last, because they use all the others.
web.sort((a, b) => (a === 'pagehelpers.dll') - (b === 'pagehelpers.dll'));
writeFileSync(target + 'LICENSE.txt', readFileSync(path.join(shared[2], '../../LICENSE.txt'), 'utf8') + '\n\nThe assertions and attributes of xUnit.net (xunit.*.dll): Copyright (c) .NET Foundation and Contributors, Apache License 2.0, https://www.apache.org/licenses/LICENSE-2.0\nEntity Framework Core and Roslyn (Microsoft.EntityFrameworkCore.*.dll, Microsoft.CodeAnalysis.*.dll): MIT License as above.\n'); // the licenses ask for it
writeFileSync(target + 'files.json', JSON.stringify({ base, web }));
rmSync(temp, { recursive: true, force: true });
console.log(`${base.length} files to start with (${(baseSize / 1e6).toFixed(1)} MB), ${web.length} for web servers and tests (${((total - baseSize) / 1e6).toFixed(1)} MB)`);
