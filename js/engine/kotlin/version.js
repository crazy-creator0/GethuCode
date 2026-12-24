/**
 * The Kotlin compiler of the lesson page: the real K2 compiler as WebAssembly, npm package @live-codes/kotlin-wasm.
 * scripts/build_kotlin_runtime.mjs downloads the package, compares its SHA-512 and puts the needed files into public/kotlin-runtime/.
 */
export const KOTLIN_VERSION = '2.5';
export const PACKAGE = 'https://registry.npmjs.org/@live-codes/kotlin-wasm/-/kotlin-wasm-0.4.1.tgz';
export const SHA512 = 'k8RR+9ftjj+H0AtxnOPiNp52LeFs1ppQp4zj0wabs2GbEl7skWzHS4hv2ndHT+uomxDLp3KNvZWj3RfR34d7kw==';
/** Browsers keep the files of this folder forever, so raise the last number after every change. */
export const RUNTIME = '2.5.0.1';
