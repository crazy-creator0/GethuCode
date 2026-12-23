"""Check browser-ready data lessons under native Python, with fresh files and names."""
from contextlib import chdir, redirect_stdout
from io import StringIO
from pathlib import Path
import re
from tempfile import TemporaryDirectory

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy
import pandas
import sklearn

print("numpy", numpy.__version__, "pandas", pandas.__version__, "sklearn", sklearn.__version__)
source = Path("languages/python/lesson/lessons/extras.md").read_text(encoding="utf-8")
examples = list(re.finditer(r"^```python\n([\s\S]*?)^```", source, re.M))
assert len(examples) >= 55
for example in examples:
    line = source.count("\n", 0, example.start()) + 1
    code = example.group(1)
    with TemporaryDirectory() as folder, chdir(folder), redirect_stdout(StringIO()) as log:
        try:
            exec(compile(code, f"extras.md block at {line}", "exec"), {"__name__": "__main__"})
            assert log.getvalue() or plt.get_fignums(), f"No visible result at {line}"
            if "Verified total" in code:
                assert "999999000000" in log.getvalue()
        finally:
            plt.close("all")
print(len(examples), "standalone data examples passed")
