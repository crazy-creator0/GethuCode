/**
 * The Rust compiler of the lesson page: rustc built for WebAssembly by github.com/AngelOnFira/weblings (rustc with Cranelift, MIT or Apache-2.0), with our repairs.
 * scripts/build_rust_runtime.mjs downloads these files, compares their SHA-256 and packs them into public/rust-runtime/.
 */
export const RUST_VERSION = '1.96';
export const RELEASE = 'https://github.com/AngelOnFira/wasm-rustc/releases/download/artifacts-test-7/';
export const ARCHIVES = {
  'rustc-wasm.tar.zst': 'a96f6d53afff3c95d6387def27f6ddb53a02575679dc6c981d60797c32dcd022',
  'wasip1-sysroot.tar.zst': '4eedff7b0cd4330bfe226734b67751a97fac5572ac55392e93f9d3e4886a277d'
};
/** rustc.wasm after our repairs, see scripts/rust/README.md. */
export const REPAIRED = 'df91fccb6cc6ad63b80d6b7c59a3956be501ea4136ef124809a3f4545866af82';
/** Browsers keep the files of this folder forever, so raise the last number after every change of the lines above. */
export const RUNTIME = RUST_VERSION + '.2';
