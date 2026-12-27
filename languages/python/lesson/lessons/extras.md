# Python Extras

## Chapter 25 — NumPy Basics: Arrays & Vectorization

Concepts in this chapter: `ndarray`, dtypes, shapes, indexing & slicing, broadcasting, vectorized math

NumPy represents arrays using a shape, a data type and strides (byte steps along each axis). Its compiled loops can process many numeric values with little Python overhead. Pandas and scikit-learn work with NumPy arrays. PyTorch provides its own tensor type.

A numeric array often stores fixed-width values together. A slice can skip over memory without copying it. Object arrays hold references to Python objects. Layout, temporary allocations, data type and the operation all affect performance.

```bash
pip install numpy
```

### Lab 25.1 — Creating Arrays

```python
import numpy as np

a = np.array([1, 2, 3, 4])
b = np.array([[1, 2], [3, 4]])       # 2D array (matrix)

print(np.zeros((3, 3)))  # 3x3 array of zeros
print(np.ones((2, 4)))  # 2x4 array of ones
print(np.full((2, 2), 7))  # 2x2 array filled with the value 7
print(np.eye(3))  # 3x3 identity matrix
print(np.arange(0, 10, 2))  # array([0, 2, 4, 6, 8]) — like range()
print(np.linspace(0, 1, 5))  # 5 evenly spaced points between 0 and 1

print(a.shape)  # (4,)
print(b.shape)  # (2, 2)
print(a.dtype)   # Default integer width depends on the runtime
print(a.ndim)  # 1 — number of dimensions
print(a.size)  # 4 — total element count
```

Each array has one dtype. Choose it deliberately when range or precision matters.

```python
import numpy as np
print(np.array([1, 2, 3], dtype=np.float32))
print(np.array([1, "two", 3]))  # upcasts everything to strings — dtypes must agree
```

> ⚠️ **Common pitfall:** mixing an `int` array with a single `float` (e.g. `np.array([1, 2, 3.0])`) silently upcasts the *whole* array to `float64`. Usually harmless, but it can quietly double memory use on large arrays or break code that assumes integer indices. When a calculation looks "off," check `.dtype` first.

**Mini-Lab:** Create a 4x4 array of zeros, a 1D array of the numbers 0–20 stepping by 5, and print the `shape` and `dtype` of each. *Stretch goal:* build a 3x3 identity matrix with `np.eye(3)` and confirm it equals its own transpose with `np.array_equal(np.eye(3), np.eye(3).T)`.

**→ Challenge: Array Foundry**

```demo
<div class="nb1">
  <div class="nb1-toolbar">
    <button data-op="zeros">np.zeros((3,3))</button>
    <button data-op="ones">np.ones((2,4))</button>
    <button data-op="arange">np.arange(0,10,2)</button>
    <button data-op="linspace">np.linspace(0,1,5)</button>
  </div>
  <div class="nb1-grid" id="nb1grid"></div>
  <div class="nb1-info" id="nb1info">shape: — &nbsp;|&nbsp; dtype: —</div>
</div>
<style>
.nb1{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:520px}
.nb1-toolbar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.nb1-toolbar button{background:#1b2333;border:1px solid #34405c;color:#8fd3ff;padding:6px 10px;border-radius:6px;font-size:12px;cursor:pointer;font-family:inherit}
.nb1-toolbar button:hover{background:#26314a;border-color:#4fa3e0}
.nb1-grid{display:grid;gap:4px;justify-content:start}
.nb1-cell{width:38px;height:38px;display:flex;align-items:center;justify-content:center;background:#182036;border:1px solid #2e3a55;border-radius:5px;font-size:12px;color:#c9d4ea;transition:transform .18s ease, background .18s ease}
.nb1-info{margin-top:12px;font-size:12px;color:#9aa7c7}
</style>
<script>
(function(){
  const grid = document.getElementById('nb1grid');
  const info = document.getElementById('nb1info');
  function render(shape, values){
    grid.style.gridTemplateColumns = `repeat(${shape[1]||shape[0]}, 38px)`;
    grid.innerHTML = '';
    values.forEach((v,i)=>{
      const c = document.createElement('div');
      c.className = 'nb1-cell';
      c.textContent = (typeof v === 'number') ? (Number.isInteger(v)? v : v.toFixed(2)) : v;
      c.style.animation = 'none';
      grid.appendChild(c);
      setTimeout(()=>{ c.style.transform='scale(1.12)'; setTimeout(()=>c.style.transform='scale(1)',120); }, i*18);
    });
  }
  const ops = {
    zeros: ()=>({shape:[3,3], dtype:'float64', values: Array(9).fill(0)}),
    ones: ()=>({shape:[2,4], dtype:'float64', values: Array(8).fill(1)}),
    arange: ()=>({shape:[5], dtype:'int64', values:[0,2,4,6,8]}),
    linspace: ()=>({shape:[5], dtype:'float64', values:[0,0.25,0.5,0.75,1]}),
  };
  document.querySelectorAll('.nb1-toolbar button').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const r = ops[btn.dataset.op]();
      render(r.shape, r.values);
      info.textContent = `shape: (${r.shape.join(', ')}${r.shape.length === 1 ? ',' : ''}) | dtype: ${r.dtype}`;
    });
  });
  document.querySelector('.nb1-toolbar button').click();
})();
</script>
```

### Lab 25.2 — Indexing, Slicing & Broadcasting

NumPy slicing extends Python's `[start:stop:step]` to multiple dimensions:

```python
import numpy as np
grid = np.array([[1, 2, 3], [4, 5, 6], [7, 8, 9]])

print(grid[0])  # array([1, 2, 3]) — first row
print(grid[:, 1])  # array([2, 5, 8]) — second column
print(grid[1:, :2])  # rows 1+, first two columns
print(grid[grid > 5])  # array([6, 7, 8, 9]) — boolean mask
```

**Broadcasting** lets operations apply across mismatched shapes without writing a loop:

```python
import numpy as np
grid = np.arange(1, 10).reshape(3, 3)
print(grid + 10)  # adds 10 to every element
print(grid * np.array([1, 0, -1]))  # multiplies each column by a different scalar

prices = np.array([10, 20, 30])
print(prices * 1.1)  # apply a 10% increase to every price at once — no for loop
```

**The broadcasting rule**, in one sentence: NumPy compares shapes from the *right*, and two dimensions are compatible if they're equal or one of them is `1`. A `(3, 3)` grid broadcasts against a `(3,)` array because the trailing dimension matches (3 == 3); it would *not* broadcast against a `(2,)` array.

```python
import numpy as np
grid = np.arange(1, 10).reshape(3, 3)
short = np.array([1, 0])
print(short.shape)
try:
    print(grid + short)
except ValueError as error:
    print("Trailing dimensions 3 and 2 conflict", error)

g = np.arange(6).reshape(2, 3)
print(g[g > 2].shape, g[[True, False]].shape)
assert g[g > 2].shape == (3,)
assert g[[True, False]].shape == (1, 3)
print(g[:, ::2].strides, g[:, ::2].flags.c_contiguous)
```

A same-shape boolean mask selects individual values into a one-dimensional result. A row mask selects whole rows and keeps the column dimension. Try np.where(g > 2, g, 0) to preserve the original shape. The stepped slice skips columns, so even a non-contiguous view can work.

Compare the vectorized version to the loop it replaces:

```python
import numpy as np
prices = np.array([10, 20, 30])
# Pure Python
result = [p * 1.1 for p in prices]

# Compare the vector operation against the loop
print(result, prices * 1.1)
```

**Mini-Lab:** Given a 5x5 grid of numbers, select all values greater than the grid's own mean using a boolean mask (no loops).

**→ Challenge: Slice & Mask**

```demo
<div class="nb2">
  <div class="nb2-toolbar">
    <button data-op="row0">grid[0]</button>
    <button data-op="col1">grid[:, 1]</button>
    <button data-op="rowscols">grid[1:, :2]</button>
    <button data-op="mask">grid[grid &gt; 5]</button>
    <button data-op="bcast">grid + 10</button>
  </div>
  <div class="nb2-grid" id="nb2grid"></div>
  <div class="nb2-info" id="nb2info">Click an operation to see it highlighted live.</div>
</div>
<style>
.nb2{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:520px}
.nb2-toolbar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.nb2-toolbar button{background:#1b2333;border:1px solid #34405c;color:#8fd3ff;padding:6px 10px;border-radius:6px;font-size:12px;cursor:pointer;font-family:inherit}
.nb2-toolbar button:hover{background:#26314a;border-color:#4fa3e0}
.nb2-grid{display:grid;grid-template-columns:repeat(3,42px);gap:4px}
.nb2-cell{width:42px;height:42px;display:flex;align-items:center;justify-content:center;background:#182036;border:1px solid #2e3a55;border-radius:5px;font-size:13px;color:#c9d4ea;transition:all .2s ease}
.nb2-cell.sel{background:#1f5a4a;border-color:#3ddc97;color:#eafff5}
.nb2-cell.dim{opacity:.35}
.nb2-info{margin-top:12px;font-size:12px;color:#9aa7c7}
</style>
<script>
(function(){
  const base = [[1,2,3],[4,5,6],[7,8,9]];
  const grid = document.getElementById('nb2grid');
  const info = document.getElementById('nb2info');
  function draw(highlightFn, addFn, label){
    grid.innerHTML='';
    base.forEach((row,r)=>row.forEach((v,c)=>{
      const cell = document.createElement('div');
      const val = addFn ? addFn(v) : v;
      cell.textContent = val;
      cell.className = 'nb2-cell' + (highlightFn(r,c) ? ' sel' : ' dim');
      grid.appendChild(cell);
    }));
    info.textContent = label;
  }
  const ops = {
    row0: ()=>draw((r,c)=>r===0, null, 'Selected: array([1, 2, 3])  — first row'),
    col1: ()=>draw((r,c)=>c===1, null, 'Selected: array([2, 5, 8])  — second column'),
    rowscols: ()=>draw((r,c)=>r>=1 && c<2, null, 'Selected: rows 1+, first two columns'),
    mask: ()=>draw((r,c)=>base[r][c]>5, null, 'Boolean mask grid > 5 → array([6, 7, 8, 9])'),
    bcast: ()=>draw((r,c)=>true, v=>v+10, 'Broadcasting +10 applied to every element'),
  };
  document.querySelectorAll('.nb2-toolbar button').forEach(btn=>{
    btn.addEventListener('click', ()=>ops[btn.dataset.op]());
  });
  ops.row0();
})();
</script>
```

### Lab 25.3 — Vectorized Math vs Loops

The core NumPy habit: replace `for` loops with array-wide operations.

```python
import numpy as np
scores = np.array([88, 92, 79, 95, 60])

print(scores.mean())  # 82.8
print(scores.std())  # standard deviation
print(scores.max(), scores.min())
print(np.sqrt(scores))  # element-wise square root
print(scores >= 90)  # array([False, True, False, True, False])

# "Curve" every score by 5 points, capped at 100
curved = np.minimum(scores + 5, 100)
print(curved)
```

Timing the difference makes the point concrete:

```python
import numpy as np
from timeit import repeat

n = 1_000_000
big = np.arange(n, dtype=np.int64)
expected = n * (n - 1)

# map keeps the million iterations out of the line-by-line visual trace.
from operator import mul
from itertools import repeat as copies

def loop():
    return sum(map(mul, map(int, big), copies(2)))

def vector():
    return int((big * 2).sum(dtype=np.int64))

assert loop() == vector() == expected
print("Forced 32-bit sum", (big * 2).sum(dtype=np.int32))
print("Verified total", expected)
for operation in (loop, vector):
    times = repeat(operation, number=1, repeat=3)
    print(operation.__name__, "best seconds", round(min(times), 6))
```

Two implementations can agree and both overflow. The independent check doubles the sum of integers from zero through n minus one. For one million entries the correct total is 999,999,000,000. Compare it to a forced 32-bit sum. Which result wraps around?

The iterator version doubles each element after converting it to a Python int. Timing includes conversion to Python integers in the loop and a temporary array in the vector version. Try several sizes before drawing conclusions. When the inputs are exactly this sequence, the formula avoids creating any array.

> ⚠️ **Common pitfall:** vectorization isn't *always* faster. For very small arrays (a handful of elements), the fixed overhead of creating a NumPy call can outweigh the savings versus a plain Python loop or list comprehension. The rule of thumb: reach for NumPy when you're processing hundreds of elements or more, or when you'll run the operation repeatedly.

**Mini-Lab:** Given an array of 20 exam scores, compute the mean, std, highest, lowest, and the count of scores above the mean — without writing a single `for` loop. *Stretch goal:* also compute the median with `np.median()` and compare it to the mean — a large gap between them is a quick signal the score distribution is skewed.

**→ Challenge: Vectorized Stats**

```demo
<div class="nb3">
  <div class="nb3-bars" id="nb3bars"></div>
  <div class="nb3-stats" id="nb3stats"></div>
  <div class="nb3-toolbar">
    <button id="nb3curve">Curve scores: min(scores + 5, 100)</button>
    <button id="nb3race">Measure: separate objects vs packed numbers (1M)</button>
  </div>
  <div class="nb3-race" id="nb3race-out"></div>
</div>
<style>
.nb3{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:520px}
.nb3-bars{display:flex;align-items:flex-end;gap:10px;height:140px;margin-bottom:10px}
.nb3-bar{width:36px;background:linear-gradient(180deg,#4fa3e0,#2c5f8a);border-radius:4px 4px 0 0;position:relative;transition:height .5s ease}
.nb3-bar span{position:absolute;top:-18px;left:0;right:0;text-align:center;font-size:11px;color:#9aa7c7}
.nb3-stats{font-size:12px;color:#9aa7c7;margin-bottom:12px;line-height:1.6}
.nb3-toolbar{display:flex;flex-wrap:wrap;gap:8px}
.nb3-toolbar button{background:#1b2333;border:1px solid #34405c;color:#8fd3ff;padding:6px 10px;border-radius:6px;font-size:12px;cursor:pointer;font-family:inherit}
.nb3-toolbar button:hover{background:#26314a;border-color:#4fa3e0}
.nb3-race{margin-top:12px;font-size:12px;color:#c9d4ea}
.nb3-race .row{display:flex;align-items:center;gap:8px;margin-bottom:6px}
.nb3-race .track{flex:1;height:10px;background:#182036;border-radius:5px;overflow:hidden}
.nb3-race .fill{height:100%;width:0;transition:width 1.1s ease}
.nb3-race .loop .fill{background:#e0724f}
.nb3-race .vec .fill{background:#3ddc97}
</style>
<script>
(function(){
  let scores = [88,92,79,95,60];
  const bars = document.getElementById('nb3bars');
  const stats = document.getElementById('nb3stats');
  function renderBars(){
    bars.innerHTML='';
    scores.forEach(s=>{
      const b = document.createElement('div');
      b.className='nb3-bar';
      b.style.height = (s/100*130)+'px';
      b.innerHTML = `<span>${s}</span>`;
      bars.appendChild(b);
    });
  }
  function renderStats(){
    const mean = scores.reduce((a,b)=>a+b,0)/scores.length;
    const variance = scores.reduce((a,b)=>a+(b-mean)**2,0)/scores.length;
    const std = Math.sqrt(variance);
    stats.innerHTML = `scores.mean() = ${mean.toFixed(2)} &nbsp;|&nbsp; scores.std() = ${std.toFixed(2)} &nbsp;|&nbsp; max=${Math.max(...scores)} min=${Math.min(...scores)}`;
  }
  renderBars(); renderStats();
  document.getElementById('nb3curve').addEventListener('click', ()=>{
    scores = scores.map(s=>Math.min(s+5,100));
    renderBars(); renderStats();
  });
  document.getElementById('nb3race').addEventListener('click', ()=>{
    const out = document.getElementById('nb3race-out');
    // Real timings, measured in this browser: a loop over boxed objects against one over a packed number array.
    const n = 1000000;
    const boxed = Array.from({length:n}, (_, i) => ({value:i}));
    const packed = Float64Array.from({length:n}, (_, i) => i);
    const best = job => { let b = Infinity; for (let r = 0; r < 5; r++) { const t = performance.now(); job(); b = Math.min(b, performance.now() - t); } return b; };
    let a1 = 0, a2 = 0;
    const loopMs = best(() => { a1 = 0; boxed.forEach(o => { a1 += o.value * 2; }); });
    const vecMs = best(() => { a2 = 0; for (let i = 0; i < n; i++) a2 += packed[i] * 2; });
    const top = Math.max(loopMs, vecMs, 0.01);
    out.innerHTML = `
      <div class="row loop"><span>separate objects</span><div class="track"><div class="fill"></div></div><span>${loopMs.toFixed(1)} ms</span></div>
      <div class="row vec"><span>packed numbers</span><div class="track"><div class="fill"></div></div><span>${vecMs.toFixed(1)} ms</span></div>
      <div>${a1 === a2 ? 'Both give the same total.' : 'The totals differ!'} Measured just now on your device, in JavaScript. The code above measures Python and NumPy.</div>
    `;
    requestAnimationFrame(()=>{
      out.querySelector('.loop .fill').style.width = (loopMs/top*100)+'%';
      out.querySelector('.vec .fill').style.width = (vecMs/top*100)+'%';
    });
  });
})();
</script>
```

#### Go deeper: Practice ladder

Four problems, medium to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Safe Sensor Band**

**→ Challenge: Passing Lanes**

**→ Challenge: Zero Share Rows**

**→ Challenge: Neighbour Peaks**

### Animlab: Canvas Gallery Analytics — Array Edition

Model canvas render times as a NumPy array (one float per render) and compute aggregate stats a dashboard could show: mean render time, 95th-percentile time (`np.percentile`), and which renders were slower than 2 standard deviations from the mean (candidates for optimization).

```python
import numpy as np

render_times = np.array([0.02, 0.03, 0.15, 0.02, 0.04, 0.03, 0.02, 0.90, 0.03, 0.02])
p95 = np.percentile(render_times, 95)
outliers = render_times[render_times > render_times.mean() + 2 * render_times.std()]
print("p95:", round(p95, 3), "outliers:", outliers)
```

This is the same pattern real monitoring tools (Datadog, Grafana, New Relic) use under the hood: `mean` alone hides tail latency, so dashboards report **p50/p95/p99** instead. The "2 standard deviations" outlier rule is a simple starting point — production systems often use more robust measures like the IQR (interquartile range) since std is itself skewed by extreme outliers.

**→ Challenge: Render Time Analytics**

```demo
<div class="nb4">
  <button id="nb4regen">Regenerate render_times sample</button>
  <div class="nb4-chart" id="nb4chart"></div>
  <div class="nb4-legend"><span class="dot p95"></span> p95 line &nbsp; <span class="dot out"></span> outlier (&gt; mean + 2·std)</div>
  <div class="nb4-info" id="nb4info"></div>
</div>
<style>
.nb4{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:560px}
.nb4 button{background:#1b2333;border:1px solid #34405c;color:#8fd3ff;padding:6px 10px;border-radius:6px;font-size:12px;cursor:pointer;font-family:inherit;margin-bottom:12px}
.nb4 button:hover{background:#26314a;border-color:#4fa3e0}
.nb4-chart{display:flex;align-items:flex-end;gap:4px;height:120px;position:relative;border-bottom:1px solid #2e3a55;padding-top:16px}
.nb4-bar{flex:1;background:#4fa3e0;border-radius:2px 2px 0 0;transition:height .4s ease}
.nb4-bar.outlier{background:#e0724f}
.nb4-p95line{position:absolute;left:0;right:0;border-top:1px dashed #3ddc97;font-size:10px;color:#3ddc97}
.nb4-legend{margin-top:8px;font-size:11px;color:#9aa7c7;display:flex;align-items:center;gap:6px}
.nb4-legend .dot{width:10px;height:10px;border-radius:2px;display:inline-block}
.nb4-legend .p95{background:#3ddc97}
.nb4-legend .out{background:#e0724f}
.nb4-info{margin-top:10px;font-size:12px;color:#c9d4ea}
</style>
<script>
(function(){
  const chart = document.getElementById('nb4chart');
  const info = document.getElementById('nb4info');
  function sample(){
    const n=30, arr=[];
    for(let i=0;i<n;i++) arr.push(+(0.02+Math.random()*0.06).toFixed(3));
    // sprinkle a couple of slow renders
    arr[Math.floor(Math.random()*n)] = +(0.15+Math.random()*0.05).toFixed(3);
    arr[Math.floor(Math.random()*n)] = +(0.18+Math.random()*0.04).toFixed(3);
    return arr;
  }
  function percentile(arr,p){
    const s=[...arr].sort((a,b)=>a-b);
    const idx = (p/100)*(s.length-1);
    const lo=Math.floor(idx), hi=Math.ceil(idx);
    return s[lo] + (s[hi]-s[lo])*(idx-lo);
  }
  function render(){
    const data = sample();
    const mean = data.reduce((a,b)=>a+b,0)/data.length;
    const std = Math.sqrt(data.reduce((a,b)=>a+(b-mean)**2,0)/data.length);
    const p95 = percentile(data,95);
    const max = Math.max(...data);
    chart.innerHTML='';
    const line = document.createElement('div');
    line.className='nb4-p95line';
    line.style.bottom = (p95/max*104)+'px';
    line.textContent = 'p95 = '+p95.toFixed(3)+'s';
    chart.appendChild(line);
    data.forEach(v=>{
      const bar = document.createElement('div');
      bar.className = 'nb4-bar' + (v > mean+2*std ? ' outlier':'');
      bar.style.height = (v/max*100)+'px';
      bar.title = v+'s';
      chart.appendChild(bar);
    });
    const outliers = data.filter(v=>v>mean+2*std);
    info.textContent = `mean=${mean.toFixed(3)}s  std=${std.toFixed(3)}s  outliers=${outliers.length} (${outliers.map(o=>o.toFixed(3)).join(', ')||'none'})`;
  }
  document.getElementById('nb4regen').addEventListener('click', render);
  render();
})();
</script>
```

