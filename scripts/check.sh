#!/bin/sh
# Runs a check that starts many WebAssembly programs: sh scripts/check.sh scripts/check_swift.mjs
# Node 24 itself sometimes crashes when it throws away old WebAssembly code (V8: "jit_page_->allocations_.erase"),
# so it keeps the code. After a crash of Node the check runs once more. A check that fails (exit code 1) is never repeated.
run() { node --no-wasm-code-gc --stack-size=60000 "$@"; }
run "$@"
code=$?
if [ "$code" -ge 128 ]; then
  echo "Node crashed with exit code $code, once more:"
  run "$@"
  code=$?
fi
exit "$code"
