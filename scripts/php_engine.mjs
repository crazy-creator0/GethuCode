/**
 * The PHP of the lesson page, in Node. Used by scripts/check_php.mjs and tests.
 * The packages are dev dependencies. The page loads the same files from the CDN.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { collect } from '../js/engine/php/output.js';

const [{ PhpNode }, mb, sqlite] = await Promise.all([import('php-wasm/PhpNode.mjs'), import('php-wasm-mbstring'), import('php-wasm-sqlite')]);

// Compiled once for all runs. The name of the file stands in the glue code.
const folder = fileURLToPath(new URL('../node_modules/php-wasm/', import.meta.url));
const module = new WebAssembly.Module(readFileSync(folder + /[0-9a-f]{40}\.wasm/.exec(readFileSync(folder + 'php8.4-node.mjs', 'utf8'))[0]));

export const makePhp = async () => {
  const php = new PhpNode({ version: '8.4', sharedLibs: [mb.default, sqlite.default],
    instantiateWasm: (imports, done) => { WebAssembly.instantiate(module, imports).then(instance => done(instance, module)); return {}; } });
  return { php, output: collect(php) };
};