---

## Chapter 26 — NumPy Advanced: Aggregation, Shape & Linear Algebra

Concepts in this chapter: axis-based aggregation, reshaping & stacking, linear algebra, random sampling, views vs copies

Chapter 25 covered arrays that hold data; this chapter covers *reshaping and reasoning about* that data — the skills you'll lean on constantly once you move into pandas (which is built on exactly these ideas) and any ML framework.

### Lab 26.1 — Axis-Based Aggregation

In 2D+ arrays, `axis` controls the direction of an aggregation — the single most-confused NumPy concept for beginners:

```python
import numpy as np

grid = np.array([[1, 2, 3], [4, 5, 6]])

print(grid.sum())          # 21 — total of everything
print(grid.sum(axis=0))    # [5 7 9] — sum DOWN each column
print(grid.sum(axis=1))    # [ 6 15] — sum ACROSS each row
```

For a reduction such as sum with keepdims=False, the named dimension disappears. A (2, 3) grid gives three column sums with axis=0 and two row sums with axis=1.

```python
import numpy as np
grid = np.arange(1, 7).reshape(2, 3)
print(grid.sum(axis=1, keepdims=True).shape, grid.cumsum(axis=1).shape)
print(grid.mean(axis=0))  # average of each column
print(grid.max(axis=1))  # max of each row
```

With keepdims=True the reduced dimension has length one. A cumulative sum along an axis keeps all positions. Predict (2, 1) versus (2, 3) before running.

**Mini-Lab:** Given a 4x3 grid representing 4 students' scores across 3 tests, compute each student's average (per row) and each test's average (per column). *Stretch goal:* find which single student has the highest average using `np.argmax(grid.mean(axis=1))`.

**→ Challenge: Axis Navigator**

```demo
<div class="nb5">
  <div class="nb5-toolbar">
    <button data-axis="none">grid.sum()</button>
    <button data-axis="0">grid.sum(axis=0)</button>
    <button data-axis="1">grid.sum(axis=1)</button>
  </div>
  <div class="nb5-wrap">
    <div class="nb5-grid" id="nb5grid"></div>
    <div class="nb5-colsum" id="nb5colsum"></div>
    <div class="nb5-rowsum" id="nb5rowsum"></div>
  </div>
  <div class="nb5-info" id="nb5info"></div>
</div>
<style>
.nb5{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:520px}
.nb5-toolbar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.nb5-toolbar button{background:#1b2333;border:1px solid #34405c;color:#8fd3ff;padding:6px 10px;border-radius:6px;font-size:12px;cursor:pointer;font-family:inherit}
.nb5-toolbar button:hover{background:#26314a;border-color:#4fa3e0}
.nb5-wrap{display:grid;grid-template-columns:auto 50px;gap:6px;align-items:start;justify-content:start}
.nb5-grid{display:grid;grid-template-columns:repeat(3,42px);gap:4px;grid-row:1}
.nb5-cell{width:42px;height:42px;display:flex;align-items:center;justify-content:center;background:#182036;border:1px solid #2e3a55;border-radius:5px;font-size:13px;color:#c9d4ea;transition:background .3s}
.nb5-cell.hi{background:#1f5a4a;border-color:#3ddc97;color:#eafff5}
.nb5-colsum{display:grid;grid-template-columns:repeat(3,42px);gap:4px;grid-column:1;margin-top:4px}
.nb5-colsum div, .nb5-rowsum div{display:flex;align-items:center;justify-content:center;font-size:12px;color:#3ddc97;height:32px}
.nb5-rowsum{display:grid;grid-template-rows:repeat(2,42px);gap:4px;grid-column:2;grid-row:1;margin-left:4px}
.nb5-info{margin-top:12px;font-size:12px;color:#9aa7c7}
</style>
<script>
(function(){
  const base=[[1,2,3],[4,5,6]];
  const grid=document.getElementById('nb5grid');
  const colsum=document.getElementById('nb5colsum');
  const rowsum=document.getElementById('nb5rowsum');
  const info=document.getElementById('nb5info');
  function draw(axis){
    grid.innerHTML=''; colsum.innerHTML=''; rowsum.innerHTML='';
    base.forEach((row,r)=>row.forEach((v,c)=>{
      const cell=document.createElement('div');
      cell.className='nb5-cell'+(axis!==null?' hi':'');
      cell.textContent=v;
      grid.appendChild(cell);
    }));
    if(axis===0){
      for(let c=0;c<3;c++){ const s=base[0][c]+base[1][c]; const d=document.createElement('div'); d.textContent='↓'+s; colsum.appendChild(d); }
      info.textContent='axis=0 collapses ROWS (moves down) → array(['+[0,1,2].map(c=>base[0][c]+base[1][c]).join(', ')+'])';
    } else if(axis===1){
      for(let r=0;r<2;r++){ const s=base[r].reduce((a,b)=>a+b,0); const d=document.createElement('div'); d.textContent='→'+s; rowsum.appendChild(d); }
      info.textContent='axis=1 collapses COLUMNS (moves across) → array(['+base.map(row=>row.reduce((a,b)=>a+b,0)).join(', ')+'])';
    } else {
      const total = base.flat().reduce((a,b)=>a+b,0);
      info.textContent='grid.sum() with no axis → total of everything = '+total;
    }
  }
  document.querySelectorAll('.nb5-toolbar button').forEach(btn=>{
    btn.addEventListener('click', ()=>draw(btn.dataset.axis==='none'?null:Number(btn.dataset.axis)));
  });
  draw(null);
})();
</script>
```

### Lab 26.1B — What is your denominator?

Two branches met their service target for 1 of 2 and 90 of 100 visits. Would you give each branch equal influence, or each visit? Write both answers before running.

```python
import numpy as np
met, visits = np.array([1, 90]), np.array([2, 100])
rates = met / visits
print("Typical branch", rates.mean(), "All visits", met.sum() / visits.sum())
assert np.isclose(np.average(rates, weights=visits), 91 / 102)
wait = np.array([2, 3, 3, 4, 5, 80])
q1, median, q3 = np.quantile(wait, [0.25, 0.5, 0.75])
iqr = q3 - q1
print("Mean, median, IQR", wait.mean(), median, iqr)
print("Population SD, sample SD", wait.std(), wait.std(ddof=1))
print("Investigate", wait[wait > q3 + 1.5 * iqr])
```

The equal-branch average is 70%. The pooled visit rate is about 89.2%. For a full population divide the squared deviations by n. For the usual sample variance estimate use n minus one when n exceeds one. Verify the long wait against its record before excluding it. The median resists a single extreme value better than the mean.

### Lab 26.2 — Reshaping, Stacking & Linear Algebra

Reshape changes an array's dimensions without changing its data:

```python
import numpy as np
flat = np.arange(12)
grid = flat.reshape(3, 4)     # 3 rows, 4 columns
print(grid.reshape(-1))  # flatten back — -1 means "infer this dimension"
print(grid.T)  # transpose — swap rows/columns

a = np.array([1, 2, 3])
b = np.array([4, 5, 6])
print(np.vstack([a, b]))  # stack as rows       → shape (2, 3)
print(np.hstack([a, b]))  # stack side by side  → shape (6,)
print(np.stack([a, b]))  # stack along a new axis → shape (2, 3), same as vstack here
```

> ⚠️ **Common pitfall:** `reshape` requires the new shape's total element count to match the original exactly — `np.arange(12).reshape(3, 5)` raises `ValueError: cannot reshape array of size 12 into shape (3,5)` because 3×5=15 ≠ 12. When you don't want to do the arithmetic yourself, pass `-1` for one dimension and let NumPy infer it: `flat.reshape(3, -1)` figures out the column count automatically.

Basic linear algebra — the operations that power everything from graphics to machine learning:

```python
import numpy as np
A = np.array([[1, 2], [3, 4]])
B = np.array([[5, 6], [7, 8]])

print(A @ B)  # matrix multiplication (or np.matmul(A, B))
print(A.T)  # transpose
print(np.linalg.det(A))  # determinant
print(np.linalg.inv(A))  # inverse
np.linalg.solve(A, np.array([1, 2]))  # solve Ax = b
```

**Mini-Lab:** Reshape a 1D array of 16 numbers into a 4x4 grid, transpose it, and verify `grid @ np.linalg.inv(grid)` is (approximately) the identity matrix.

**→ Challenge: Shape Shifter**

```demo
<div class="nb6">
  <div class="nb6-toolbar">
    <button id="nb6flat">flat = np.arange(12)</button>
    <button id="nb6reshape">.reshape(3, 4)</button>
    <button id="nb6transpose">.T (transpose)</button>
  </div>
  <div class="nb6-grid" id="nb6grid"></div>
  <div class="nb6-info" id="nb6info">Start flat, then reshape, then transpose.</div>
</div>
<style>
.nb6{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:520px}
.nb6-toolbar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.nb6-toolbar button{background:#1b2333;border:1px solid #34405c;color:#8fd3ff;padding:6px 10px;border-radius:6px;font-size:12px;cursor:pointer;font-family:inherit}
.nb6-toolbar button:hover{background:#26314a;border-color:#4fa3e0}
.nb6-grid{display:grid;gap:4px;transition:all .4s ease}
.nb6-cell{width:36px;height:36px;display:flex;align-items:center;justify-content:center;background:#182036;border:1px solid #2e3a55;border-radius:5px;font-size:12px;color:#c9d4ea;transition:all .4s ease}
.nb6-info{margin-top:12px;font-size:12px;color:#9aa7c7}
</style>
<script>
(function(){
  const grid=document.getElementById('nb6grid');
  const info=document.getElementById('nb6info');
  let shape=[1,12];
  let data=Array.from({length:12},(_,i)=>i);
  function draw(){
    grid.style.gridTemplateColumns=`repeat(${shape[1]}, 36px)`;
    grid.innerHTML='';
    data.forEach(v=>{
      const c=document.createElement('div');
      c.className='nb6-cell'; c.textContent=v;
      grid.appendChild(c);
    });
  }
  document.getElementById('nb6flat').addEventListener('click', ()=>{
    shape=[1,12]; data=Array.from({length:12},(_,i)=>i);
    draw(); info.textContent='flat.shape = (12,)';
  });
  document.getElementById('nb6reshape').addEventListener('click', ()=>{
    shape=[3,4];
    const src=Array.from({length:12},(_,i)=>i);
    data = src; // row-major already matches
    draw(); info.textContent='reshape(3, 4).shape = (3, 4) — same data, new layout';
  });
  document.getElementById('nb6transpose').addEventListener('click', ()=>{
    const rows=3, cols=4;
    const g=[]; for(let r=0;r<rows;r++) g.push(data.slice(r*cols,(r+1)*cols));
    const t=[]; for(let c=0;c<cols;c++) for(let r=0;r<rows;r++) t.push(g[r][c]);
    shape=[4,3]; data=t;
    draw(); info.textContent='grid.T.shape = (4, 3) — rows and columns swapped';
  });
  draw();
})();
</script>
```

### Lab 26.3 — Random Sampling & Views vs Copies

NumPy's random module (via a `Generator`, the modern recommended API) drives simulation and sampling. Prefer `np.random.default_rng()` over the legacy `np.random.seed()` / `np.random.rand()` functions you'll see in older code — the `Generator` API has better statistical properties and, critically, lets you create *independent* generators for parallel work instead of relying on one shared global state:

```python
import numpy as np
rng = np.random.default_rng(seed=42)

print(rng.integers(1, 100, size=5))  # 5 random ints in [1, 100)
print(rng.random(5))  # 5 floats in [0, 1)
print(rng.normal(loc=0, scale=1, size=5))  # 5 samples from a normal distribution
print(rng.choice(["a", "b", "c"], size=3))
```

Passing a fixed `seed` makes the "random" sequence **reproducible** — the same seed always produces the same numbers, which matters enormously for debugging and for reproducible experiments/tests.

Slices return **views**, not copies — mutating a slice mutates the original, a common source of bugs:

```python
import numpy as np
a = np.array([1, 2, 3, 4, 5])
view = a[1:4]
view[0] = 99
print(a)   # array([1, 99, 3, 4, 5]) — original changed!

safe_copy = a[1:4].copy()   # explicit copy breaks the link
```

Basic slicing of an array usually shares storage. Integer array and boolean indexing produce copies on retrieval. A base attribute alone cannot tell whether two specific regions overlap. Compare these slices.

```python
import numpy as np
matrix = np.arange(6).reshape(2, 3)
left, right = matrix[:, :1], matrix[:, 1:]
assert np.shares_memory(matrix, left)
assert not np.shares_memory(left, right)
print("overlap", np.shares_memory(left, right))
```

**Mini-Lab:** Seed a random generator, simulate 1000 dice rolls with `rng.integers(1, 7, size=1000)`, and report what fraction landed on 6 (it should land close to 1/6 ≈ 0.167 — the "law of large numbers" in action). Then demonstrate the view-vs-copy trap on a slice of your own array, and check with np.shares_memory against the original.

**→ Challenge: Views & Copies**

```demo
<div class="nb7">
  <div class="nb7-section">
    <button id="nb7roll">Roll 1000 dice (rng.integers(1, 7, size=1000))</button>
    <div class="nb7-track"><div class="nb7-fill" id="nb7fill"></div></div>
    <div class="nb7-out" id="nb7rollout">fraction landing on 6: —</div>
  </div>
  <div class="nb7-section">
    <div class="nb7-label">a = np.array([1, 2, 3, 4, 5]) &nbsp;→&nbsp; view = a[1:4] &nbsp;→&nbsp; view[0] = 99</div>
    <div class="nb7-arrays">
      <div class="nb7-row"><span>a</span><div class="nb7-arr" id="nb7a"></div></div>
      <div class="nb7-row"><span>view</span><div class="nb7-arr" id="nb7v"></div></div>
    </div>
    <div class="nb7-toolbar">
      <button id="nb7mutate">view[0] = 99</button>
      <button id="nb7copy">Use .copy() instead, then mutate</button>
      <button id="nb7reset">Reset</button>
    </div>
    <div class="nb7-out" id="nb7viewout"></div>
  </div>
</div>
<style>
.nb7{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:560px}
.nb7-section{margin-bottom:18px}
.nb7 button{background:#1b2333;border:1px solid #34405c;color:#8fd3ff;padding:6px 10px;border-radius:6px;font-size:12px;cursor:pointer;font-family:inherit;margin-right:6px;margin-bottom:6px}
.nb7 button:hover{background:#26314a;border-color:#4fa3e0}
.nb7-track{height:10px;background:#182036;border-radius:5px;overflow:hidden;margin:10px 0}
.nb7-fill{height:100%;width:0;background:#3ddc97;transition:width .8s ease}
.nb7-out{font-size:12px;color:#c9d4ea}
.nb7-label{font-size:11px;color:#9aa7c7;margin-bottom:8px}
.nb7-row{display:flex;align-items:center;gap:10px;margin-bottom:6px}
.nb7-row span{width:36px;font-size:12px;color:#9aa7c7}
.nb7-arr{display:flex;gap:4px}
.nb7-cell{width:32px;height:32px;display:flex;align-items:center;justify-content:center;background:#182036;border:1px solid #2e3a55;border-radius:5px;font-size:12px;color:#c9d4ea;transition:all .3s}
.nb7-cell.changed{background:#5a2020;border-color:#e0724f;color:#ffd6c9}
.nb7-cell.linked{outline:1px dashed #4fa3e0}
</style>
<script>
(function(){
  const fill=document.getElementById('nb7fill');
  const rollout=document.getElementById('nb7rollout');
  document.getElementById('nb7roll').addEventListener('click', ()=>{
    let sixes=0;
    for(let i=0;i<1000;i++) if(Math.floor(Math.random()*6)+1===6) sixes++;
    const frac=sixes/1000;
    fill.style.width=(frac*100*3)+'%'; // exaggerate scale a bit for visibility (~1/6 expected)
    if (frac*3*100>100) fill.style.width='100%';
    rollout.textContent = `fraction landing on 6: ${frac.toFixed(3)}  (expected ≈ 0.167)`;
  });

  let a = [1,2,3,4,5];
  const aEl=document.getElementById('nb7a');
  const vEl=document.getElementById('nb7v');
  const out=document.getElementById('nb7viewout');
  let isCopy=false;
  function draw(){
    aEl.innerHTML=''; vEl.innerHTML='';
    a.forEach((v,i)=>{
      const c=document.createElement('div');
      c.className='nb7-cell'+((i>=1&&i<=3)?' linked':'')+(v===99?' changed':'');
      c.textContent=v; aEl.appendChild(c);
    });
    a.slice(1,4).forEach(v=>{
      const c=document.createElement('div');
      c.className='nb7-cell'+(v===99?' changed':'');
      c.textContent=v; vEl.appendChild(c);
    });
  }
  draw();
  document.getElementById('nb7mutate').addEventListener('click', ()=>{
    if(!isCopy){ a[1]=99; draw(); out.textContent='original changed! a is now [1, 99, 3, 4, 5] — slices are views, not copies.'; }
    else { out.textContent='(currently in copy mode — click Reset to try the view behavior again)'; }
  });
  document.getElementById('nb7copy').addEventListener('click', ()=>{
    isCopy=true;
    // simulate: copy mutated, original untouched
    vEl.innerHTML='';
    const copyVals=[99,3,4];
    copyVals.forEach(v=>{ const c=document.createElement('div'); c.className='nb7-cell'+(v===99?' changed':''); c.textContent=v; vEl.appendChild(c); });
    out.textContent='safe_copy = a[1:4].copy() then mutated — original a is untouched: [1, 2, 3, 4, 5]';
  });
  document.getElementById('nb7reset').addEventListener('click', ()=>{
    a=[1,2,3,4,5]; isCopy=false; draw(); out.textContent='';
  });
})();
</script>
```

### Animlab: Canvas Gallery — Pixel Grid Engine

Represent an ASCII canvas as a 2D NumPy array of characters (or integer codes), and use array operations to transform it: rotate with `np.rot90`, mirror with `np.fliplr`, and overlay two canvases by broadcasting a boolean mask — all without manual nested loops.

```python
import numpy as np
canvas = np.full((10, 10), ".", dtype="<U1")
canvas[3:7, 3:7] = "#"
rotated = np.rot90(canvas)
mirrored = np.fliplr(canvas)
print(rotated, mirrored)
```

**→ Challenge: Pixel Grid Engine**

```demo
<div class="nb8">
  <div class="nb8-toolbar">
    <button id="nb8rot">np.rot90(canvas)</button>
    <button id="nb8flip">np.fliplr(canvas)</button>
    <button id="nb8reset">Reset canvas</button>
  </div>
  <div class="nb8-grid" id="nb8grid"></div>
</div>
<style>
.nb8{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:420px}
.nb8-toolbar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.nb8-toolbar button{background:#1b2333;border:1px solid #34405c;color:#8fd3ff;padding:6px 10px;border-radius:6px;font-size:12px;cursor:pointer;font-family:inherit}
.nb8-toolbar button:hover{background:#26314a;border-color:#4fa3e0}
.nb8-grid{display:grid;grid-template-columns:repeat(10,22px);gap:2px}
.nb8-cell{width:22px;height:22px;background:#182036;border-radius:2px;transition:background .3s}
.nb8-cell.on{background:#3ddc97}
</style>
<script>
(function(){
  function fresh(){
    const g = Array.from({length:10},()=>Array(10).fill(0));
    for(let r=3;r<7;r++) for(let c=3;c<7;c++) g[r][c]=1;
    return g;
  }
  let canvas = fresh();
  const grid=document.getElementById('nb8grid');
  function draw(){
    grid.innerHTML='';
    canvas.forEach(row=>row.forEach(v=>{
      const c=document.createElement('div');
      c.className='nb8-cell'+(v?' on':'');
      grid.appendChild(c);
    }));
  }
  function rot90(g){
    const n=g.length, m=g[0].length;
    const out=Array.from({length:m},()=>Array(n).fill(0));
    for(let r=0;r<n;r++) for(let c=0;c<m;c++) out[m-1-c][r]=g[r][c];
    return out;
  }
  function fliplr(g){ return g.map(row=>[...row].reverse()); }
  document.getElementById('nb8rot').addEventListener('click', ()=>{ canvas=rot90(canvas); draw(); });
  document.getElementById('nb8flip').addEventListener('click', ()=>{ canvas=fliplr(canvas); draw(); });
  document.getElementById('nb8reset').addEventListener('click', ()=>{ canvas=fresh(); draw(); });
  draw();
})();
</script>
```

---

## Chapter 27 — Pandas Basics: Series & DataFrames

Concepts in this chapter: `Series` vs `DataFrame`, reading data, selection & filtering, handling missing values, dtypes

> [!story] The file from the billing machine
> Kavi's new billing machine can export every bill as a file. Kavi opens it, full of hope: "Now tell me which item earns the most." But the file is a mess. Tea is written in three ways, one bill is there twice, one quantity is empty, and somebody typed 200 cups instead of 2.
> Every real file looks like this. An analyst's first job is to find these problems **before** giving an answer.

**What you will learn in this chapter:**

| The question at Kavi's kadai | pandas idea | Lab |
|---|---|---|
| How do I open the file as a table? | Series, DataFrame, `read_csv` | 27.1 |
| Can I trust this file? | five checks for every new file | 27.1B |
| Which rows do I need? | masks, `.loc`, sorting | 27.2 |
| How do I turn a question into code? | small steps | 27.2B |
| What do I do with gaps and wrong values? | missing values, types, duplicates | 27.3 |
| How do I clean a whole file and prove it? | a cleaning log | 27.3B |

> [!need]
> You need lists and dicts (Python Foundations, Chapter 3) and comparisons such as `>` and `==` (Chapter 2). From NumPy you only need one idea: **one operation can work on a whole column at once** (Lab 25.3).

