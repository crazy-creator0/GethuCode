"""Writes the difference between the downloaded rustc.wasm and the repaired one. Needs `pip install bsdiff4 zstandard`.
    python make_patch.py old/rustc.wasm new/rustc.wasm rustc.patch.zst
"""
import struct
import sys

import bsdiff4
import zstandard

old, new = (open(name, 'rb').read() for name in sys.argv[1:3])
control, diff, extra = bsdiff4.core.diff(old, new)
body = struct.pack('<III', len(new), len(control), len(diff)) + control + diff + extra
packer = zstandard.ZstdCompressor(compression_params=zstandard.ZstdCompressionParameters.from_level(19, window_log=27))
open(sys.argv[3], 'wb').write(packer.compress(body))
