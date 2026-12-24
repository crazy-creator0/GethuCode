/**
 * The Swift compiler of the lesson page: the real swift-frontend and wasm-ld as WebAssembly, with the standard library and Foundation for WebAssembly.
 * scripts/build_swift_runtime.mjs downloads these npm packages, compares their SHA-512 and puts the needed files into public/swift-runtime/.
 */
export const SWIFT_VERSION = '6.4';
const VERSION = '0.35.20';
export const packageUrl = name => `https://registry.npmjs.org/@swiftbrowser/${name}/-/${name}-${VERSION}.tgz`;
export const PACKAGES = {
  'wasm-tools': 'e3jxpWL4aYRUID9zTLm8FkaQUCJfK3Cd9ugdclmocdQKdkc+CR8r6xt10TguImnlpqcwj/NrESMXlqBqeVqZLQ==',
  'wasm-sdk': 'ENmlKfiuFqDvpdPWBcfGRLvvIAyZUeWY11DvLOdlsb25KgzuF/kNkVrDaAlaNyTspt748qYr5MMG8FAzANbU1g==',
  'wasm-sdk-foundation': 'zW5FnRE1l9TnDOQQNInmzDQrdtIt4uYsOoY58/VTLm8/ciJOupXQzZWtZegUXB6351jPGvo4Ny56tO4pcqhoWg==',
  'wasm-sdk-icu': 'UaEbcmYy6UYw/Cf7vk0EPJzwHA3kQJ+sB7RCoaZTiFLhmXGW71zJhBKdNTUefbozZp5RUk40ek4w0EEF3SfamA==',
  'wasm-sdk-icu-data': 'mB+K8tQ0jeA0qG94ebalKz6y+BLUMd8O724CfEAqDnsXHQydQqjfQzBroz52jee16X6BOThOXYKNBnkYXLLdpw=='
};
/** Browsers keep the files of this folder forever, so raise the last number after every change. */
export const RUNTIME = '6.4.0.1';