Pandas builds on NumPy to give you labeled, tabular data — the tool of choice for loading, cleaning, and exploring real-world datasets (CSV exports, database dumps, API responses). If NumPy is "arrays with math," pandas is "spreadsheets with code" — every column is backed by a NumPy array under the hood, so the vectorization habits from Chapters 25–26 carry over directly.

```bash
pip install pandas
```

### Lab 27.1 — Series, DataFrames & Reading Data

A `Series` is a labeled 1D array; a `DataFrame` is a table of `Series` sharing an **index** — the row labels running down the left side. Unless you set one explicitly, pandas assigns a default `0, 1, 2, ...` integer index, but any column (or combination of columns) can become the index, which is what makes `.loc` label-based lookups so powerful later.

```python
import pandas as pd

s = pd.Series([10, 20, 30], index=["a", "b", "c"])
print(s["b"])  # 20

df = pd.DataFrame({
    "title": ["Hello", "World", "Python"],
    "views": [120, 340, 85],
    "style": ["box", "star", "box"],
})
print(df.head())  # first 5 rows
df.info()      # dtypes + non-null counts
print(df.describe())  # quick stats for numeric columns
```

Reading real files is where pandas earns its keep — it has readers for nearly every common tabular format:

```python
import pandas as pd

# sample files (in a real project they already exist)
open("canvases.csv", "w").write("title,views,style\nHello,120,box\nWorld,340,star\n")
pd.DataFrame({"title": ["Python"], "views": [85], "style": ["box"]}).to_json("canvases.json")

csv_df = pd.read_csv("canvases.csv")
json_df = pd.read_json("canvases.json")
print(csv_df, json_df)
csv_df.to_csv("output.csv", index=False)
print(open("output.csv").read())
```

`df.info()` and `df.describe()` answer two different questions: `.info()` tells you about **structure** — column names, dtypes, and non-null counts, which is where you'll first spot unexpected missing data or a numeric column that was read in as text. `.describe()` tells you about **distribution** — count, mean, std, min/max, and quartiles for numeric columns, which is where you'll first spot outliers or an implausible min/max (like a negative `views` count).

> [!deeper] What is inside a DataFrame?
> A DataFrame is a set of columns that share the same row labels. Each column is a Series with **one type**. That is why one wrong value changes a whole column: if a single price is written as `₹20`, pandas keeps all the prices of that column as text, and you can no longer calculate with them.

```python
import pandas as pd

good = pd.Series(["15", "20"]).astype(int)
bad = pd.Series(["15", "₹20"])
print(good.sum())      # numbers: 35
print(bad.sum())       # texts are joined: 15₹20
```

> [!mistake]
> - Trusting a column because it *looks* like numbers. Check `df.dtypes`. Text columns show `object` in pandas 2 and `str` in pandas 3.
> - Losing zeros at the front. `read_csv` turns the code `007` into the number 7. Read codes and phone numbers as text: `pd.read_csv(file, dtype={"code": str})`.
> - Forgetting `index=False` in `to_csv`. The row numbers then come back as an extra column named `Unnamed: 0`.

> [!ivlothaan]
> A Series is one column. A DataFrame is many columns side by side. `read_csv` opens a file as a table, `.info()` shows its structure and `.describe()` shows its numbers.

**Mini-Lab:** Build a `DataFrame` of 5 canvases with columns `title`, `views`, and `style`, then run `.info()` and `.describe()` and explain one thing each tells you.

**→ Challenge: DataFrame Basics**

```demo
<div class="nb9">
  <div class="nb9-toolbar">
    <button data-op="head">df.head()</button>
    <button data-op="info">df.info()</button>
    <button data-op="describe">df.describe()</button>
  </div>
  <table class="nb9-table" id="nb9table"></table>
  <pre class="nb9-out" id="nb9out"></pre>
</div>
<style>
.nb9{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:560px}
.nb9-toolbar{display:flex;gap:8px;margin-bottom:14px}
.nb9-toolbar button{background:#1b2333;border:1px solid #34405c;color:#8fd3ff;padding:6px 10px;border-radius:6px;font-size:12px;cursor:pointer;font-family:inherit}
.nb9-toolbar button:hover{background:#26314a;border-color:#4fa3e0}
.nb9-table{border-collapse:collapse;width:100%;font-size:12px;margin-bottom:10px}
.nb9-table th,.nb9-table td{border:1px solid #2e3a55;padding:5px 8px;text-align:left;color:#c9d4ea}
.nb9-table th{background:#182036;color:#8fd3ff}
.nb9-out{background:#182036;border:1px solid #2e3a55;border-radius:6px;padding:10px;font-size:11px;color:#9aa7c7;white-space:pre-wrap;min-height:20px}
</style>
<script>
(function(){
  const rows=[
    {title:'Hello', views:120, style:'box'},
    {title:'World', views:340, style:'star'},
    {title:'Python', views:85, style:'box'},
    {title:'Canvas', views:210, style:'star'},
    {title:'Loops', views:60, style:'box'},
  ];
  const table=document.getElementById('nb9table');
  const out=document.getElementById('nb9out');
  function drawTable(list){
    let html='<tr><th>#</th><th>title</th><th>views</th><th>style</th></tr>';
    list.forEach((r,i)=>{html+=`<tr><td>${i}</td><td>${r.title}</td><td>${r.views}</td><td>${r.style}</td></tr>`;});
    table.innerHTML=html;
  }
  const ops={
    head: ()=>{ drawTable(rows.slice(0,5)); out.textContent='(showing first 5 rows)'; },
    info: ()=>{
      drawTable(rows);
      out.textContent = `<class 'pandas.DataFrame'>\nRangeIndex: ${rows.length} entries, 0 to ${rows.length-1}\ntitle   ${rows.length} non-null  object\nviews   ${rows.length} non-null  int64\nstyle   ${rows.length} non-null  object`;
    },
    describe: ()=>{
      drawTable(rows);
      const v=rows.map(r=>r.views);
      const mean=(v.reduce((a,b)=>a+b,0)/v.length);
      const std=Math.sqrt(v.reduce((a,b)=>a+(b-mean)**2,0)/v.length);
      out.textContent = `views\ncount   ${v.length}\nmean    ${mean.toFixed(2)}\nstd     ${std.toFixed(2)}\nmin     ${Math.min(...v)}\nmax     ${Math.max(...v)}`;
    }
  };
  document.querySelectorAll('.nb9-toolbar button').forEach(btn=>{
    btn.addEventListener('click', ()=>ops[btn.dataset.op]());
  });
  ops.head();
})();
</script>
```

### Lab 27.1B — Five Questions for Every New File

Do not calculate anything yet. First ask the file five questions. This takes two minutes and saves you from a wrong report.

| Question | Code | What you look for |
|---|---|---|
| How big is it? | `df.shape` | far fewer or more rows than you expected |
| Does each column have the right type? | `df.dtypes` | a price or date stored as text |
| What is missing? | `df.isna().sum()` | gaps in columns that you need |
| Is anything there twice? | `df.duplicated().sum()` | the same bill counted two times |
| Do the values make sense? | `.min()`, `.max()`, `.value_counts()` | negative prices, 200 cups, "tea" and "Tea" |

Here is Kavi's file. Read the seven rows yourself first and find the problems. Then run the code and compare.

```python
import pandas as pd
from io import StringIO

text = """bill,date,item,qty,price,customer
B01,05/01/2026,Tea,2,15,Ravi
B02,05/01/2026,tea ,1,15,Mani
B03,06/01/2026,Vada,3,₹20,Ravi
B03,06/01/2026,Vada,3,₹20,Ravi
B04,06/01/2026,Coffee,,25,
B05,07/01/2026,COFFEE,2,25,Sara
B06,07/01/2026,Tea,200,15,Mani
"""
df = pd.read_csv(StringIO(text))       # StringIO lets us read a text as if it were a file

print("1. Rows and columns:", df.shape)
print("2. Types:")
print(df.dtypes)
print("3. Missing:")
print(df.isna().sum())
print("4. Repeated rows:", df.duplicated().sum())
print("5. Quantity from", df["qty"].min(), "to", df["qty"].max())
print(df["item"].value_counts())
```

**How to read this output:**

| What you see | What it means | What to do |
|---|---|---|
| `price` is text, not a number | the `₹` sign is part of the value | remove the sign, then change the type |
| `qty` has 1 missing value | nobody knows how much was sold on B04 | ask, or leave the bill out and say so |
| `customer` has 1 missing value | the machine did not ask for a name | keep the bill, write `"Unknown"` |
| 1 repeated row | B03 was exported twice | keep it once |
| `qty` goes up to 200 | maybe a typing mistake, maybe a wedding order | **ask Kavi**, never guess |
| Tea, `tea ` with a space, and COFFEE | the same items, written differently | make the spelling equal |

> [!deeper] Why not simply delete the strange rows?
> A strange value is a question, not a mistake. 200 cups could be a wedding order, and then it is the most important row in the file. If you delete it without asking, your report is wrong and nobody can see it. Good analysts write down what they found, ask the person who knows, and keep a note of the answer.

> [!mistake]
> Jumping straight to `df["price"].sum()`. On this file it does not even stop with an error. It joins the texts into something like `1515₹20₹20252515`. In a bigger file, a repeated row or a wrong 200 gives a number that looks completely normal. That is much more dangerous.

> [!ivlothaan]
> Size, types, gaps, repeats, strange values. Ask these five before the first calculation, every time.

> [!try]
> Add the line `B07,08/01/2026,Vada,-2,20,Sara` to the text and run it again. Which of the five questions finds the problem?

**→ Challenge: First Look**

### Lab 27.2 — Selection & Filtering

"Show me only the big bills." Choosing rows is the thing you will do most often. pandas does it in two steps, and it helps to look at each step alone:

```python
import pandas as pd

df = pd.DataFrame({"item": ["Tea", "Vada", "Coffee"], "amount": [30, 60, 25]})

mask = df["amount"] > 28      # step 1: one True or False for every row
print(mask)
print(df[mask])               # step 2: keep only the rows with True
```

The True/False column is called a **mask**. When a filter gives you the wrong rows, print the mask. You will see at once which row got the wrong answer.

Two selectors matter most: `.loc` (label-based) and `.iloc` (position-based):

```python
import pandas as pd
df = pd.DataFrame({
    "title": ["Hello", "World", "Python"],
    "views": [120, 340, 85],
    "style": ["box", "star", "box"]
}, index=[10, 20, 30])
print(df.loc[20, "title"], df.iloc[1, 0])
mask = df["views"] > 100
popular = df.loc[mask].copy()
both = df.loc[mask & (df["style"] == "box")]
print(popular["title"].tolist(), both["title"].tolist())
assert both["title"].tolist() == ["Hello"]
df["flag"] = False
df.loc[mask, "flag"] = True
print(df)
```

