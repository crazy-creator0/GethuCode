# Repairs for the Rust compiler of the page

The compiler comes ready-made from `github.com/AngelOnFira/wasm-rustc` (see `js/engine/rust/version.js`). Its part that writes WebAssembly, `clif2wasm`, has faults: wrong results for division, remainder and right shift of negative `i8` and `i16`, for `checked_mul` of `i8`, atomics of `u8` and `bool` that change the bytes beside them, and missing operations for `u16`, `i64` and `i128`.

- `compiler-fixes.patch`: our changes to the source, on top of commit cc6954e02cb of `github.com/AngelOnFira/rust` (`git apply compiler-fixes.patch`).
- `rustc.patch.zst`: the difference between the ready-made `rustc.wasm` and the one built with these changes. `scripts/build_rust_runtime.mjs` applies it and compares the SHA-256.
- `make_patch.py`: writes `rustc.patch.zst`.

## To build the compiler again

1. Get the source with wasi-sdk 32 in its folder, and apply the patch.
2. In `bootstrap.toml`: `host = ["wasm32-wasip1"]`, LLVM with `targets = "X86;WebAssembly"`, `codegen-backends = ["cranelift"]` for `wasm32-wasip1`.
3. `WASI_SDK_PATH=<wasi-sdk> ./x.py build --stage 2 compiler`. This takes one to two hours on 4 cores.
4. `llvm-strip -o rustc.wasm build/wasm32-wasip1/stage2/bin/rustc.wasm`
5. `python make_patch.py <ready-made rustc.wasm> rustc.wasm rustc.patch.zst`
6. Write the new SHA-256 of `rustc.wasm` into `REPAIRED` in `js/engine/rust/version.js` and raise the last number of `RUNTIME`.

Then `node --stack-size=60000 scripts/check_rust.mjs` compares the page with the installed Rust.
