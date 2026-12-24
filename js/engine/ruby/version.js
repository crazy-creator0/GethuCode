/** The packages of the lesson page. scripts/build_ruby_runtime.mjs puts them into public/ruby-runtime/. The workflow installs a Ruby of the same line for the checks. */
export const RUBY_VERSION = '3.4';
export const PACKAGES = { '@ruby/3.4-wasm-wasi': '2.10.1', 'sql.js': '1.17.0' };
export const GEMS = { sinatra: '4.2.2', rack: '3.2.9', 'rack-protection': '4.2.2', 'rack-session': '2.1.2', mustermann: '3.1.1', tilt: '2.10.0' };
/** Browsers keep the files of this folder forever, so raise the last number after every change of the lines above. */
export const RUNTIME = RUBY_VERSION + '.1';