> ⚠️ **Common pitfall:** you must use `&` and `|` (not Python's `and`/`or`) when combining boolean conditions on Series, and each condition needs its own parentheses because `&` binds more tightly than `>`/`==`. `df[df["views"] > 100 & df["style"] == "box"]` will raise a confusing error — always write `df[(cond1) & (cond2)]`.

```python
import pandas as pd
df = pd.DataFrame({
    "title": ["Hello", "World", "Python"],
    "views": [120, 340, 85],
    "style": ["box", "star", "box"]
}, index=[10, 20, 30])
print(df.sort_values("views", ascending=False))
print(df.sort_values(["style", "views"]))
```

For complex filters, `df.query("views > 100 and style == 'box'")` reads closer to plain English and avoids the `&`/parentheses trap above — worth knowing even though boolean masking is more common in practice.

In pandas 2.2, chained assignment can warn or fail to update the parent. With Copy-on-Write (the default in pandas 3), modifying a selection will not update the parent. Use one df.loc assignment to change the parent, or .copy() for an explicitly independent working table.

| You want | Write |
|---|---|
| one column | `df["item"]` |
| two columns | `df[["item", "amount"]]` (a list inside the brackets) |
| rows that fit a rule | `df[df["amount"] > 28]` |
| both rules true | `df[(rule1) & (rule2)]` |
| one of the rules true | `df[(rule1) \| (rule2)]` |
| the opposite | `df[~(rule)]` |
| one of several values | `df[df["item"].isin(["Tea", "Coffee"])]` |
| text that contains something | `df[df["item"].str.contains("tea", case=False, na=False)]` |
| rows **and** columns | `df.loc[rule, ["item", "amount"]]` |

> [!mistake]
> - `df["item", "amount"]` gives a `KeyError`. For more than one column you need the double brackets.
> - `df[df["amount"] > 28]["paid"] = True` does not change `df`. Use one step: `df.loc[df["amount"] > 28, "paid"] = True`.
> - After a filter the old row labels stay (0, 2, 5). `df.loc[1]` can then fail although the table has rows. Use `.iloc[1]` for "the second row".

> [!ivlothaan]
> A rule gives a mask, the mask keeps the rows. `.loc` uses labels, `.iloc` uses positions.

**Mini-Lab:** From your canvas `DataFrame`, select only canvases with `style == "box"` and `views` above the column's own mean, sorted by `views` descending.

**→ Challenge: Filter & Sort**

```demo
<div class="nb10">
  <div class="nb10-controls">
    <label>views &gt; <input type="range" id="nb10min" min="0" max="350" value="0"><span id="nb10minval">0</span></label>
    <label>style: <select id="nb10style"><option value="all">all</option><option value="box">box</option><option value="star">star</option></select></label>
    <label><input type="checkbox" id="nb10sort"> sort by views desc</label>
  </div>
  <table class="nb10-table" id="nb10table"></table>
  <div class="nb10-code" id="nb10code"></div>
</div>
<style>
.nb10{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:580px}
.nb10-controls{display:flex;flex-wrap:wrap;gap:16px;margin-bottom:14px;font-size:12px;color:#9aa7c7;align-items:center}
.nb10-controls select, .nb10-controls input[type=range]{vertical-align:middle}
.nb10-table{border-collapse:collapse;width:100%;font-size:12px;margin-bottom:10px}
.nb10-table th,.nb10-table td{border:1px solid #2e3a55;padding:5px 8px;text-align:left;color:#c9d4ea}
.nb10-table th{background:#182036;color:#8fd3ff}
.nb10-table tr.faded{opacity:.25}
.nb10-code{background:#182036;border:1px solid #2e3a55;border-radius:6px;padding:8px 10px;font-size:11px;color:#3ddc97}
</style>
<script>
(function(){
  const rows=[
    {title:'Hello', views:120, style:'box'},
    {title:'World', views:340, style:'star'},
    {title:'Python', views:85, style:'box'},
    {title:'Canvas', views:210, style:'star'},
    {title:'Loops', views:60, style:'box'},
    {title:'Arrays', views:275, style:'box'},
  ];
  const table=document.getElementById('nb10table');
  const code=document.getElementById('nb10code');
  const minEl=document.getElementById('nb10min');
  const minVal=document.getElementById('nb10minval');
  const styleEl=document.getElementById('nb10style');
  const sortEl=document.getElementById('nb10sort');
  function update(){
    minVal.textContent=minEl.value;
    let list=[...rows];
    let sorted = sortEl.checked ? [...list].sort((a,b)=>b.views-a.views) : list;
    let html='<tr><th>title</th><th>views</th><th>style</th></tr>';
    sorted.forEach(r=>{
      const passes = r.views > Number(minEl.value) && (styleEl.value==='all' || r.style===styleEl.value);
      html+=`<tr class="${passes?'':'faded'}"><td>${r.title}</td><td>${r.views}</td><td>${r.style}</td></tr>`;
    });
    table.innerHTML=html;
    let expr = `df[df["views"] > ${minEl.value}]`;
    if(styleEl.value!=='all') expr = `df[(df["views"] > ${minEl.value}) & (df["style"] == "${styleEl.value}")]`;
    if(sortEl.checked) expr += `.sort_values("views", ascending=False)`;
    code.textContent = expr;
  }
  [minEl,styleEl,sortEl].forEach(el=>el.addEventListener('input', update));
  update();
})();
</script>
```

### Lab 27.2B — From a Question to Code

Many people know the pandas commands and still sit in front of an empty editor. The missing skill is **cutting a question into small steps**. Practise it like this: worked example, half-finished example, and then one on your own.

**1. Watch.** Kavi asks: *"Which item earned the most, if we only look at small bills under ₹50?"*

| Words in the question | Step | pandas |
|---|---|---|
| "earned" | I need money, but I only have quantity and price | `df["amount"] = df["qty"] * df["price"]` |
| "only bills under ₹50" | keep some rows | `small = df[df["amount"] < 50]` |
| "which item" | add up per item | `.groupby("item")["amount"].sum()` |
| "the most" | sort, biggest first | `.sort_values(ascending=False)` |

```python
import pandas as pd

df = pd.DataFrame({
    "item": ["Tea", "Vada", "Coffee", "Tea", "Tea"],
    "qty": [2, 3, 1, 1, 3],
    "price": [15, 20, 25, 15, 15],
})
df["amount"] = df["qty"] * df["price"]
small = df[df["amount"] < 50]
print(small)                      # look at the rows before you add them up
answer = small.groupby("item")["amount"].sum().sort_values(ascending=False)
print(answer)
```

`groupby` gets its own lab in Chapter 28. For now read it as "for each item".

**2. Finish it.** *"How many cups of tea did we sell in bills with more than one cup?"* Two steps are done. Replace the `0` with the last step.

```python
import pandas as pd

df = pd.DataFrame({"item": ["Tea", "Vada", "Tea", "Tea"], "qty": [2, 3, 1, 3]})
tea = df[df["item"] == "Tea"]
more = tea[tea["qty"] > 1]
cups = 0          # your turn: add up the qty column of more
print("Cups:", cups)
```

<details>
<summary>Check your answer</summary>

`cups = more["qty"].sum()` prints `Cups: 5`. The bills with 2 and 3 cups count, the bill with 1 cup does not.

</details>

**3. On your own.** *"What was the biggest bill for Coffee?"* First write the steps in words. Then write the code.

<details>
<summary>Check your steps</summary>

Make an `amount` column. Keep the rows where `item` is Coffee. Take `.max()` of `amount`.

</details>

> [!mistake]
> Writing everything in one long line at the start. When the number is wrong, you cannot see which part is wrong. Write one step per line and print in between. You can join the lines later.

> [!ivlothaan]
> Underline the words in the question. Each word becomes one small step: make a column, keep rows, group, sort.

### Lab 27.3 — Cleaning Data: Missing Values & Dtypes

"What should I put into the empty field?" Many courses answer: zero. That is often wrong. An empty quantity does not mean that nothing was sold. It means that **nobody wrote it down**. Decide like this:

| The gap means | Example | What to do |
|---|---|---|
| really nothing | no discount was given | fill with `0` |
| not known, and you need it | the quantity of a bill | ask. If nobody knows, leave the row out and count how many you left out |
| not known, and you do not need it | the customer name in a sales total | keep the row, write `"Unknown"` |
| the same as the row above | a date written only once per page | `ffill()`, after you sorted the rows |

See what a wrong zero does to an average:

```python
import pandas as pd

minutes = pd.Series([10, None, 14])
print("Average of the known values:", minutes.mean())
print("Average after filling with 0:", minutes.fillna(0).mean())
```

12 minutes became 8 minutes. No customer ever waited 8 minutes.

**Profile before filling.** Each row should represent one reading in minutes. Count repeated IDs before calculating means. Here the repeated record is an exact duplicate and negative readings are impossible.

```python
import pandas as pd
df = pd.DataFrame({"id":[1,2,3,3,4,5], "site":["A","A","B","B",None,"B"],
                   "minutes":[0,None,60,60,3,-1]})
print("Repeated IDs", df.id.duplicated().sum(), "Impossible", (df.minutes < 0).sum())
valid = df.drop_duplicates().loc[lambda x: x.minutes.isna() | (x.minutes >= 0)]
profile = valid.groupby("site", dropna=False).minutes.agg(["size","count","mean","median"])
profile["missing"] = profile["size"] - profile["count"]
print(profile, valid.minutes.skew())
print("Known mean", valid.minutes.mean(), "Zero-filled mean", valid.minutes.fillna(0).mean())
assert profile.loc["A","size"] == 2 and profile.loc["A","count"] == 1
```

Repeat as a notebook and as a script. Restart both and check that the same rows survive. Explain why a missing site belongs in the denominator here and why a genuine zero is evidence.

Real data is messy — pandas represents missing values as `NaN` and gives you tools to handle them deliberately rather than silently:

```python
import pandas as pd
df = pd.DataFrame({
    "title": ["Hello", "World", None],
    "views": [120, None, 85],
})

print(df.isna())  # boolean map of missing values (isnull() is an identical alias)
print(df.isna().sum())  # count of missing values per column
print(df.dropna())  # drop rows with any missing value
print(df.dropna(subset=["title"]))  # only consider this column when dropping
print(df.fillna({"title": "Untitled", "views": 0}))  # fill with different defaults per column
print(df.ffill())  # Demonstration only. Are adjacent records related?
df["views"] = df["views"].astype("Int64")       # nullable integer dtype (capital I)

print(df.duplicated())  # find duplicate rows
print(df.duplicated(subset=["title"]))  # duplicate check on specific columns only
print(df.drop_duplicates())
```

Forward fill carries a value to later rows. Sort by time and group by customer first when that is the business rule. Never carry values across unrelated customers. Nullable Int64 preserves missing integers.

Chaining cleanup steps, the same "chain of methods" idea from Lab 1.5:

```python
import pandas as pd
df = pd.DataFrame({
    "title": ["Hello", "World", None],
    "views": [120, None, 85],
})
clean = (
    df.dropna(subset=["title"])
      .fillna({"views": 0})
      .drop_duplicates()
      .reset_index(drop=True)
)
print(clean)
```

> [!deeper] Why does a gap turn whole numbers into decimals?
> pandas writes a gap in a number column as `NaN`, "not a number". `NaN` is itself a decimal value. A column has only one type, so `[120, None, 85]` becomes `120.0, NaN, 85.0`. `Int64` with a capital I is a newer type that can hold whole numbers and gaps together.
> One more surprise: `NaN` is not equal to anything, not even to itself. So `df["views"] == None` never finds a gap. Use `df["views"].isna()`.

> [!mistake]
> - `df.dropna()` without `subset`. One empty note field throws away a whole good row. Name the columns that you really need.
> - `df.drop_duplicates()` on its own line does nothing to `df`. It gives you a new table. Write `df = df.drop_duplicates()`.
> - Removing "duplicates" that are real. Two teas for ₹15 on the same day can be two customers. Compare the bill number, not only the values.

> [!ivlothaan]
> Ask first what the gap means. Then fill, keep or leave out, and always say how many rows it was.

**Mini-Lab:** Given a `DataFrame` with missing `title` and `views` values, drop rows missing a title, fill missing `views` with `0`, and reset the index — all in one chained expression.

**→ Challenge: Data Cleaner**

```demo
<div class="nb11">
  <div class="nb11-toolbar">
    <button id="nb11dropna">.dropna(subset=["title"])</button>
    <button id="nb11fillna">.fillna({"views": 0})</button>
    <button id="nb11dedupe">.drop_duplicates()</button>
    <button id="nb11reset">.reset_index(drop=True) / reset demo</button>
  </div>
  <table class="nb11-table" id="nb11table"></table>
  <div class="nb11-out" id="nb11out"></div>
</div>
<style>
.nb11{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:580px}
.nb11-toolbar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.nb11-toolbar button{background:#1b2333;border:1px solid #34405c;color:#8fd3ff;padding:6px 10px;border-radius:6px;font-size:12px;cursor:pointer;font-family:inherit}
.nb11-toolbar button:hover{background:#26314a;border-color:#4fa3e0}
.nb11-table{border-collapse:collapse;width:100%;font-size:12px;margin-bottom:10px}
.nb11-table th,.nb11-table td{border:1px solid #2e3a55;padding:5px 8px;text-align:left;color:#c9d4ea}
.nb11-table th{background:#182036;color:#8fd3ff}
.nb11-table td.nan{color:#e0724f;font-style:italic}
.nb11-out{font-size:11px;color:#9aa7c7}
</style>
<script>
(function(){
  const initial=[
    {title:'Hello', views:120},
    {title:'World', views:null},
    {title:null, views:85},
    {title:'World', views:340},
    {title:'Canvas', views:null},
  ];
  let rows = JSON.parse(JSON.stringify(initial));
  const table=document.getElementById('nb11table');
  const out=document.getElementById('nb11out');
  function draw(){
    let html='<tr><th>#</th><th>title</th><th>views</th></tr>';
    rows.forEach((r,i)=>{
      html+=`<tr><td>${i}</td><td class="${r.title===null?'nan':''}">${r.title===null?'NaN':r.title}</td><td class="${r.views===null?'nan':''}">${r.views===null?'NaN':r.views}</td></tr>`;
    });
    table.innerHTML=html;
  }
  document.getElementById('nb11dropna').addEventListener('click', ()=>{
    rows = rows.filter(r=>r.title!==null);
    draw(); out.textContent='dropped rows with missing title';
  });
  document.getElementById('nb11fillna').addEventListener('click', ()=>{
    rows = rows.map(r=>({...r, views: r.views===null?0:r.views}));
    draw(); out.textContent='filled missing views with 0';
  });
  document.getElementById('nb11dedupe').addEventListener('click', ()=>{
    const seen=new Set(); const deduped=[];
    rows.forEach(r=>{ const key=r.title+'|'+r.views; if(!seen.has(key)){seen.add(key); deduped.push(r);} });
    rows=deduped; draw(); out.textContent='dropped duplicate rows';
  });
  document.getElementById('nb11reset').addEventListener('click', ()=>{
    rows = JSON.parse(JSON.stringify(initial));
    draw(); out.textContent='reset to raw data — index reset to 0..n';
  });
  draw();
})();
</script>
```

### Lab 27.3B — Clean Kavi's Bills from Start to End

Now put everything together. We clean the whole file one problem at a time and **print the number of rows after each step**. This is the cleaning log. With it you can answer the question every boss asks: "Why is your total different from mine?"

```python
import pandas as pd
from io import StringIO

text = """bill,date,item,qty,price,customer
B01,05/01/2026,Tea,2,15,Ravi
B02,05/01/2026,tea ,1,15,Mani
B03,06/01/2026,Vada,3,₹20,Ravi
B03,06/01/2026,Vada,3,₹20,Ravi
B04,06/01/2026,Coffee,,25,
B05,07/01/2026,COFFEE,2,25,Sara
B06,07/01/2026,Tea,200,15,Mani
"""
df = pd.read_csv(StringIO(text))
print("Start:", len(df), "rows")

df = df.drop_duplicates()                                     # B03 was there twice
print("Without repeated rows:", len(df))

df["item"] = df["item"].str.strip().str.title()               # "tea ", "COFFEE" -> "Tea", "Coffee"
df["price"] = pd.to_numeric(df["price"].str.replace("₹", ""), errors="coerce")
df["date"] = pd.to_datetime(df["date"], format="%d/%m/%Y")    # day first, as we write it in India
df["customer"] = df["customer"].fillna("Unknown")

no_qty = df[df["qty"].isna()]                                 # B04: nobody knows
ask = df[df["qty"] > 50]                                      # B06: 200 cups?
clean = df[df["qty"].notna() & (df["qty"] <= 50)].copy()
clean["amount"] = clean["qty"] * clean["price"]

print("Left out, no quantity:", no_qty["bill"].tolist())
print("Left out, ask Kavi:", ask["bill"].tolist())
print("Used for the report:", len(clean))
assert len(clean) + len(no_qty) + len(ask) == len(df)         # no row was lost on the way
print(clean[["bill", "item", "amount"]])
print("Total: ₹", clean["amount"].sum())
```

**What each tool does:**

| Tool | Before | After |
|---|---|---|
| `.str.strip()` | `"tea "` | `"tea"` |
| `.str.title()` | `"COFFEE"` | `"Coffee"` |
| `.str.replace("₹", "")` | `"₹20"` | `"20"` |
| `pd.to_numeric(..., errors="coerce")` | `"20"`, `"free"` | `20.0`, `NaN` |
| `pd.to_datetime(..., format="%d/%m/%Y")` | `"05/01/2026"` | 5 January 2026 |

> [!deeper] The date that is wrong without an error
> `05/01/2026` is 5 January in India and May 1 in the USA. Without a `format`, pandas reads it the American way. It gives no error, and your January sales move to May. Always say which format the file has. Run this and compare:

```python
import pandas as pd

print(pd.to_datetime("05/01/2026").strftime("%d %B %Y"))
print(pd.to_datetime("05/01/2026", format="%d/%m/%Y").strftime("%d %B %Y"))
```

**The number of bill B06.** Look at the difference that one row makes. With 200 cups the total is ₹3,155. Without it, the total is ₹155. If you send ₹3,155 and Kavi typed 200 by mistake, Kavi orders milk for a day that never happened.

**Write the note for your report.** Three short sentences are enough:

> I used 4 of 7 rows. One row was there twice. B04 has no quantity, and B06 shows 200 cups, so I left both out until you confirm them.

> [!mistake]
> - Changing the original file. Read it, clean a copy in Python and save the result under a new name. You will need the original again.
> - `errors="coerce"` without counting. It turns every value it cannot read into a gap, silently. Count the gaps before and after.

> [!ivlothaan]
> One problem, one step, one row count. Rows used plus rows left out must give the rows you started with.

> [!try]
> Kavi calls back: "200 was a mistake, it was 2." Change that one value with `df.loc[df["bill"] == "B06", "qty"] = 2` right after the first cleaning step. What is the new total?

**→ Challenge: Bill Cleaner**

#### Go deeper: Practice ladder

Four problems, medium to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Blank Towns**

**→ Challenge: Valid Marks**

**→ Challenge: Latest Contact**

**→ Challenge: Reading Repairs**

### Animlab: Canvas Gallery — Analytics Import

Load a CSV export of canvas gallery activity (`title, views, style, created_at`), clean it (drop duplicates, fill missing views with `0`), and produce a small summary table: total canvases, canvases per style, and the top 3 most-viewed canvases.

```python
import pandas as pd

# sample activity file with one duplicate row and one missing value
open("canvas_activity.csv", "w").write(
    "title,views,style\nHello,120,box\nWorld,340,star\nPython,,box\nHello,120,box\nRiver,95,dots\n")

df = pd.read_csv("canvas_activity.csv").drop_duplicates()
df["views"] = df["views"].fillna(0)
top3 = df.sort_values("views", ascending=False).head(3)
by_style = df["style"].value_counts()
print(top3)
print(by_style)
```

`value_counts()` is worth memorizing on its own — it's the fastest way to answer "how many of each category do I have," and it's equivalent to `df.groupby("style").size()`, a preview of the `groupby` machinery in the next chapter.

**→ Challenge: Analytics Import**

```demo
<div class="nb12">
  <button id="nb12run">Run: load → drop_duplicates → fillna(0) → summarize</button>
  <div class="nb12-flow" id="nb12flow"></div>
  <div class="nb12-summary" id="nb12summary"></div>
</div>
<style>
.nb12{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:580px}
.nb12 button{background:#1b2333;border:1px solid #34405c;color:#8fd3ff;padding:6px 10px;border-radius:6px;font-size:12px;cursor:pointer;font-family:inherit;margin-bottom:14px}
.nb12 button:hover{background:#26314a;border-color:#4fa3e0}
.nb12-flow{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.nb12-step{background:#182036;border:1px solid #2e3a55;border-radius:6px;padding:8px 10px;font-size:11px;color:#9aa7c7;opacity:.3;transition:opacity .3s}
.nb12-step.active{opacity:1;color:#3ddc97;border-color:#3ddc97}
.nb12-summary{display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:12px}
.nb12-card{background:#182036;border:1px solid #2e3a55;border-radius:8px;padding:10px}
.nb12-card h4{margin:0 0 6px 0;color:#8fd3ff;font-size:11px}
.nb12-card div{color:#c9d4ea;font-size:12px}
</style>
<script>
(function(){
  const raw=[
    {title:'Hello', views:120, style:'box'},
    {title:'World', views:null, style:'star'},
    {title:'World', views:null, style:'star'},
    {title:'Python', views:85, style:'box'},
    {title:'Canvas', views:210, style:'star'},
    {title:'Loops', views:60, style:'box'},
    {title:'Arrays', views:400, style:'star'},
  ];
  const flow=document.getElementById('nb12flow');
  const summary=document.getElementById('nb12summary');
  const steps=['read_csv(...)','drop_duplicates()','fillna({"views":0})','sort_values("views").head(3)','value_counts("style")'];
  flow.innerHTML = steps.map(s=>`<div class="nb12-step">${s}</div>`).join('');
  document.getElementById('nb12run').addEventListener('click', ()=>{
    const els = flow.querySelectorAll('.nb12-step');
    els.forEach(e=>e.classList.remove('active'));
    let i=0;
    const iv=setInterval(()=>{
      if(i<els.length) els[i].classList.add('active');
      i++;
      if(i>els.length){ clearInterval(iv); finish(); }
    }, 350);
  });
  function finish(){
    const seen=new Set(); const deduped=[];
    raw.forEach(r=>{ const k=r.title+r.style; if(!seen.has(k)){seen.add(k); deduped.push(r);} });
    const cleaned = deduped.map(r=>({...r, views: r.views===null?0:r.views}));
    const top3 = [...cleaned].sort((a,b)=>b.views-a.views).slice(0,3);
    const byStyle = {};
    cleaned.forEach(r=>{ byStyle[r.style]=(byStyle[r.style]||0)+1; });
    summary.innerHTML = `
      <div class="nb12-card"><h4>total canvases</h4><div>${cleaned.length}</div></div>
      <div class="nb12-card"><h4>canvases per style</h4><div>${Object.entries(byStyle).map(([k,v])=>`${k}: ${v}`).join('<br>')}</div></div>
      <div class="nb12-card" style="grid-column:1/3"><h4>top 3 most-viewed</h4><div>${top3.map(t=>`${t.title} — ${t.views}`).join('<br>')}</div></div>
    `;
  }
})();
</script>
```

---

## Chapter 28 — Pandas Advanced: GroupBy, Merge & Time Series

Concepts in this chapter: `groupby` & aggregation, merge/join/concat, pivot tables, time series, `apply`/vectorized alternatives

> [!story] Three questions before the shop opens
> The file is clean. Kavi's partner sits down with a cup of tea and asks: "Which item brings the most money? Which area do our customers come from? Are we better than last month?"
> None of the answers is in a single row. You have to put rows together, bring in a second table, and compare time.

**What you will learn in this chapter:**

| The partner's question | pandas idea | Lab |
|---|---|---|
| How much per item? | `groupby` | 28.1 |
| Where do the customers live? | `merge` | 28.2 |
| Why is the total suddenly double? | checking a join | 28.2B |
| How does it change by month? | dates, `resample`, pivot tables | 28.3 |
| Are we growing? | growth in percent | 28.3C |
| What do I tell the partner? | the answer in three sentences | 28.5C |

> [!need]
> Finish Lab 27.2B and Lab 27.3B first. If you know SQL already, you have a head start: `groupby` is `GROUP BY` and `merge` is `JOIN`.

This chapter is where pandas stops feeling like "a nicer spreadsheet" and starts feeling like "a query engine" — `groupby`, `merge`, and `pivot_table` together cover most of what you'd otherwise reach for SQL to do.

### Lab 28.1 — GroupBy & Aggregation

"How much did each item bring in?" By hand you would make one pile of bills per item and then add up each pile. Look at both ways side by side:

```python
import pandas as pd

df = pd.DataFrame({"item": ["Tea", "Vada", "Tea", "Coffee", "Vada"],
                   "amount": [30, 60, 15, 50, 20]})

piles = {}                                    # by hand: one pile per item
for item, amount in zip(df["item"], df["amount"]):
    piles[item] = piles.get(item, 0) + amount
print(piles)

print(df.groupby("item")["amount"].sum())     # pandas does the same in one line
```

Read the pandas line from left to right: **for each** `item`, take `amount`, and add it up.

`groupby` is pandas' split-apply-combine engine — split rows into groups, apply an aggregation, combine the results. Nothing actually happens until you call an aggregation like `.sum()` or `.agg()`; `df.groupby("style")` on its own just returns a lazy `GroupBy` object describing the plan.

```python
import pandas as pd

df = pd.DataFrame({
    "title":  ["Hello", "World", "Python", "River", "Sun"],
    "author": ["Ana", "Ben", "Ana", "Ben", "Ana"],
    "style":  ["box", "star", "box", "dots", "star"],
    "views":  [120, 340, 85, 95, 60],
})

print(df.groupby("style")["views"].sum())      # total views per style
print(df.groupby("style")["views"].mean())     # average views per style
print(df.groupby("style").agg(
    total_views=("views", "sum"),
    canvas_count=("title", "count"),
    avg_views=("views", "mean"),
))
```

Group by multiple columns for finer breakdowns:

```python
import pandas as pd

df = pd.DataFrame({
    "title":  ["Hello", "World", "Python", "River", "Sun"],
    "author": ["Ana", "Ben", "Ana", "Ben", "Ana"],
    "style":  ["box", "star", "box", "dots", "star"],
    "views":  [120, 340, 85, 95, 60],
})
print(df.groupby(["style", "author"])["views"].sum())
```

When you need the aggregate *back on every original row* instead of collapsed into one row per group — e.g. "what % of this style's total views does each canvas represent" — reach for `.transform()` instead of `.agg()`:

```python
import pandas as pd

df = pd.DataFrame({
    "title":  ["Hello", "World", "Python", "River", "Sun"],
    "author": ["Ana", "Ben", "Ana", "Ben", "Ana"],
    "style":  ["box", "star", "box", "dots", "star"],
    "views":  [120, 340, 85, 95, 60],
})
df["style_total"] = df.groupby("style")["views"].transform("sum")   # same length as df
df["pct_of_style"] = df["views"] / df["style_total"]
print(df)
```

| You want per group | Write |
|---|---|
| the total | `.sum()` |
| the average, the middle value | `.mean()`, `.median()` |
| how many rows | `.size()` |
| how many rows with a value | `.count()` (gaps are not counted) |
| how many **different** values | `.nunique()` |
| several at once, with your own names | `.agg(total=("amount", "sum"), bills=("bill", "nunique"))` |

> [!deeper] The average of averages is a trap
> Two shops: one has 1 bill of ₹100, the other has 9 bills of ₹20. The shop averages are 100 and 20, and the average of these two is 60. But the 10 bills together make ₹280, so the real average bill is ₹28. Small groups count too much when you average the averages. Go back to the rows, or divide total money by total bills.

```python
import pandas as pd

df = pd.DataFrame({"shop": ["A"] + ["B"] * 9, "amount": [100] + [20] * 9})
per_shop = df.groupby("shop")["amount"].mean()
print(per_shop)
print("Average of the averages:", per_shop.mean())
print("Real average bill:", df["amount"].mean())
```

> [!mistake]
> - Rows without a group name disappear. `groupby` leaves them out silently, and your total is too small. Use `groupby("area", dropna=False)`.
> - "Tea" and "tea" become two groups. Clean the names first (Lab 27.3B).
> - Counting rows when you want bills. One bill with three items has three rows. Use `nunique` on the bill number.

> [!ivlothaan]
> `groupby("what")["number"].sum()` means "for each what, add up the number". Always compare the sum of the groups with the total before.

> [!try]
> Take the first example of this lab and sort the result, biggest first, with `.sort_values(ascending=False)`.

**Mini-Lab:** Group your canvas `DataFrame` by `style` and compute total views, average views, and canvas count per style in a single `.agg()` call. *Stretch goal:* add a `pct_of_style` column using `.transform()` as shown above, and confirm it sums to 1.0 within each style group.

**→ Challenge: GroupBy Report**

```demo
<div class="nb13">
  <div class="nb13-chart" id="nb13chart"></div>
  <table class="nb13-table" id="nb13table"></table>
</div>
<style>
.nb13{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:520px}
.nb13-chart{display:flex;align-items:flex-end;gap:24px;height:110px;margin-bottom:16px;padding-left:6px}
.nb13-bargroup{display:flex;flex-direction:column;align-items:center;gap:4px}
.nb13-bar{width:28px;background:linear-gradient(180deg,#4fa3e0,#2c5f8a);border-radius:3px 3px 0 0}
.nb13-label{font-size:11px;color:#9aa7c7}
.nb13-table{border-collapse:collapse;width:100%;font-size:12px}
.nb13-table th,.nb13-table td{border:1px solid #2e3a55;padding:5px 8px;text-align:left;color:#c9d4ea}
.nb13-table th{background:#182036;color:#8fd3ff}
</style>
<script>
(function(){
  const rows=[
    {style:'box', views:120}, {style:'star', views:340}, {style:'box', views:85},
    {style:'star', views:210}, {style:'box', views:60}, {style:'star', views:400},
  ];
  const groups={};
  rows.forEach(r=>{
    groups[r.style] = groups[r.style] || {total:0,count:0};
    groups[r.style].total += r.views; groups[r.style].count += 1;
  });
  const chart=document.getElementById('nb13chart');
  const maxTotal = Math.max(...Object.values(groups).map(g=>g.total));
  chart.innerHTML = Object.entries(groups).map(([style,g])=>`
    <div class="nb13-bargroup">
      <div class="nb13-bar" style="height:${g.total/maxTotal*90}px"></div>
      <div class="nb13-label">${style}</div>
    </div>
  `).join('');
  const table=document.getElementById('nb13table');
  let html='<tr><th>style</th><th>total_views</th><th>avg_views</th><th>canvas_count</th></tr>';
  Object.entries(groups).forEach(([style,g])=>{
    html+=`<tr><td>${style}</td><td>${g.total}</td><td>${(g.total/g.count).toFixed(1)}</td><td>${g.count}</td></tr>`;
  });
  table.innerHTML=html;
})();
</script>
```

### Lab 28.2 — Merge, Join & Concat

[Visual SQL joins](./backend/visual-sql.html#join) · [Running totals by group](./backend/visual-sql.html#window)

**Explain the Result** · [Check your totals before and after a join](#lab/python-reasoning/16/16.1)

The bills know only the customer's name. The area is in another table. `merge` looks up each name in the second table and adds what it finds:

```python
import pandas as pd

bills = pd.DataFrame({"customer": ["Ravi", "Mani", "Ravi", "Sara"], "amount": [30, 15, 60, 50]})
people = pd.DataFrame({"customer": ["Ravi", "Mani"], "area": ["Adyar", "Velachery"]})

print(bills.merge(people, on="customer", how="inner"))   # Sara's bill is gone
print(bills.merge(people, on="customer", how="left"))    # Sara stays, area is empty
```

Sara is not in the people list. The **inner** join throws the bill away, and ₹50 is missing in your report without any warning. The **left** join keeps every bill. For reports, start with `how="left"`.

An equality join in SQL does not match NULL to NULL. Pandas merge can match missing keys together. Remove missing lookup keys when unknown customers must stay unmatched. Concatenating aligned columns keeps duplicates, unlike SQL UNION.

```python
import pandas as pd

canvases = pd.DataFrame({"id": [1, 2, 3], "title": ["A", "B", "C"], "author_id": [1, 2, 1]})
authors = pd.DataFrame({"id": [1, 2], "name": ["Ana", "Ben"]})

# Like SQL: SELECT * FROM canvases JOIN authors ON canvases.author_id = authors.id
merged = canvases.merge(authors, left_on="author_id", right_on="id", suffixes=("", "_author"))
print(merged)

print(pd.merge(canvases, authors, how="left", left_on="author_id", right_on="id"))   # LEFT JOIN
print(pd.merge(canvases, authors, how="inner", left_on="author_id", right_on="id"))  # INNER JOIN

# Stacking aligned columns keeps duplicates like SQL UNION ALL
jan = pd.DataFrame({"title": ["A"], "views": [10]})
feb = pd.DataFrame({"title": ["B"], "views": [20]})
print(pd.concat([jan, feb], ignore_index=True))
assert len(pd.concat([jan, jan])) == 2
orders = pd.DataFrame({"customer": ["A", None, "Z"], "amount": [100, 40, 60]})
customers = pd.DataFrame({"customer": ["A", None], "region": ["South", "West"]})
print("Null matches in pandas", len(orders.merge(customers, on="customer")))
known = customers.dropna(subset=["customer"])
report = orders.merge(known, on="customer", how="left", validate="many_to_one", indicator=True)
assert len(report) == len(orders) and report.amount.sum() == orders.amount.sum() == 200
assert report["_merge"].eq("left_only").sum() == 2
print(report.groupby("region", dropna=False)["amount"].sum())
try:
    orders.merge(pd.concat([known, known]), on="customer", validate="many_to_one")
except pd.errors.MergeError:
    print("Duplicate customer rejected")
else:
    raise AssertionError("Ambiguous lookup accepted")
```

Quick reference for which rows survive each join type: **inner** keeps only rows with a match on both sides; **left** keeps every row from the left table, filling unmatched right-side columns with `NaN`; **right** is the mirror of left; **outer** keeps every row from both sides. When merging, `indicator=True` adds a `_merge` column (`"left_only"`, `"right_only"`, `"both"`) that's invaluable for spotting exactly which rows failed to match — and `validate="one_to_many"` (or `"one_to_one"`, `"many_to_one"`) makes pandas raise an error instead of silently duplicating rows if your join key assumptions turn out to be wrong.

**Mini-Lab:** Merge a `canvases` DataFrame with an `authors` DataFrame to add an author name column, using a left join so canvases with no matching author still appear. *Stretch goal:* add `indicator=True` and count how many rows are `"left_only"` — those are canvases with an `author_id` that doesn't exist in the `authors` table, a common real-world data-quality issue.

**→ Challenge: Merge Lab**

```demo
<div class="nb14">
  <div class="nb14-pretables">
    <table class="nb14-table" id="nb14left"></table>
    <table class="nb14-table" id="nb14right"></table>
  </div>
  <div class="nb14-toolbar">
    <button data-how="inner">how="inner"</button>
    <button data-how="left">how="left"</button>
  </div>
  <table class="nb14-table nb14-result" id="nb14result"></table>
</div>
<style>
.nb14{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:580px}
.nb14-pretables{display:flex;gap:20px;margin-bottom:14px;flex-wrap:wrap}
.nb14-toolbar{display:flex;gap:8px;margin-bottom:14px}
.nb14-toolbar button{background:#1b2333;border:1px solid #34405c;color:#8fd3ff;padding:6px 10px;border-radius:6px;font-size:12px;cursor:pointer;font-family:inherit}
.nb14-toolbar button:hover{background:#26314a;border-color:#4fa3e0}
.nb14-table{border-collapse:collapse;font-size:12px}
.nb14-table th,.nb14-table td{border:1px solid #2e3a55;padding:5px 8px;text-align:left;color:#c9d4ea}
.nb14-table th{background:#182036;color:#8fd3ff}
.nb14-result td.missing{color:#e0724f;font-style:italic}
</style>
<script>
(function(){
  const canvases=[
    {id:1, title:'A', author_id:1},
    {id:2, title:'B', author_id:2},
    {id:3, title:'C', author_id:1},
    {id:4, title:'D', author_id:9},
  ];
  const authors=[{id:1,name:'Ana'},{id:2,name:'Ben'}];
  document.getElementById('nb14left').innerHTML = '<tr><th>id</th><th>title</th><th>author_id</th></tr>' +
    canvases.map(c=>`<tr><td>${c.id}</td><td>${c.title}</td><td>${c.author_id}</td></tr>`).join('');
  document.getElementById('nb14right').innerHTML = '<tr><th>id</th><th>name</th></tr>' +
    authors.map(a=>`<tr><td>${a.id}</td><td>${a.name}</td></tr>`).join('');
  const result=document.getElementById('nb14result');
  function merge(how){
    let rows=[];
    canvases.forEach(c=>{
      const a = authors.find(a=>a.id===c.author_id);
      if(a) rows.push({...c, name:a.name});
      else if(how==='left') rows.push({...c, name:null});
    });
    let html='<tr><th>id</th><th>title</th><th>author_id</th><th>name</th></tr>';
    rows.forEach(r=>{ html+=`<tr><td>${r.id}</td><td>${r.title}</td><td>${r.author_id}</td><td class="${r.name===null?'missing':''}">${r.name===null?'NaN':r.name}</td></tr>`; });
    result.innerHTML=html;
  }
  document.querySelectorAll('.nb14-toolbar button').forEach(btn=>{
    btn.addEventListener('click', ()=>merge(btn.dataset.how));
  });
  merge('inner');
})();
</script>
```

### Lab 28.2B — The Total That Doubled

This is one of the most common mistakes in real reports, and it gives no error. Look at the people list: Ravi is there twice, because Ravi moved house.

```python
import pandas as pd

bills = pd.DataFrame({"bill": ["B1", "B2", "B3"], "customer": ["Ravi", "Mani", "Ravi"], "amount": [30, 15, 60]})
people = pd.DataFrame({"customer": ["Ravi", "Ravi", "Mani"], "area": ["Adyar", "Guindy", "Velachery"]})

joined = bills.merge(people, on="customer", how="left")
print(joined)
print("Before:", len(bills), "rows, ₹", bills["amount"].sum())
print("After: ", len(joined), "rows, ₹", joined["amount"].sum())
```

Each of Ravi's bills found **two** matching rows, so each bill is now in the table twice. The total went from ₹105 to ₹195.

**The three checks after every join:**

```python
import pandas as pd

bills = pd.DataFrame({"bill": ["B1", "B2", "B3"], "customer": ["Ravi", "Mani", "Sara"], "amount": [30, 15, 60]})
people = pd.DataFrame({"customer": ["Ravi", "Ravi", "Mani"], "area": ["Adyar", "Guindy", "Velachery"]})

newest = people.drop_duplicates("customer", keep="last")          # one row per customer
joined = bills.merge(newest, on="customer", how="left",
                     validate="many_to_one", indicator=True)      # stops if a customer is there twice

assert len(joined) == len(bills)                                  # 1. the same number of rows
assert joined["amount"].sum() == bills["amount"].sum()            # 2. the same total
missing = joined[joined["_merge"] == "left_only"]                 # 3. who was not found?
print("No area for:", missing["customer"].tolist())
print(joined[["bill", "customer", "area"]])
```

| `validate=` | It checks |
|---|---|
| `"many_to_one"` | the second table has each key only once (the usual lookup) |
| `"one_to_one"` | both tables have each key only once |
| `"one_to_many"` | the first table has each key only once |

> [!deeper] Which of the two rows is right?
> `keep="last"` is a decision, not a cleaning trick. Here we say "the last address is the newest". That is only true if the list is sorted by time. If there is a date column, sort by it first. If nothing tells you which row is right, ask.

> [!mistake]
> Calling `drop_duplicates()` on the joined table to "repair" the total. It can also remove real bills that happen to look the same. Repair the lookup table **before** the join.

> [!ivlothaan]
> Same rows, same total, and who was not found. Three checks after every join.

> [!try]
> Remove `drop_duplicates` from the second example and join with `people` directly. Read the error message that `validate` gives you.

**→ Challenge: Join Check**

### Lab 28.3 — Time Series & Pivot Tables

Pandas has first-class datetime support — essential for any "activity over time" analysis:

```python
import pandas as pd

df = pd.DataFrame({
    "title":  ["Hello", "World", "Python", "River", "Sun"],
    "author": ["Ana", "Ben", "Ana", "Ben", "Ana"],
    "style":  ["box", "star", "box", "dots", "star"],
    "views":  [120, 340, 85, 95, 60],
})
df["created_at"] = pd.to_datetime(["2026-01-05", "2026-01-05", "2026-01-12", "2026-02-01", "2026-02-28"])

timeline = df.set_index("created_at")            # resample needs a date index
print(timeline.resample("W")["views"].sum())     # weekly totals
print(timeline.resample("MS")["views"].mean())   # monthly average (MS = month start)
print(df["created_at"].dt.day_name())            # e.g. "Monday"
print(df["created_at"].dt.month)                 # 1–12
print(df["created_at"].dt.is_month_end)          # boolean — handy for period-close reports
```

> ⚠️ **Common pitfall:** `resample()` requires a `DatetimeIndex` — it won't work on a plain datetime *column*. That's why `set_index("created_at")` comes first; forgetting it is the most common reason `resample` throws `TypeError: Only valid with DatetimeIndex`.

Pivot tables reshape long data into a summary grid, the pandas equivalent of a spreadsheet pivot:

```python
import pandas as pd

df = pd.DataFrame({
    "title":  ["Hello", "World", "Python", "River", "Sun"],
    "author": ["Ana", "Ben", "Ana", "Ben", "Ana"],
    "style":  ["box", "star", "box", "dots", "star"],
    "views":  [120, 340, 85, 95, 60],
})
df["created_at"] = pd.to_datetime(["2026-01-05", "2026-01-05", "2026-01-12", "2026-02-01", "2026-02-28"])
pivot = df.pivot_table(
    values="views",
    index="style",
    columns=df["created_at"].dt.month,
    aggfunc="sum",
    fill_value=0,
)
print(pivot)
```

Prefer vectorized operations over `.apply()` when possible — `.apply()` runs a Python loop under the hood and loses NumPy's speed advantage:

```python
import pandas as pd

df = pd.DataFrame({
    "title":  ["Hello", "World", "Python", "River", "Sun"],
    "author": ["Ana", "Ben", "Ana", "Ben", "Ana"],
    "style":  ["box", "star", "box", "dots", "star"],
    "views":  [120, 340, 85, 95, 60],
})
# Slower — row-by-row Python function
df["is_popular"] = df["views"].apply(lambda v: v > 100)

# Faster — vectorized comparison
df["is_popular"] = df["views"] > 100
print(df[["title", "views", "is_popular"]])
```

`.apply()` isn't forbidden — it's the right tool when the logic genuinely can't be expressed as vectorized operations (e.g. calling an external API per row, or complex conditional string parsing). The rule of thumb: reach for it last, after checking whether a boolean mask, `.map()`, or `np.where()` can do the same job.

| Part of a date | Write | Example |
|---|---|---|
| year, month, day | `.dt.year`, `.dt.month`, `.dt.day` | 2026, 1, 5 |
| name of the day | `.dt.day_name()` | Monday |
| the month as one label | `.dt.to_period("M")` | 2026-01 |
| your own text form | `.dt.strftime("%d %b")` | 05 Jan |
| days between two dates | `(df["paid"] - df["ordered"]).dt.days` | 3 |

> [!mistake]
> - Grouping by `.dt.month` when the file has two years. January 2025 and January 2026 fall into the same group. Use `.dt.to_period("M")`.
> - Sorting dates that are still text. `"10/01/2026"` comes before `"9/01/2026"`, because texts are compared letter by letter.

> [!ivlothaan]
> First turn the text into real dates. Then `resample` adds up per week or month, and `pivot_table` puts one thing in the rows and another in the columns.

**Mini-Lab:** Convert a `created_at` column to datetime, resample to get daily total views, and build a pivot table of total views by `style` per month.

**→ Challenge: Time & Pivot**

```demo
<div class="nb15">
  <div class="nb15-label">df.resample("D")["views"].sum() — daily totals for one week</div>
  <div class="nb15-heat" id="nb15heat"></div>
  <div class="nb15-label" style="margin-top:16px">pivot_table(values="views", index="style", columns=month, aggfunc="sum")</div>
  <table class="nb15-table" id="nb15pivot"></table>
</div>
<style>
.nb15{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:580px}
.nb15-label{font-size:11px;color:#9aa7c7;margin-bottom:8px}
.nb15-heat{display:flex;gap:6px}
.nb15-day{width:44px;height:44px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:10px;color:#0f1420;font-weight:600}
.nb15-table{border-collapse:collapse;width:100%;font-size:12px;margin-top:8px}
.nb15-table th,.nb15-table td{border:1px solid #2e3a55;padding:5px 8px;text-align:left;color:#c9d4ea}
.nb15-table th{background:#182036;color:#8fd3ff}
</style>
<script>
(function(){
  const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const vals=[42,88,15,120,65,200,150];
  const max=Math.max(...vals);
  const heat=document.getElementById('nb15heat');
  heat.innerHTML = days.map((d,i)=>{
    const t = vals[i]/max;
    const color = `rgba(61,220,151,${0.25+t*0.75})`;
    return `<div class="nb15-day" style="background:${color}">${d}<br>${vals[i]}</div>`;
  }).join('');
  const pivotData = {
    box:  {Jan: 140, Feb: 95,  Mar: 210},
    star: {Jan: 300, Feb: 410, Mar: 180},
  };
  const months=['Jan','Feb','Mar'];
  let html='<tr><th>style</th>'+months.map(m=>`<th>${m}</th>`).join('')+'</tr>';
  Object.entries(pivotData).forEach(([style,row])=>{
    html+=`<tr><td>${style}</td>`+months.map(m=>`<td>${row[m]}</td>`).join('')+'</tr>';
  });
  document.getElementById('nb15pivot').innerHTML = html;
})();
</script>
```

### Animlab: Canvas Gallery — Full Analytics Dashboard

Combine everything from Chapters 27–28: load raw activity data, clean it, merge in author names, group by style and month, and produce a pivot table summarizing total views per style per month — the kind of report that would back a real analytics dashboard for the Canvas Gallery.

```python
import pandas as pd

# sample export: one row per canvas view count
open("canvas_activity.csv", "w").write(
    "title,style,views,author_id,created_at\n"
    "Hello,box,120,1,2026-01-05\nWorld,star,340,2,2026-01-20\n"
    "Python,box,85,1,2026-02-03\nRiver,dots,95,2,2026-02-14\n")
authors = pd.DataFrame({"author_id": [1, 2], "name": ["Ana", "Ben"]})

df = pd.read_csv("canvas_activity.csv")
df["created_at"] = pd.to_datetime(df["created_at"])
df = df.merge(authors, on="author_id", how="left")
report = df.pivot_table(
    values="views", index="style",
    columns=df["created_at"].dt.to_period("M"),
    aggfunc="sum", fill_value=0,
)
print(report)
```

**→ Challenge: Full Analytics Dashboard**

```demo
<div class="nb16">
  <div class="nb16-grid">
    <div class="nb16-card"><h4>Total Views</h4><div class="nb16-big" id="nb16total"></div></div>
    <div class="nb16-card"><h4>Views by Style</h4><div class="nb16-bars" id="nb16bars"></div></div>
    <div class="nb16-card nb16-wide"><h4>Style × Month Pivot (sum of views)</h4><table class="nb16-table" id="nb16pivot"></table></div>
  </div>
</div>
<style>
.nb16{font-family:ui-monospace,Menlo,Consolas,monospace;background:#0f1420;border:1px solid #2a3145;border-radius:10px;padding:16px;color:#e6e9f0;max-width:600px}
.nb16-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.nb16-card{background:#182036;border:1px solid #2e3a55;border-radius:8px;padding:12px}
.nb16-card h4{margin:0 0 8px 0;color:#8fd3ff;font-size:11px}
.nb16-big{font-size:28px;color:#3ddc97;font-weight:700}
.nb16-bars{padding-bottom:18px;display:flex;align-items:flex-end;gap:12px;height:78px}
.nb16-bar{width:24px;background:linear-gradient(180deg,#4fa3e0,#2c5f8a);border-radius:3px 3px 0 0;position:relative}
.nb16-bar span{position:absolute;bottom:-16px;left:0;right:0;text-align:center;font-size:10px;color:#9aa7c7}
.nb16-wide{grid-column:1/3}
.nb16-table{border-collapse:collapse;width:100%;font-size:11px;margin-top:6px}
.nb16-table th,.nb16-table td{border:1px solid #2e3a55;padding:4px 6px;text-align:left;color:#c9d4ea}
.nb16-table th{background:#101625;color:#8fd3ff}
</style>
<script>
(function(){
  const pivotData = { box:{Jan:140,Feb:95,Mar:210}, star:{Jan:300,Feb:410,Mar:180} };
  const months=['Jan','Feb','Mar'];
  let total=0;
  const styleTotals={};
  Object.entries(pivotData).forEach(([style,row])=>{
    styleTotals[style]=0;
    months.forEach(m=>{ total+=row[m]; styleTotals[style]+=row[m]; });
  });
  document.getElementById('nb16total').textContent = total.toLocaleString();
  const maxStyle=Math.max(...Object.values(styleTotals));
  document.getElementById('nb16bars').innerHTML = Object.entries(styleTotals).map(([s,v])=>`
    <div class="nb16-bar" style="height:${v/maxStyle*54}px"><span>${s}</span></div>
  `).join('');
  let html='<tr><th>style</th>'+months.map(m=>`<th>${m}</th>`).join('')+'</tr>';
  Object.entries(pivotData).forEach(([style,row])=>{
    html+=`<tr><td>${style}</td>`+months.map(m=>`<td>${row[m]}</td>`).join('')+'</tr>';
  });
  document.getElementById('nb16pivot').innerHTML = html;
})();
</script>
```

---

### Lab 28.3B — The same clock time twice

Two events appear to arrive at 01:30. Look at the UTC offsets before treating them as duplicates. Our rule requires an offset on every input. Reject naive local timestamps at ingestion unless the source declares a time zone and an ambiguity policy.

```python
import pandas as pd
events = pd.DataFrame({
    "id": [1, 2, 3, 4], "units": [1, 2, 3, 4],
    "time": ["2025-11-02T01:30:00-04:00", "2025-11-02T01:30:00-05:00",
             "2025-11-02T01:30:00-05:00", "2025-11-04T02:00:00-05:00"]
})
events["time"] = pd.to_datetime(events["time"], utc=True)
units = events.sort_values(["time", "id"]).set_index("time")["units"]
daily = units.resample("D").sum(min_count=1)
print(daily, units.rolling(2).sum(), units.rolling("24h").sum())
assert daily.sum() == units.sum() == 10 and daily.isna().sum() == 1
assert units.rolling(2).sum().iloc[-1] == 7
assert units.rolling("24h").sum().iloc[-1] == 4
```

IDs break ties. Two records can span more than a day. The last 24 hours exclude the lower boundary by default. An empty UTC day stays unknown. Flag the first and last day if the export does not cover a full day.

### Lab 28.3C — Are We Growing?

"February was ₹1,100. Is that good?" A number alone says nothing. It needs something to compare with: last month, last year, or the target.

**Growth in percent** = (new − old) ÷ old × 100.

```python
import pandas as pd

sales = pd.Series([1000, 1100, 990], index=["Jan", "Feb", "Mar"])
report = pd.DataFrame({
    "sales": sales,
    "change": sales.diff(),                            # new minus old
    "growth_%": (sales.pct_change() * 100).round(1),   # the same change in percent
})
print(report)
```

January is empty. There is no month before it, so there is no growth to calculate. Do not write 0 there, because 0 would mean "nothing changed".

**Up 10% and then down 10% is not back to the start.** Sales went from 1,000 to 1,100 and then to 990. The second 10% is taken from a bigger number.

**Is the month finished?** This is the check that beginners forget:

```python
import pandas as pd

days = pd.date_range("2026-01-01", "2026-03-10")       # the export stops on 10 March
df = pd.DataFrame({"day": days, "amount": 100})
month = df["day"].dt.to_period("M")
report = df.groupby(month)["amount"].agg(["sum", "count"])
report["per_day"] = report["sum"] / report["count"]
print(report)
```

March looks like a disaster: ₹1,000 after ₹2,800. But March has only 10 days in the file. Per day, nothing changed. February is also shorter than January, so even two full months are not perfectly equal. Compare the sales **per day**, or leave out the unfinished month and say so.

> [!deeper] Percent or percentage points?
> The share of customers who come back rises from 20% to 25%. That is 5 percentage points more. It is also 25 percent more, because 5 is a quarter of 20. Both are correct, and they sound very different. Write which one you mean.

> [!mistake]
> - A big percentage on a tiny number. From 1 sale to 3 sales is "+200%". Always show the real numbers next to the percentage.
> - A missing month. If a month has no sales, `groupby` leaves it out, and `pct_change` compares with the wrong month. `resample("MS").sum()` keeps the empty month as 0.

> [!ivlothaan]
> Compare with something, compare equal lengths of time, and show the real numbers next to the percent.

> [!try]
> Change the end of the export to 31 March. What happens to `sum`, and what happens to `per_day`?

**→ Challenge: Month on Month**

### Lab 28.4 — Window calculations and data quality

A grouped rolling calculation must be ordered by time within each group. Validate dates and quantities before calculating totals.

```python
import pandas as pd
sales = pd.DataFrame({
    "shop": ["A", "A", "B", "A"],
    "date": ["2026-01-02", "2026-01-01", "2026-01-01", "2026-01-03"],
    "amount": [20, 10, 50, 30]
})
sales["date"] = pd.to_datetime(sales["date"], errors="raise")
sales = sales.sort_values(["shop", "date"]).reset_index(drop=True)
sales["rolling_total"] = sales.groupby("shop")["amount"].transform(
    lambda s: s.rolling(2, min_periods=1).sum()
)
print(sales["rolling_total"].tolist())  # [10.0, 30.0, 50.0, 50.0]
```

This is a two-record window, not a two-calendar-day window. Duplicate dates need a tie-breaker or aggregation before time-based analysis.

**Mini-Lab:** Add a second shop with three records and verify that no rolling total includes another shop.

### Lab 28.5 — Reproducible Excel reporting (local Python)

This exercise uses local Python with pandas, openpyxl and matplotlib installed. Browser execution may not support Excel export or opening generated files.

```python local
import pandas as pd
import matplotlib.pyplot as plt

orders = pd.DataFrame({
    "shop": ["A", "B", "A", "B"],
    "amount": ["100", "bad", "250", "150"]
})
orders["amount"] = pd.to_numeric(orders["amount"], errors="coerce")
rejected = orders[orders["amount"].isna()].copy()
clean = orders.dropna(subset=["amount"]).copy()
summary = clean.groupby("shop", as_index=False)["amount"].sum()
assert len(clean) + len(rejected) == len(orders)
assert summary["amount"].sum() == clean["amount"].sum()

with pd.ExcelWriter("sales_report.xlsx", engine="openpyxl") as writer:
    clean.to_excel(writer, sheet_name="Clean", index=False)
    rejected.to_excel(writer, sheet_name="Rejected", index=False)
    summary.to_excel(writer, sheet_name="Summary", index=False)

ax = summary.plot.bar(x="shop", y="amount", legend=False)
ax.set_ylabel("Sales amount")
ax.figure.tight_layout()
ax.figure.savefig("sales_chart.png")
plt.close(ax.figure)
```

Expected summary: A = 350, B = 150; one rejected row. Run in a dedicated output directory. Preserve the original data and never silently replace invalid amounts with zero.

### Lab 28.5B — When the file will not fit

Read only the columns required for the question. A final one-row chunk should never get the same weight as a full chunk. Predict the difference before changing chunksize.

```python
import pandas as pd
import sqlite3
from contextlib import closing
from io import StringIO

csv_data = "id,amount,note\n001,4,a\n002,6,b\n003,,c\n004,0,d\n005,90,e\n"
total = count = 0
with closing(sqlite3.connect(":memory:")) as db:
    for part in pd.read_csv(StringIO(csv_data), usecols=["id","amount"],
                            dtype={"id":"string", "amount":"Int64"}, chunksize=2):
        total += int(part.amount.sum())
        count += int(part.amount.count())
        part.to_sql("sales", db, if_exists="append", index=False)
    check = db.execute("SELECT SUM(amount), COUNT(amount) FROM sales").fetchone()
reference = pd.read_csv(StringIO(csv_data)).amount.mean()
assert check == (total, count) == (100, 4)
assert total / count == reference
print("Mean over known amounts", reference)
```

**Local measurement.** Generate a file larger than your chosen working-memory limit. Use an on-disk SQLite database, keeping ingestion separate from query timing. Compare the query above with projected Parquet columns. Record elapsed seconds, peak process memory and the known count. Separate native buffers from allocations visible to tracemalloc. Do not concatenate all chunks back together.

```python local
# Requires pandas, pyarrow and an existing sales.parquet export.
from time import perf_counter
import pandas as pd
start = perf_counter()
amount = pd.read_parquet("sales.parquet", columns=["amount"])["amount"]
print(amount.sum(), amount.count(), perf_counter() - start)
```

### Lab 28.5C — Say What You Found

Your code is right, and still the partner asks: "So what should I do?" The last step of an analysis is language. A useful answer has three parts:

| Part | Question | Example |
|---|---|---|
| **What** | What do the numbers say? | "Tea brings ₹45 of every ₹100 we earn." |
| **So what** | Why does it matter? | "If the milk is late, we lose almost half of the day's money." |
| **Now what** | What should we do next? | "Let us find a second milk supplier this week." |

**The same result, told in two ways:**

| Weak | Strong |
|---|---|
| "I did a groupby on item and merged the menu table." | "Tea earns the most: ₹4,500 of ₹10,000 in January." |
| "Coffee is performing badly." | "Coffee fell from ₹900 to ₹600. It was out of stock on 8 days." |
| "Sales went up because of the new sign." | "Sales rose in the week after the new sign. There was also a festival, so we cannot say yet which one helped." |

The last line is important. Two things that happen together are not always cause and effect. Say what you know, and say what you do not know.

```python
import pandas as pd

df = pd.DataFrame({"item": ["Tea", "Vada", "Coffee", "Bun"], "amount": [4500, 2600, 1900, 1000]})
total = df["amount"].sum()
top = df.sort_values("amount", ascending=False).iloc[0]
share = top["amount"] / total * 100

print(f"{top['item']} earns the most: ₹{top['amount']:,} of ₹{total:,} ({share:.0f}%).")
```

**Before you send it, read it as the partner:**

- Is the answer in the **first** sentence?
- Does every number have a unit and a time ("₹4,500 in January")?
- Did you say which rows you left out?
- Could the partner decide something with it?

> [!mistake]
> Showing all twelve tables that you made. The partner asked one question. Give one answer, one chart, and keep the rest for later questions.

> [!ivlothaan]
> What the numbers say, why it matters, what to do next. The answer comes first and the method last.

> [!try]
> Take the result of Lab 28.3C. Write the three sentences for the partner about March. Remember that March is not finished.

### Lab 28.6 — Independent analytics capstone

Build a report from two CSV files: orders (order_id, customer_id, date, amount) and customers (customer_id, region). Use synthetic data only.

1. Validate unique order IDs, customer IDs, dates and numeric amounts; record rejected rows.
2. Left-join valid orders to customers with validate="many_to_one"; explicitly flag unmatched customers.
3. Calculate monthly revenue and revenue by region, retaining an explicit Unknown group.
4. Reconcile totals against the cleaned orders and export a summary, rejection log and labelled chart.
5. Test duplicate customer keys, missing regions, invalid amounts and empty input.

**Assessment (20 points):** cleaning and rejection log (5), correct join and reconciliation (5), accurate aggregation (4), readable report (3), reproducible execution and edge-case tests (3). Use any correct implementation. Excel and chart export are local activities.

#### Go deeper: Practice ladder

Four problems, medium to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Bus Route Totals**

**→ Challenge: Price Lookup Join**

**→ Challenge: Monthly High Days**

**→ Challenge: Prior Delivery**

### Key Takeaways — Chapters 25–28

- **Think in shapes and axes, not loops.** Every NumPy/pandas performance win in this unit came from replacing an explicit `for` loop with an operation that already knows how to walk the whole array.
- A reduction can remove an axis. With keepdims=True it keeps a length-one dimension. A cumulative sum keeps the shape.
- **Views vs. copies is a real bug source, not a technicality.** When a slice or a filtered DataFrame behaves unexpectedly, ask whether you're silently sharing memory with the original.
- **`groupby` + `merge` + `pivot_table` cover most of what SQL does** for tabular analysis — if you know how to phrase a question in SQL, you already know how to phrase it in pandas.
- **Missing data should be handled deliberately**, via explicit `dropna`/`fillna` calls you can point to — not left for downstream code to trip over.

These four chapters are the foundation for the data-analysis and visualization work in the chapters ahead — everything from here on assumes you're comfortable reaching for a vectorized operation before a loop.

### Independent assessment — Delivery Quality Report

Clean invalid rows, combine volumes before calculating rates, and filter at the hub level. Work from the brief without hints. Pass every case, including edge cases, to earn assessment credit. This project is optional for course progression.

**→ Challenge: Delivery Quality Report**

---

### Capstone — School Results Analyzer

Turn a CSV export into a class report and a correction list that the school office can use.

| Rule | What to implement |
|---|---|
| Input | Read class, name and mark from quoted CSV records. Count the header as record one. |
| Validation | Check width, class, name, integer conversion and the inclusive range 0–100 in that order. |
| Analysis | Use pandas to report count, mean to two decimals and passes at 40 or above by class. |
| Output | Sort by class and retain rejected record numbers with their first reason in file order. |

**→ Challenge: School Results Analyzer**

---

## Chapter 29 — Charts: Show What the Data Says

Concepts in this chapter: matplotlib figures and axes, line, bar, histogram, scatter, subplots, pandas plotting, seaborn, honest charts

> [!story]
> Kavi's tea stall now has three months of sales in a DataFrame. Kavi does not want a table of 90 numbers. Kavi wants one picture that answers "which days are busy, and is business growing?" This chapter turns numbers into that picture.

A chart is an answer to a question. Pick the question first, then the chart. In this chapter every Run button draws the chart right under the code.

```bash
pip install matplotlib seaborn
```

### Lab 29.1 — Your First Chart: Figure and Axes

matplotlib has two layers. The **figure** is the whole picture. An **axes** is one chart inside it, with its own x-axis, y-axis and title. `plt.subplots()` gives you both.

```python
import matplotlib.pyplot as plt

days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
cups = [120, 135, 128, 150, 170, 260, 240]

fig, ax = plt.subplots(figsize=(6, 3))
ax.plot(days, cups, marker="o")
ax.set_title("Tea cups sold this week")
ax.set_xlabel("Day")
ax.set_ylabel("Cups")
plt.show()
```

| Part | What it is | How you change it |
|---|---|---|
| Figure | the whole image | `figsize=(width, height)` in inches |
| Axes | one chart | `ax.plot`, `ax.bar`, `ax.set_title` |
| Line or bars | the data you drew | `color=`, `marker=`, `linestyle=` |
| Labels | title and axis names | `ax.set_title`, `ax.set_xlabel`, `ax.set_ylabel` |
| Legend | which line is which | `label=` on each line, then `ax.legend()` |

**Two lines and a legend.** Give each line a `label`, then call `ax.legend()`.

```python
import matplotlib.pyplot as plt

days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
tea = [120, 135, 128, 150, 170, 260, 240]
coffee = [60, 58, 70, 66, 80, 140, 150]

fig, ax = plt.subplots(figsize=(6, 3))
ax.plot(days, tea, label="Tea")
ax.plot(days, coffee, label="Coffee", linestyle="--")
ax.set_title("Drinks sold")
ax.set_ylabel("Cups")
ax.legend()
plt.show()
print(len(ax.lines), "lines drawn")
```

You will also see a shorter style, `plt.plot(...)`, `plt.title(...)`. It draws on the "current" axes. It is fine for one quick chart. Use `fig, ax` as soon as there is more than one chart, because then you always know which chart you are changing.

> [!mistake]
> - Forgetting labels. A chart without a title and axis names makes the reader guess.
> - `ax.title("...")` fails. The method is `ax.set_title("...")`. (With `plt` it is `plt.title`.)
> - Drawing two charts with `plt.plot` in one script puts both on the same axes unless you start a new figure.

> [!ivlothaan]
> `fig, ax = plt.subplots()`, draw on `ax`, give it a title and labels, `plt.show()`. That's a chart.

> [!try]
> Add a third line for "Juice" and change the title to "Drinks sold, week 1".

**→ Challenge: Sales Line Chart**

---

### Lab 29.2 — Pick the Right Chart

| Question | Chart | matplotlib |
|---|---|---|
| How does it change over time? | line | `ax.plot(x, y)` |
| Which group is bigger? | bar | `ax.bar(names, values)` or `ax.barh` |
| How are the values spread out? | histogram | `ax.hist(values, bins=10)` |
| Do two numbers move together? | scatter | `ax.scatter(x, y)` |
| What is the middle and the spread per group? | box plot | `ax.boxplot([...])` |
| Parts of one whole (2 to 4 parts) | pie, use rarely | `ax.pie(values, labels=names)` |

**Bar chart, sorted.** Sorting the bars makes the ranking readable at a glance.

```python
import matplotlib.pyplot as plt

sales = {"Tea": 1240, "Vada": 860, "Coffee": 640, "Bun": 410, "Juice": 220}
items = sorted(sales, key=sales.get, reverse=True)
values = [sales[i] for i in items]

fig, ax = plt.subplots(figsize=(6, 3))
bars = ax.bar(items, values, color="#2a9d8f")
ax.bar_label(bars)
ax.set_title("Sales by item (December)")
ax.set_ylabel("Rupees")
plt.show()
```

**Histogram.** Puts values into ranges ("bins") and counts each range. It shows whether most bills are small, big or spread out.

```python
import matplotlib.pyplot as plt

bills = [40, 55, 60, 62, 75, 80, 80, 95, 110, 120, 130, 150, 220, 340]
fig, ax = plt.subplots(figsize=(6, 3))
counts, edges, _ = ax.hist(bills, bins=[0, 50, 100, 150, 200, 400], edgecolor="white")
ax.set_title("How big are the bills?")
ax.set_xlabel("Bill (rupees)")
ax.set_ylabel("Number of bills")
plt.show()
print(list(counts.astype(int)))
```

**Scatter.** Each dot is one day. If the dots go down from left to right, hotter days sell less tea.

```python
import matplotlib.pyplot as plt

temp = [24, 26, 27, 29, 30, 32, 33, 35, 36, 38]
cups = [260, 240, 235, 210, 205, 180, 170, 150, 140, 120]
fig, ax = plt.subplots(figsize=(5, 3))
ax.scatter(temp, cups)
ax.set_title("Hotter days, less tea")
ax.set_xlabel("Temperature (°C)")
ax.set_ylabel("Cups")
plt.show()
```

| Real work | Chart |
|---|---|
| Website visitors per day | line |
| Revenue by region | sorted bar |
| Delivery times | histogram |
| Ad spend vs sales | scatter |
| Salary by job level | box plot |

> [!mistake]
> - A line chart for categories that have no order (items, cities). Use bars.
> - Pie charts with many slices. People cannot compare angles well. Use a sorted bar chart.
> - Too few or too many bins in a histogram hide the shape. Try two or three bin sizes.

> [!ivlothaan]
> Time: line. Compare groups: bar. Spread: histogram. Two numbers together: scatter.

> [!try]
> Change the histogram bins to `range(0, 400, 25)`. Which shape is easier to read?

**→ Challenge: Top Items Bar Chart**

**→ Challenge: Bill Histogram**

**→ Challenge: Choose the Chart**

---

### Lab 29.3 — Dashboards, pandas Plots and Saving

**Several charts in one figure.** `plt.subplots(rows, cols)` returns a grid of axes. `axes[0, 1]` is the first row, second column.

```python
import matplotlib.pyplot as plt

days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
cups = [120, 135, 128, 150, 170, 260, 240]
bills = [40, 55, 60, 62, 75, 80, 80, 95, 110, 120, 130, 150, 220]

fig, axes = plt.subplots(1, 2, figsize=(8, 3))
axes[0].plot(days, cups, marker="o")
axes[0].set_title("Cups per day")
axes[1].hist(bills, bins=5)
axes[1].set_title("Bill sizes")
fig.suptitle("Kavi's week")
fig.tight_layout()
plt.show()
```

**pandas can draw for you.** `df.plot(...)` uses matplotlib underneath and fills in labels from column names. It returns the axes, so you can still change titles.

```python
import pandas as pd
import matplotlib.pyplot as plt

df = pd.DataFrame({
    "day": ["Mon", "Tue", "Wed", "Thu", "Fri"],
    "tea": [120, 135, 128, 150, 170],
    "coffee": [60, 58, 70, 66, 80],
}).set_index("day")
ax = df.plot(kind="bar", figsize=(6, 3), title="Tea vs coffee")
ax.set_ylabel("Cups")
plt.show()
print(df.sum())
```

`kind` can be `"line"`, `"bar"`, `"barh"`, `"hist"`, `"box"`, `"scatter"` (with `x=` and `y=`) or `"pie"`.

**Saving a chart.** Reports and emails need an image file. Save before `plt.show()`:

```python local
fig.savefig("weekly_sales.png", dpi=150, bbox_inches="tight")
```

`bbox_inches="tight"` trims empty margins. Use `.png` for screens, `.svg` or `.pdf` for print.

> [!mistake]
> - `axes[1]` on a 2 x 2 grid is a whole row, not one chart. Use `axes[1, 0]`.
> - Overlapping titles in a grid: call `fig.tight_layout()`.
> - Saving after `plt.show()` on your PC can save an empty picture, because the window was already closed.

> [!try]
> Turn the 1 x 2 grid into 2 x 2 and add a scatter and a bar chart.

**→ Challenge: Dashboard Grid**

---

### Lab 29.4 — Seaborn and Honest Charts

**seaborn** is built on matplotlib. It draws good-looking statistical charts from a DataFrame in one line, and can split by a category with `hue=`. The browser here does not include seaborn, so run these on your PC.

```python local
import seaborn as sns
import matplotlib.pyplot as plt

tips = sns.load_dataset("tips")            # sample data that ships with seaborn
sns.histplot(data=tips, x="total_bill", hue="time")
plt.show()
sns.scatterplot(data=tips, x="total_bill", y="tip", hue="day")
plt.show()
sns.boxplot(data=tips, x="day", y="total_bill")
plt.show()
sns.heatmap(tips.select_dtypes("number").corr(), annot=True, cmap="Blues")
plt.show()
```

| seaborn | Shows |
|---|---|
| `histplot` | spread of one number, split by group with `hue` |
| `scatterplot`, `regplot` | two numbers, with a trend line for `regplot` |
| `boxplot`, `violinplot` | middle and spread per group |
| `heatmap` | a table of numbers as colours, e.g. correlations |
| `pairplot` | every pair of numeric columns at once |

**Honest charts.** A chart can tell the truth with the wrong picture. Both charts below use the same two numbers:

```python
import matplotlib.pyplot as plt

fig, axes = plt.subplots(1, 2, figsize=(7, 3))
for ax, bottom, title in [(axes[0], 95, "Looks like a huge jump"), (axes[1], 0, "The honest view")]:
    ax.bar(["Nov", "Dec"], [100, 104], color=["#999", "#e76f51"])
    ax.set_ylim(bottom, 106)
    ax.set_title(title)
plt.show()
print("Real growth:", (104 - 100) / 100 * 100, "%")
```

| Rule | Why |
|---|---|
| Bar charts start at zero | bar length is the value |
| Label units (₹, cups, %) | numbers without units mislead |
| Same scale when comparing charts | otherwise small looks big |
| Say where the data came from and when | readers can check it |
| Colour only what matters | highlight one bar, keep the rest grey |

> [!mistake]
> - Cutting the y-axis on bar charts to make small changes look big.
> - Red and green as the only difference. Many people cannot tell them apart. Add labels or patterns.
> - 3D charts. They distort sizes and add nothing.

> [!ivlothaan]
> seaborn draws statistical charts from a DataFrame in one line. Whatever the tool: bars from zero, units on axes, one highlight colour.

> [!try]
> Redraw the "Sales by item" chart from Lab 29.2 with every bar grey except the top seller.

---

**→ Challenge: Chapter 29 Knowledge Check — Charts**

### Lab 29.5 — Defend the chart

Suppose each reading comes from a different sampled branch. One extra branch never reported. Estimate uncertainty in the mean by repeatedly sampling whole branches with replacement. If rows repeat a branch, resample at the branch level. Sampling more rows cannot repair a biased sample.

```python
import numpy as np
from scipy.stats import bootstrap
import matplotlib.pyplot as plt

times = np.array([9, 10, 11, 14, 13, 12, 18, 15])
lo, hi = bootstrap((times,), np.mean, random_state=42, n_resamples=2000,
                   method="percentile").confidence_interval
avg = times.mean()
assert lo <= avg <= hi
print(f"8 of 9 branches reported. Mean {avg:.1f} minutes, 95% bootstrap interval {lo:.1f} to {hi:.1f}.")
fig, ax = plt.subplots()
ax.errorbar([avg], [0], xerr=[[avg-lo],[hi-avg]], fmt="o", capsize=6)
ax.set(yticks=[], xlabel="Mean wait (minutes)", title="8 reported, 1 missing · 95% bootstrap interval")
plt.show()
```

Write the printed summary as the chart’s text alternative. This small-sample interval describes uncertainty in a mean under the sampling assumptions. It cannot predict an individual wait. If branches with long queues report less often, explain the likely bias. A correlation between extra staff and longer waits could reflect managers assigning staff to busier branches. A causal claim needs a justified design.

## Chapter 29B — Statistics: Can I Trust This Number?

Concepts in this chapter: mean and median, spread, samples, confidence interval, A/B test, p-value, cause and coincidence, hidden groups

> [!story] The new sign
> Kavi paints a new sign: "Fresh vada every hour!" In the week with the new sign, more guests buy a vada. "It works!" says Kavi. "I will order ten more signs." The partner is careful: "Maybe it was just a good week. How do we know?"
> This chapter gives you the tools to answer that question honestly.

**What you will learn in this chapter:**

| The question at Kavi's kadai | Statistics word | Lab |
|---|---|---|
| What does a normal bill look like? | mean, median, spread | 29B.1 |
| Can 100 bills speak for the whole year? | sample, confidence interval | 29B.2 |
| Does the new sign really work? | A/B test, p-value | 29B.3 |
| How can correct numbers still mislead me? | cause, hidden groups | 29B.4 |

> [!need]
> You need arrays (Chapter 25) and `groupby` (Lab 28.1). There are no formulas to learn by heart. We let the computer repeat an experiment thousands of times and look at the result.

### Lab 29B.1 — What Is a Normal Bill?

Ten bills from one evening. The last one is a birthday party.

```python
import numpy as np

bills = np.array([20, 25, 30, 30, 35, 40, 45, 50, 60, 900])

print("Mean:  ", bills.mean())
print("Median:", np.median(bills))
```

The **mean** adds everything up and shares it equally: ₹123.50. But nobody paid anything near ₹123. The **median** is the value in the middle when you sort the bills: ₹37.50. For the question "What does a normal guest pay?", the median is the better answer here.

| Question | Use | Why |
|---|---|---|
| What does a normal guest pay? | median | one party does not move it |
| How much money do 100 guests bring? | mean × 100 | the parties count too |
| What is a normal salary in the team? | median | one manager with a big salary pulls the mean up |

**Spread: how different are the values?** Two shops can have the same mean and still be completely different:

```python
import numpy as np

steady = np.array([48, 50, 52, 49, 51])
wild = np.array([5, 95, 10, 120, 20])
for name, cups in [("steady", steady), ("wild", wild)]:
    print(name, "mean", cups.mean(), "standard deviation", round(cups.std(ddof=1), 1))
```

The **standard deviation** says how far the values usually are from the mean. With the steady shop, you know how much milk to buy. With the wild shop, the mean of 50 helps you very little.

> [!deeper] Why ddof=1?
> We almost never have all the values. We have a few of them, a sample. The mean of a sample always sits in the middle of its own values, so the distances look a little too small. Dividing by n − 1 and not by n corrects this. NumPy divides by n unless you write `ddof=1`. pandas uses n − 1 from the start. That is why the two sometimes give different answers for the same column.

> [!mistake]
> - Reporting only the mean. Look at the median too. If they are far apart, a few extreme values are pulling, and you should find out which ones.
> - Deleting the ₹900 bill because it "disturbs". It is real money. Report the median, or show the party separately.

> [!ivlothaan]
> Median for "what is normal", mean for "how much in total", standard deviation for "how different are they".

> [!try]
> Change 900 to 9000. Which of the two numbers moves, and which one stays?

**→ Challenge: Typical Bill**

### Lab 29B.2 — A Few Bills Speak for Many

Kavi has 5,000 bills in a box and no time to type them all. Is it enough to type 100? Let us make a box where we know the true answer, and then try it.

```python
import numpy as np

rng = np.random.default_rng(7)
box = rng.gamma(2, 32, size=5000).round()          # 5,000 invented bills
print("True mean of the box:", round(box.mean(), 1))

for size in (10, 100, 1000):
    tries = rng.choice(box, (1000, size))          # a table: 1,000 tries, one try in each row
    means = tries.mean(axis=1)                     # the mean of each row
    low, high = np.percentile(means, [2.5, 97.5])
    print(size, "bills: 95 of 100 tries land between", round(low, 1), "and", round(high, 1))
```

Read the three lines slowly:

- With 10 bills you can be very wrong.
- With 100 bills you are close.
- With 1,000 bills you are very close, but you did ten times the work. To cut the error in half, you need about **four times** as many bills.

**In real life you have only one sample.** You cannot look into the box. But you can use the sample itself: draw from it again and again, with putting back. This is called the **bootstrap**.

```python
import numpy as np

rng = np.random.default_rng(1)
sample = np.array([20, 25, 30, 30, 35, 40, 45, 50, 60, 75, 80, 95])

tries = rng.choice(sample, (5000, len(sample)))    # 5,000 new samples, one in each row
means = tries.mean(axis=1)
low, high = np.percentile(means, [2.5, 97.5])
print("Mean:", round(sample.mean(), 1))
print("Between", round(low, 1), "and", round(high, 1))
```

The range from low to high is a **confidence interval**. In a report you write: "The average bill is about ₹49, and with these 12 bills the true value is probably between ₹36 and ₹62." That is much more honest than "₹48.75".

> [!deeper] What does "95%" really promise?
> It is a promise about the **method**. If you take many samples and build an interval from each one, about 95 of 100 intervals contain the true value. Your own interval is one of them, and you cannot see if it is a lucky one. With very small samples, the bootstrap promises a little too much.

> [!mistake]
> - A big sample from the wrong people. If you ask 10,000 guests at 7 in the morning, you know a lot about the morning and nothing about the evening. More rows do not repair this.
> - Asking only the guests who come back. The ones who were unhappy are not there to answer.

> [!ivlothaan]
> A sample gives a range, not one exact number. More rows make the range smaller. Choosing the rows fairly matters even more.

> [!try]
> Use only the first six values of `sample`. How much wider does the range get?

### Lab 29B.3 — Does the New Sign Work?

Now the sign. Kavi does it properly. For every guest, a coin decides which sign they see. This is an **A/B test**: two versions, and chance decides who gets which.

| Sign | Guests | Bought a vada | Share |
|---|---|---|---|
| A, old | 200 | 30 | 15% |
| B, new | 200 | 44 | 22% |

7 percentage points more. That looks great. But here is the important question: **if the sign did nothing at all, how often would chance alone give us a gap this big?**

We can test it. If the sign does nothing, the label "old" or "new" means nothing. So we shuffle all 400 guests, deal them into two groups of 200, and measure the gap. First do it **once**. Run this a few times and watch the gap jump:

```python
import numpy as np

rng = np.random.default_rng()              # no seed: a different result each time
guests = np.array([1] * 74 + [0] * 326)    # 30 + 44 = 74 guests bought a vada
mixed = rng.permutation(guests)
gap = mixed[200:].mean() - mixed[:200].mean()
print("Gap by pure chance:", round(gap * 100, 1), "points")
```

Now do the same 5,000 times and compare with the real gap. We put all the tries into one table, one shuffle in each row, so no loop is needed (Lab 26.1, `axis=1`):

```python
import numpy as np

rng = np.random.default_rng(7)
old = np.array([1] * 30 + [0] * 170)       # 1 = bought, 0 = did not buy
new = np.array([1] * 44 + [0] * 156)
real_gap = new.mean() - old.mean()

guests = np.concatenate([old, new])
tries = np.tile(guests, (5000, 1))         # the same 400 guests in 5,000 rows
mixed = rng.permuted(tries, axis=1)        # shuffle every row on its own
gaps = mixed[:, 200:].mean(axis=1) - mixed[:, :200].mean(axis=1)

as_big = (np.abs(gaps) >= real_gap - 1e-9).mean()
print("Real gap:", round(real_gap * 100, 1), "points")
print("Chance alone gives a gap this big in", round(as_big * 100, 1), "% of the tries")
```

Chance alone does it in about 1 of 10 tries. That share has a name: the **p-value**. Here it is about 0.1.

**Is 0.1 small enough?** Many teams say: below 0.05 we believe it. Kavi's test does not reach that line. So the honest answer is:

> The new sign looks better, but we cannot be sure yet. Let us keep testing before we order ten signs.

See what happens when Kavi waits, and the shares stay exactly the same with four times as many guests:

```python
import numpy as np

rng = np.random.default_rng(7)
for guests, a, b in [(200, 30, 44), (800, 120, 176)]:
    everyone = np.array([1] * (a + b) + [0] * (2 * guests - a - b))
    gap = (b - a) / guests
    mixed = rng.permuted(np.tile(everyone, (3000, 1)), axis=1)
    chance = mixed[:, guests:].mean(axis=1) - mixed[:, :guests].mean(axis=1)
    p_value = (np.abs(chance) >= gap - 1e-9).mean()
    print(guests, "guests per sign, p-value about", round(p_value, 3))
```

The same 7 points are now almost impossible by chance. The gap did not grow. Our **certainty** grew.

> [!deeper] What the p-value does not say
> It does **not** say "the sign works with 90% probability". It answers only one question: how surprising is this gap, if the sign does nothing? A big p-value also does not prove that the sign is useless. Often it only means that you had too few guests.
> And a tiny p-value does not mean that the effect is big. With a million guests, even a useless gap of 0.1 points becomes "significant". So always report both: how big, and how sure.

**Before you start an A/B test, write down four things:**

1. What do we measure? One number, for example the share of guests who buy a vada.
2. How big must the gap be to be worth the money?
3. How many guests do we need, or on which day do we stop?
4. Who sees which version? Chance decides, not Kavi.

> [!mistake]
> - Looking every evening and stopping on the first good day. If you look often enough, chance will give you a good day. Decide the end before you start.
> - Testing 20 signs and celebrating the best one. With a limit of 0.05, one of 20 useless signs looks like a winner on average.
> - Old sign in January, new sign in February. Then you compare two months, not two signs. Both must run at the same time.

> [!ivlothaan]
> Shuffle the labels and see how often chance alone gives your gap. Rarely: the gap is probably real. Often: keep testing.

> [!try]
> Change 44 to 50 in the first example. What happens to the share of tries?

**→ Challenge: Which Sign Won**

**→ Challenge: Shuffle Test**

### Lab 29B.4 — Right Numbers, Wrong Story

Sometimes every number is correct and the conclusion is still wrong. These are the three traps that you will meet most often at work.

**Trap 1: Together is not because.** On days with many ice creams sold, more people get a sunburn. Ice cream does not burn anybody. The sun does both. When two numbers move together, there are always several possible stories:

| Story | At Kavi's kadai |
|---|---|
| A causes B | the new sign brings more guests |
| B causes A | more guests bring money, so Kavi buys a sign |
| something else causes both | there is a festival, so Kavi puts up signs and more guests come |
| pure chance | it was a lucky week |

An A/B test is strong because chance decides who sees which version. A festival then helps both groups equally.

**Trap 2: The hidden group.** Look at this result. In which group does the new sign win?

```python
import pandas as pd

df = pd.DataFrame({
    "sign":   ["old", "old", "new", "new"],
    "time":   ["morning", "evening", "morning", "evening"],
    "guests": [300, 50, 50, 300],
    "buyers": [90, 5, 18, 42],
})
df["share"] = (df["buyers"] / df["guests"] * 100).round(1)
print(df)

total = df.groupby("sign")[["guests", "buyers"]].sum()
total["share"] = (total["buyers"] / total["guests"] * 100).round(1)
print(total)
```

In the morning the new sign is better. In the evening it is better too. And in the total it is **worse**! Nothing is wrong with the numbers. The new sign was mostly up in the evening, and in the evening few guests buy vada, whatever the sign says. This is called **Simpson's paradox**. Before you compare two totals, ask if the groups inside them are the same.

**Trap 3: You only see the ones who are left.** Kavi asks the regular guests: "Is our tea too sweet?" Everybody says no. The guests who found it too sweet don't come anymore.

> [!mistake]
> Writing "because" in a report when you only know "at the same time". Write: "Sales rose in the same week as the new sign." Then say what you would need to know more, for example a proper test.

> [!ivlothaan]
> Three questions before you believe a number: What else changed? Are the groups alike? Who is missing?

> [!try]
> Change the four guest numbers to 175 each and the buyers to 52, 18, 63 and 24. Does the paradox disappear?

**→ Challenge: Hidden Groups**

**→ Challenge: Chapter 29B Knowledge Check — Statistics**

---

## Chapter 30 — Machine Learning with scikit-learn

Concepts in this chapter: features and target, fit and predict, train/test split, regression, classification, metrics, scaling, pipelines, cross-validation, clustering, data leakage

> [!story]
> Kavi wants to know how much milk to buy tomorrow. Too little and customers leave. Too much and it spoils. Kavi has a notebook of past days: temperature, day of week, rain, and cups sold. Machine learning finds the pattern in those past days and uses it to guess tomorrow.

Machine learning (ML) means: instead of writing the rule yourself, you give the computer examples with answers, and it learns a rule that also works on new examples. scikit-learn is the standard Python library for it, and every model in it uses the same three steps.

```bash
pip install scikit-learn
```

### Lab 30.1 — Features, Target, fit and predict

| Word | Means | Kavi's example |
|---|---|---|
| Feature (`X`) | the inputs you know | temperature, is it Saturday |
| Target (`y`) | the answer you want to predict | cups sold |
| Model | the rule it learns | "every degree hotter, about 10 fewer cups" |
| `fit(X, y)` | learn from past examples | read the notebook |
| `predict(X_new)` | guess for new inputs | tomorrow's cups |

`X` is a table: one row per example, one column per feature. That is why even one feature is written as `[[24], [26], ...]`.

```python
from sklearn.linear_model import LinearRegression

X = [[24], [26], [27], [29], [30], [32], [33], [35], [36], [38]]   # temperature
y = [260, 240, 235, 210, 205, 180, 170, 150, 140, 120]             # cups

model = LinearRegression()
model.fit(X, y)
print("Each degree changes cups by", round(model.coef_[0], 1))
print("Prediction for 31°C:", round(model.predict([[31]])[0]))
```

**More than one feature.** Add a column for Saturday (1 or 0). The model learns one number per feature.

```python
from sklearn.linear_model import LinearRegression

X = [[24, 0], [26, 1], [27, 0], [29, 0], [30, 1], [32, 0], [33, 0], [35, 1], [36, 0], [38, 0]]
y = [255, 300, 230, 210, 250, 180, 170, 195, 140, 120]
model = LinearRegression().fit(X, y)
print("per degree:", round(model.coef_[0], 1), "| Saturday bonus:", round(model.coef_[1], 1))
print(model.predict([[30, 1], [30, 0]]).round())
```

| Problem type | Target | Example | Typical models |
|---|---|---|---|
| Regression | a number | cups, price, delivery time | `LinearRegression`, `RandomForestRegressor` |
| Classification | a label | spam or not, will the customer return | `LogisticRegression`, `DecisionTreeClassifier` |
| Clustering | no target | group customers by habits | `KMeans` |

> [!mistake]
> - `model.fit([24, 26, 27], y)` fails. `X` must be 2D: `[[24], [26], [27]]`, or `df[["temp"]]` with double brackets.
> - Predicting far outside the data you trained on (50°C) gives nonsense with confidence.
> - The model finds patterns, not causes. Hot days and low sales go together; the model cannot tell you why.

> [!ivlothaan]
> Inputs in `X`, answers in `y`, `fit` to learn, `predict` to guess. Every scikit-learn model works this way.

> [!try]
> Predict cups for 25°C on a Saturday and on a weekday. How big is the Saturday difference?

**→ Challenge: Tea Forecast**

---

### Lab 30.2 — Testing a Model Fairly: Train/Test Split

**Decide what will be unknown.** Random splits suit independent examples from a similar population. Use grouped splits for unseen customers and chronological splits for future orders. Keep the final test set out of feature selection and tuning. This tiny demonstration has just three test rows, so its score cannot support a deployment decision.

```python
import numpy as np
from sklearn.dummy import DummyRegressor
from sklearn.model_selection import train_test_split, cross_val_score, KFold
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score

X = [[t] for t in [24, 26, 27, 29, 30, 32, 33, 35, 36, 38, 25, 31]]
y = [260, 240, 235, 210, 205, 180, 170, 150, 140, 120, 250, 195]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=0)
folds = KFold(n_splits=3, shuffle=True, random_state=7)
model = LinearRegression()
loss = -cross_val_score(model, X_train, y_train, cv=folds, scoring="neg_mean_absolute_error")
print("Fold MAE in cups", loss.round(2), "mean", loss.mean(), "spread (SD)", loss.std())

# Freeze the choice before evaluating the final holdout.
base = DummyRegressor(strategy="mean").fit(X_train, y_train)
pred = model.fit(X_train, y_train).predict(X_test)
print("Test rows", len(y_test), "MAE", mean_absolute_error(y_test, pred))
print("Mean baseline MAE", mean_absolute_error(y_test, base.predict(X_test)))
print("Test R²", r2_score(y_test, pred))
assert r2_score([1, 2, 3], [9, 9, 9]) < 0
with np.errstate(divide="ignore", invalid="ignore"):
    raw = r2_score([5, 5, 5], [5, 5, 5], force_finite=False)
print("Constant target, perfect prediction, raw R²", raw)
assert np.isnan(raw)
```

MAE measures average absolute error in cups. RMSE gives larger misses more weight. A negative R² means the predictions have more squared error than predicting the evaluation set mean. A constant target has zero variance. Raw R² is then undefined for a perfect fit, or minus infinity for an imperfect fit. The default finite replacements can hide that edge case.

> [!mistake]
> - Training scores can be optimistic. A small, easy test sample can also score better than training.
> - Different `random_state` each run gives different numbers. Fix it so results can be repeated.
> - For dates, a random split lets the model peek at the future. Train on older rows and test on newer ones.

> [!ivlothaan]
> Split, train on one part, score on the part it never saw, and beat a simple baseline.

> [!try]
> Compare training-fold losses to a median baseline without changing the holdout. What variability would make you hesitate?

**→ Challenge: Fair Test Score**

---

### Lab 30.3 — Classification: Yes or No Answers

Kavi gets online orders. Some are fake. Predict "fake" (1) or "real" (0) from two features: how many items, and whether the phone number was verified.

```python
from sklearn.tree import DecisionTreeClassifier

X = [[1, 1], [2, 1], [8, 0], [1, 0], [10, 0], [3, 1], [12, 0], [2, 1], [9, 0], [1, 1]]
y = [0, 0, 1, 0, 1, 0, 1, 0, 1, 0]
tree = DecisionTreeClassifier(max_depth=2, random_state=0).fit(X, y)
print(tree.predict([[11, 0], [2, 1]]))
print(tree.predict_proba([[5, 0]]).round(2))
```

A decision tree learns questions such as "more than 5 items?" and "phone verified?". `max_depth` limits how many questions in a row; a deep tree memorises the training data.

**Accuracy is not enough.** If 95 of 100 orders are real, a model that always says "real" scores 95% and catches no fakes. Look at the **confusion matrix**:

```python
from sklearn.metrics import confusion_matrix, accuracy_score, precision_score, recall_score

y_true = [0, 0, 1, 1, 0, 1, 0, 0, 1, 0]
y_pred = [0, 0, 1, 0, 0, 1, 1, 0, 1, 0]
print(confusion_matrix(y_true, y_pred))
print("accuracy:", accuracy_score(y_true, y_pred))
print("precision:", precision_score(y_true, y_pred))
print("recall:", recall_score(y_true, y_pred))
```

| | Predicted real (0) | Predicted fake (1) |
|---|---|---|
| Actually real (0) | 5 correct | 1 false alarm |
| Actually fake (1) | 1 missed | 3 caught |

| Metric | Question it answers | Matters most when |
|---|---|---|
| Accuracy | how many right overall? | classes are balanced |
| Precision | of the ones we flagged, how many were really fake? | false alarms are costly (blocking real customers) |
| Recall | of the real fakes, how many did we catch? | misses are costly (fraud, disease) |

> [!mistake]
> - Reporting only accuracy on unbalanced data.
> - Letting a tree grow without `max_depth`: 100% on training, poor on new data.
> - Labels as text are fine (`"fake"`, `"real"`), but precision and recall then need `pos_label="fake"`.

> [!ivlothaan]
> Classification predicts a label. Check the confusion matrix, then pick precision or recall by asking which mistake hurts more.

> [!try]
> Change one prediction in `y_pred` from 1 to 0 for a real fake order. Which metric drops?

**→ Challenge: Fraud Scorecard**

**→ Challenge: Order Checker Tree**

---

### Lab 30.3B — Who will the model see tomorrow?

An order appears today and its refund status arrives next week. Exclude that future status from today’s predictors. Predict new customers with disjoint customer groups. Predict future demand with an ordered time split, leaving a gap for late labels. Use a random split only when exchangeability is plausible.

```python
import numpy as np
from sklearn.model_selection import GroupKFold, TimeSeriesSplit
from sklearn.metrics import precision_score, recall_score, brier_score_loss

x = np.arange(12)
people = np.repeat(["a","b","c","d"], 3)
for train, valid in GroupKFold(2).split(x, groups=people):
    assert set(people[train]).isdisjoint(people[valid])
for train, valid in TimeSeriesSplit(3, gap=1).split(x):
    assert max(train) + 1 < min(valid)

# Validation scores only. Keep the final time window sealed.
actual = [0, 0, 1, 0, 1, 0]
prob = np.array([0.05, 0.3, 0.45, 0.55, 0.85, 0.1])
for threshold in [0.4, 0.8]:
    pred = prob >= threshold
    print(threshold, precision_score(actual, pred), recall_score(actual, pred))
print("Probability error", brier_score_loss(actual, prob))
```

Choose the threshold using validation costs. A high threshold can miss positives. A Brier score measures squared probability error. To check calibration, compare observed rates with predicted probabilities in bins on enough independent cases. Record split dates and monitor class frequency and errors by segment as new labels arrive.

### Lab 30.4 — Preparing Data: Scaling, Text Columns and Pipelines

KNN compares distances, so a feature with a wide numerical range can dominate. A decision tree usually needs no standardization because it splits at thresholds. Compare the same folds so differences in the data split cannot explain the comparison.

```python
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

# features: monthly spend in rupees, visits per week. target: 1 = loyal customer
X = [[2000, 6], [2100, 1], [2050, 5], [1990, 1], [3000, 6], [2950, 0], [3020, 5], [2980, 1]]
y = [1, 0, 1, 0, 1, 0, 1, 0]
new = [[2600, 6], [2600, 0]]

raw = KNeighborsClassifier(n_neighbors=3).fit(X, y)
scaled = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=3)).fit(X, y)
print("without scaling:", raw.predict(new))
print("with scaling:   ", scaled.predict(new))
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.tree import DecisionTreeClassifier
folds = StratifiedKFold(2, shuffle=True, random_state=3)
for estimator in [raw, scaled, DecisionTreeClassifier(random_state=3)]:
    print(type(estimator).__name__, cross_val_score(estimator, X, y, cv=folds))
```

StandardScaler learns a mean and scale for each feature from training rows. These eight examples demonstrate mechanics only.

**Categories and text.** For linear regression, encode nominal city labels with OneHotEncoder. Free text such as customer comments often needs a vocabulary-based transformation such as TfidfVectorizer. Some estimators accept categorical inputs directly. Keep learned transformations inside the pipeline.

```python
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LinearRegression

df = pd.DataFrame({
    "city": ["Chennai", "Madurai", "Chennai", "Coimbatore", "Madurai", "Chennai"],
    "size": [200, 120, 260, 150, 90, 180],
    "rent": [30000, 12000, 39000, 16000, 9000, 27000],
})
prep = ColumnTransformer([
    ("city", OneHotEncoder(handle_unknown="ignore"), ["city"]),
    ("num", StandardScaler(), ["size"]),
])
model = Pipeline([("prep", prep), ("reg", LinearRegression())])
model.fit(df[["city", "size"]], df["rent"])
new = pd.DataFrame({"city": ["Chennai", "Salem"], "size": [150, 150]})
print(model.predict(new).round(-2))
```

**Data leakage.** Scaling before splitting leaks test information and can bias the estimate. Fit transformations inside each training fold. Salem is unseen here. With handle_unknown="ignore" its city indicators are all zero. That avoids an error but does not establish prediction quality.

| Step | Tool |
|---|---|
| Fill missing values | `SimpleImputer(strategy="median")` |
| Same scale for numbers | `StandardScaler`, `MinMaxScaler` |
| Text categories to numbers | `OneHotEncoder` |
| Different steps per column | `ColumnTransformer` |
| Preparation + model as one object | `Pipeline`, `make_pipeline` |
| Try settings fairly | `GridSearchCV` |

> [!mistake]
> - `scaler.fit(all_rows)` before `train_test_split`: leakage.
> - Unknown categories raise an error with the default OneHotEncoder policy. Pick a deliberate fallback and monitor its frequency.
> - Predicting with columns in a different order than training. Pass a DataFrame with the same column names.

> [!ivlothaan]
> Choose preprocessing for the estimator and the meaning of each feature. Learn it from the training rows only.

> [!try]
> Add a row for Madurai with size 300 to `new`. Does the prediction make sense?

**→ Challenge: Scaled Neighbours**

---

### Lab 30.5 — Clustering, Saving Models and What Comes Next

**Clustering** finds groups when there is no answer column. `KMeans` puts each row in one of `k` groups.

```python
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

# customers: visits per month, average bill
X = [[2, 80], [3, 90], [2, 70], [20, 60], [22, 75], [18, 65], [4, 600], [3, 550]]
raw = KMeans(n_clusters=3, n_init=10, random_state=0).fit(X)
print("without scaling:", raw.labels_)
scaled = StandardScaler().fit_transform(X)
km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(scaled)
print("with scaling:   ", km.labels_)
for group in sorted(set(km.labels_)):
    rows = [x for x, g in zip(X, km.labels_) if g == group]
    print("group", group, "->", rows)
```

The groups come out as numbers. You name them by looking at the rows in each group: "regulars", "rare big spenders", "occasional". Without scaling, the bill column (hundreds of rupees) decides everything and the regulars get mixed with occasional visitors. Same lesson as Lab 30.4: scale first.

**Saving a trained model** so a website can use it without training again:

```python local
import joblib
joblib.dump(model, "rent_model.joblib")
model = joblib.load("rent_model.joblib")
```

Load it in a FastAPI route (Chapter 12) and call `model.predict(...)` per request. Save the scikit-learn version with it; a model saved with one version may not load in another.

**Where deep learning fits.**

| Data | Start with | Move to |
|---|---|---|
| Tables (sales, customers) | scikit-learn: linear models, random forests, gradient boosting (XGBoost, LightGBM) | rarely needs deep learning |
| Images, audio | pretrained models | PyTorch, TensorFlow/Keras |
| Text | TF-IDF + linear model | pretrained language models |
| Forecasting over time | baselines and linear models with date features | statsmodels, specialised libraries |

**Using ML responsibly.** Check whether errors are worse for some groups of people, keep personal data out of features you do not need, write down where the training data came from, and let a person review decisions that affect people.

> [!mistake]
> - Treating cluster numbers as an order. Cluster 2 is not "more" than cluster 1.
> - Shipping a model and never checking it again. Data changes (new menu, new prices); measure it every month.

> [!ivlothaan]
> No answer column: cluster. Trained model: save with joblib and serve with an API. Tables: scikit-learn first; deep learning for images, sound and text.

> [!try]
> Run KMeans with `n_clusters=2`. Which two groups merge?

---

**→ Challenge: Chapter 30 Knowledge Check — Machine Learning**

### Lab 30.6 — Independent report and defence

Use the earlier [analytics capstone](#lab/python-extras/28/28.6) as a starting point. A shop wants to forecast next month’s net revenue. Build a repeatable local pipeline and submit the files below to a reviewer. Work in integer paise. Use only these synthetic records, version 1. Customer IDs stay as text. Reject invalid dates, duplicate order IDs after their first valid appearance and missing or negative amounts. Retain unmatched customers as Unknown. Refunds belong to the original order month and are available before the following month.

**customers.csv**

```text
customer,region
001,North
002,South
```

**orders.csv**

```text
id,customer,day,paise
A,001,2025-01-05,1000
B,002,2025-01-11,500
C,001,2025-02-04,1800
D,009,2025-03-10,1200
E,002,2025-04-01,1600
F,001,2025-05-10,2100
G,002,2025-06-02,2000
H,002,2025-02-30,200
I,001,2025-02-10,
G,002,2025-06-02,2000
```

**returns.csv**

```text
order_id,paise
A,100
C,200
F,100
```

1. Create a command that reads the three files, saves rejected records with reasons and reconciles monthly and regional totals against valid orders minus refunds. Reject ambiguous customer keys and refunds exceeding their order.
2. Compare a previous-month baseline with the mean of the previous two months. Forecast March through June one step at a time. Record MAE in paise and freeze your chosen rule. Write a prediction for July before opening the holdout.
3. Save a chart with time, units, denominator, missing count and text alternative. Explain one source of uncertainty. Deliver a decision memo of at most 150 words. Include a limitation and what additional evidence could change the recommendation.
4. Test a duplicate dimension key, unknown customer, empty batch, malformed input and a failure during publication. Stage output separately and publish only a validated batch. Run twice and compare file contents. Confirm a failed run preserves the last good report.

#### Go deeper: Open only after saving the prediction

Append order J for customer 002 on 2025-07-03 worth 1900 paise, with a 50 paise refund. Score the frozen forecast once. Report both validation and final error. One month cannot establish generalization.

Audit the original six months separately. Ten input rows give seven accepted and three rejected. Net totals from January through June are 1400, 1600, 1200, 1600, 2000 and 2000 paise. They sum to 9800, including 1200 Unknown. July contributes 1850.

---

**Reviewer rubric (20 points).** Award up to four each for data contracts and rejections, reconciled totals, leakage-free comparison with the baseline, chart and limitations, and reproducible failure recovery. Ask the author to change the refund timing rule and explain which forecasts it affects. Mark this lab after the discussion. This is a self-recorded milestone separate from the automated exercise score.

---

## Chapter 31 — Power BI: A Dashboard That Answers Questions

Concepts in this chapter: Power BI Desktop, Power Query, star schema, relationships, measures, DAX, CALCULATE, time comparison, dashboard design

> [!story] The phone rings every Monday
> Every Monday the partner calls Kavi: "How much last month? And only the drinks? And only Adyar?" Kavi runs the Python program again and again. "If only you could click on it yourself," Kavi says.
> That is what a dashboard is for. The analyst builds it once, and the partner finds the answers with a click.

**What you will build:** one page for Kavi's kadai with real answers for the year 2025. You download three files, clean them, connect them and calculate. After each step the lesson tells you **which number you must see**. If your number is different, the lesson tells you where to look.

| Step | Power BI word | Lab |
|---|---|---|
| Install and load the files | Get data | 31.1 |
| Clean the columns | Power Query | 31.2 |
| Connect the tables | relationships, star schema | 31.3 |
| Calculate | measures, DAX | 31.4 |
| Compare with last month | date table, time functions | 31.5 |
| Build the page | visuals, slicers | 31.6 |
| Show your work | portfolio | 31.7 |

> [!need]
> You need the ideas from Lab 28.2 (joins), Lab 28.2B (keys that are there twice) and Lab 28.3C (growth). You already know them from pandas. Power BI uses the same ideas with other names.

**What you need on your computer.** Power BI Desktop is a free program from Microsoft. It runs on Windows 10 or newer. There is no version for Mac, phone or Chromebook. If you have no Windows computer, read the chapter anyway and do the exercises on this page. They calculate the same numbers with pandas, so you learn the thinking behind the dashboard.

### Lab 31.1 — Install It and Load Three Files

1. Open the Microsoft Store on Windows, search for **Power BI Desktop** and install it. You can also get it from [Microsoft's download page](https://www.microsoft.com/en-us/download/details.aspx?id=58494).
2. Start it. If it asks you to sign in, you can close that window. You do not need an account to build a report on your own computer.
3. Download the three files of the kadai into one folder: [sales.csv](./analyst/sales.csv), [items.csv](./analyst/items.csv) and [customers.csv](./analyst/customers.csv). If the browser shows the text, use "Save as".
4. In Power BI choose **Get data**, then **Text/CSV**, and open `sales.csv`. Do **not** click Load. Click **Transform data**. Repeat this for the other two files.

| File | One row is | Columns |
|---|---|---|
| `sales.csv` | one item on one bill | bill, date, item, customer, qty |
| `items.csv` | one item on the menu | item, category, price, cost |
| `customers.csv` | one customer | customer, area |

> [!deeper] Why three files and not one big table?
> The price of tea is in one place only. If it changes, you change one row and not 1,000. The same idea is behind database tables (SQL lesson, Lab 8.2). Power BI is made for exactly this shape: one long table of events, and small tables that describe them.

> [!mistake]
> Clicking **Load** at once, because it is the yellow button. The data then goes into the report without a check. Always look first with **Transform data**, as in Lab 27.1B.

> [!ivlothaan]
> Free program, three small files, and always "Transform data" before "Load".

### Lab 31.2 — Clean with Power Query

The window that opened is **Power Query**. It does the same as your pandas cleaning in Lab 27.3B. Every click becomes a line under **Applied steps** on the right. Next month you load the new file, and all the steps run again by themselves.

**Problem 1: the dates.** Our file says `05/01/2025` for 5 January. If your Windows is set to American English, Power BI reads May 1, or it shows an error for days above 12.

1. Click the `sales` query. If there is an automatic step called **Changed Type**, delete it with the ✕.
2. Right-click the head of the column `date`, then **Change type**, then **Using locale**.
3. Choose the type **Date** and the locale **English (India)**.
4. Set `qty` to **Whole number** the normal way.

**Problem 2: spaces.** Some items are written with a space in front: " Tea" and not "Tea". You can hardly see it, and Power BI will not find a price for them.

1. Click the column `item`.
2. In the tab **Transform** choose **Format**, then **Trim**.

Then click **Close & Apply**.

| pandas | Power Query |
|---|---|
| `df["item"].str.strip()` | Format, Trim |
| `pd.to_datetime(..., format="%d/%m/%Y")` | Change type, Using locale |
| `df.drop_duplicates()` | Remove rows, Remove duplicates |
| `df.dropna(subset=["qty"])` | the filter arrow of the column, Remove empty |
| `df.merge(...)` | Merge queries |

> [!deeper] Why are the steps better than repairing the file by hand?
> If you repair the file in a text editor, nobody knows what you changed, and next month you do it all again. The steps are a recipe. Another person can read them, and they work on the next file too. Click on any step, and you see the table exactly as it was at that moment.

**Check:** the table `sales` must have 1,982 rows. You see the number at the bottom of the table view.

> [!mistake]
> Removing duplicates in `sales` by the column `bill`. One bill has several rows, one for each item. You would throw away real sales.

> [!ivlothaan]
> Dates with the right locale, texts trimmed, numbers as numbers. The steps repeat themselves next month.

### Lab 31.3 — Connect the Tables

Open the **Model view** (the icon with three boxes on the left). Now draw two lines with the mouse:

- from `items[item]` to `sales[item]`
- from `customers[customer]` to `sales[customer]`

At each line you should see **1** at the small table and `*` at `sales`. One tea on the menu, many teas in the sales. If you see a `*` on both sides, a key is in the small table twice. You know this problem from Lab 28.2B.

```text
   items                    customers
  (1 per item)             (1 per customer)
        \                      /
         1                    1
          \                  /
           *                *
               sales
        (many rows of events)
```

This shape is called a **star schema**. The table with the events is in the middle, it is the **fact table**. The small tables around it describe the events, they are the **dimension tables**. A filter flows along the line, from the 1 to the `*`. If you click on "Drinks", the filter goes from `items` to `sales`, and only drinks are left.

> [!mistake]
> - Connecting everything with everything. Two paths between the same tables confuse Power BI and you. Small tables go to the middle, and not to each other.
> - Setting the filter direction to **Both** to make a visual work. It often gives surprising totals. Keep **Single** until you have a clear reason.

> [!ivlothaan]
> Events in the middle, descriptions around them, 1 on the outside and `*` in the middle.

### Lab 31.4 — Measures: Teach It to Calculate

A **measure** is a calculation with a name. You write it once, and it gives the right number for every filter: for the year, for drinks, for Adyar. The language is called **DAX**.

Right-click the table `sales`, choose **New measure** and type:

```dax
Revenue = SUMX(sales, sales[qty] * RELATED(items[price]))
```

Read it from the inside to the outside: go through every row of `sales`, take the quantity times the price from the menu, and add it all up. `RELATED` walks along the line to `items`, like a join.

To see the number, click the **Card** visual and tick `Revenue`.

**Check:** the card must show **₹75,907**. If it shows ₹75,254, the items with a space in front have no price. Go back to Lab 31.2 and add the Trim step.

Now add these. Each line is one measure of its own:

```dax
Bills = DISTINCTCOUNT(sales[bill])

Average bill = DIVIDE([Revenue], [Bills])

Profit = SUMX(sales, sales[qty] * (RELATED(items[price]) - RELATED(items[cost])))

Profit margin = DIVIDE([Profit], [Revenue])
```

| Measure | You must see |
|---|---|
| Bills | 1,167 |
| Average bill | ₹65.04 |
| Profit | ₹40,800 |
| Profit margin | 53.7% (choose the format Percentage) |

**CALCULATE changes the filter.** "How much of it came from drinks?"

```dax
Drinks revenue = CALCULATE([Revenue], items[category] = "Drinks")

Share of total = DIVIDE([Revenue], CALCULATE([Revenue], REMOVEFILTERS(items)))
```

`CALCULATE` means: calculate this, but with another filter. The first measure looks only at drinks: ₹47,415. In the second one, `REMOVEFILTERS` takes the item filter away, so below the line stands the total of all items. Put `category` and `Share of total` into a table visual, and you see 62.5% for drinks.

**Check the same numbers with Python.** This is a good habit at work too. When two ways give the same number, you can trust it.

```python
import pandas as pd

sales = pd.DataFrame({"bill": ["B1", "B1", "B2", "B3"], "item": ["Tea", "Vada", "Tea", "Juice"], "qty": [2, 1, 1, 1]})
items = pd.DataFrame({"item": ["Tea", "Vada", "Juice"], "category": ["Drinks", "Snacks", "Drinks"], "price": [15, 20, 40]})

df = sales.merge(items, on="item", how="left", validate="many_to_one")
df["amount"] = df["qty"] * df["price"]                       # SUMX with RELATED
revenue = df["amount"].sum()
bills = df["bill"].nunique()                                 # DISTINCTCOUNT
drinks = df.loc[df["category"] == "Drinks", "amount"].sum()  # CALCULATE with a filter
print("Revenue", revenue, "| Bills", bills, "| Average bill", round(revenue / bills, 2))
print("Share of drinks", round(drinks / revenue * 100, 1), "%")
```

> [!deeper] Measure or calculated column?
> A **calculated column** is worked out once for each row and saved in the table, like `df["amount"]`. A **measure** is worked out in the moment when somebody looks at it, with the filters that are active then.
> Test it with the average bill. If you save an average for each row and then add them up, you get nonsense. A measure calculates total money ÷ total bills again for each filter. Rule: something to **filter or group by**, such as "big bill yes/no", is a column. Something to **show as a number** is a measure.

> [!mistake]
> - Dragging `qty` into a visual and trusting the automatic "Sum of qty". Power BI also adds up things that make no sense, such as prices. Write your own measures.
> - Using `/` to divide. If the lower number is empty, you see "Infinity" or "NaN" in the report. `DIVIDE` leaves the field empty.
> - Counting rows as bills. `COUNTROWS(sales)` gives 1,982, but there are only 1,167 bills.

> [!ivlothaan]
> A measure is one calculation that listens to every filter. `CALCULATE` lets you change the filter.

**→ Challenge: Dashboard Numbers**

**→ Challenge: Share of the Total**

### Lab 31.5 — Better Than Last Month?

To compare months, Power BI needs a table with **every** day of the year, also the days without sales. In the tab **Modeling** choose **New table**:

```dax
Dates = ADDCOLUMNS(
    CALENDAR(DATE(2025, 1, 1), DATE(2025, 12, 31)),
    "Month", FORMAT([Date], "MMM"),
    "Month number", MONTH([Date]),
    "Weekday", FORMAT([Date], "dddd")
)
```

Then do three small things:

1. In the Model view, connect `Dates[Date]` with `sales[date]`.
2. Right-click the table `Dates` and choose **Mark as date table**, with the column `Date`.
3. Click the column `Month`, then **Sort by column**, then `Month number`. Without this step, April comes first, because Power BI sorts by the alphabet.

Now the measures:

```dax
Revenue last month = CALCULATE([Revenue], DATEADD(Dates[Date], -1, MONTH))

Growth = DIVIDE([Revenue] - [Revenue last month], [Revenue last month])
```

Put `Month`, `Revenue`, `Revenue last month` and `Growth` into a table visual.

**Check:**

| Month | Revenue | Growth |
|---|---|---|
| Sep | ₹6,305 | |
| Oct | ₹8,466 | 34.3% |
| Nov | ₹6,733 | −20.5% |

The growth of January is empty. That is correct, because the file has no December 2024.

> [!mistake]
> - Using the month from `sales` in the visual and not the one from `Dates`. `DATEADD` then finds no month before, and the column stays empty.
> - Reading "November −20.5%" as a disaster. First ask: how many days did the month have, how many weekends, and was October a special month? You know these questions from Lab 28.3C.

> [!ivlothaan]
> One table with every day, marked as the date table. Then `DATEADD` moves the calendar, and `DIVIDE` gives the growth.

### Lab 31.6 — Build the Page

A dashboard is not a wall of charts. It answers the questions of **one** person. Write these questions on paper first:

| The partner asks | Visual |
|---|---|
| How are we doing? | 4 cards on top: Revenue, Growth, Bills, Average bill |
| Is it getting better? | line chart: `Dates[Month]` and Revenue |
| What sells? | bar chart: `item` and Revenue, biggest on top |
| Where do our guests live? | bar chart: `area` and Revenue |
| And only for ...? | slicers: `category` and `Month` |

```text
+-----------+-----------+-----------+-----------+
|  Revenue  |  Growth   |   Bills   | Avg. bill |
+-----------+-----------+-----------+-----------+
|  Revenue per month (line)         | Slicers:  |
|                                   | category  |
|                                   | month     |
+-----------------------+-----------+-----------+
|  Revenue per item     |  Revenue per area     |
+-----------------------+-----------------------+
```

**Check:** Coffee is the best item with ₹20,925, before Tea with ₹16,650. Adyar is the best area with ₹28,546.

**There is a bar called (Blank), with ₹1,590.** What is that? Some sales belong to customer `C99`, and C99 is not in the list of customers. Power BI does not throw these sales away. It shows them under (Blank). This is the same as `how="left"` in pandas. Do not hide the bar. Tell Kavi: "₹1,590 comes from a customer who is not in our list. Who is C99?"

**Make it easy to read:**

- Give every chart a title that says the answer: "Coffee and tea bring half of the money", and not "Revenue by item".
- One colour for everything, and a second colour only for the one thing that matters.
- Numbers without decimals: ₹75,907, not ₹75,907.00.
- Test it: give the page to a friend and ask "Which month was the best?" If it takes longer than five seconds, make it simpler.

> [!mistake]
> - Ten visuals on one page. Nobody knows where to look. Five to seven are enough.
> - A pie chart with six items. Use bars (Lab 29.2).
> - A card with "₹8,466" and nothing next to it. Is it good or bad? Put the growth beside it.

> [!ivlothaan]
> First the questions, then the visuals. The most important number stands at the top left.

> [!try]
> Click on "Juice" in the bar chart. All the other visuals change with it. In which months does juice sell best, and what could Kavi do with that?

### Lab 31.7 — On Your Own: From Dashboard to Decision

Now without steps. The partner writes you this message:

> "I want to close the kadai on one day of the week, so we can rest. Which day costs us the least? And should we take one item off the menu? Send me one page. I have two minutes."

Work like an analyst:

1. Cut the message into questions. Which measures do you need?
2. Build a **second page** in your report for this message only.
3. Write the answer in three sentences on top of the page: what, so what, now what (Lab 28.5C).
4. Say one thing that the data **cannot** tell. For example, would the guests of the closed day come on another day?
5. Check your two most important numbers with pandas and the CSV files.

<details>
<summary>Check your numbers after you finish</summary>

The weekday with the lowest revenue is Monday with ₹9,398, and the next one is only ₹240 higher. So the gap is small, and you should say so. The item with the lowest revenue is Bun with ₹4,212. It also brings the lowest profit, ₹1,755. But look at the bills too: how many guests buy it together with something else? If they come because of it, you lose more than one item.

</details>

**Put it into your portfolio.** A company wants to see your work, not a certificate.

- Save the file as `kavi-kadai.pbix` and export the page as a PDF (**File**, **Export**, **Export to PDF**). Everybody can open a PDF.
- Put both on GitHub with a short README: the question, the data, what you cleaned, the answer, and what you are not sure about.
- Write there that the data is practice data. Never present it as the numbers of a real company.
- Publishing online with **Publish** needs a work or school account. A Gmail address does not work. For learning, the file and the PDF are enough.

**Questions they may ask you in an interview about this page:**

| Question | Where you learned it |
|---|---|
| What is the difference between a measure and a calculated column? | 31.4 |
| Why did you use a star schema? | 31.3 |
| Your total is different from the finance team's. What do you check first? | 27.1B, 28.2B |
| What does CALCULATE do? | 31.4 |
| How do you know that your numbers are right? | 31.4, the check with Python |
| What would you do with more time? | your own answer |

Say the answers out loud, in your own words, with Kavi's kadai as the example. If you get stuck, go back to that lab.

**→ Challenge: Chapter 31 Knowledge Check — Power BI**
