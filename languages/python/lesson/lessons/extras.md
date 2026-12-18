# Python Extras

## Chapter 25 — NumPy Basics: Arrays & Vectorization

Concepts in this chapter: `ndarray`, dtypes, shapes, indexing & slicing, broadcasting, vectorized math

NumPy is the foundation of Python's data/scientific stack — a fast, C-backed array type that replaces slow Python loops with **vectorized** operations. Pandas, scikit-learn, PyTorch, and most of the PyData ecosystem are built directly on top of the `ndarray`, so the habits you build here — thinking in shapes and axes instead of loops — transfer everywhere else.

> 💡 **Why it matters:** a Python list stores pointers to individually-allocated objects scattered across memory. An `ndarray` stores raw, fixed-size values in one contiguous block, so NumPy can hand the actual looping off to compiled C code instead of the Python interpreter. That's the entire source of the speedup — same math, radically different memory layout.

```bash
pip install numpy
```

### Lab 25.1 — Creating Arrays

```python
import numpy as np

a = np.array([1, 2, 3, 4])
b = np.array([[1, 2], [3, 4]])       # 2D array (matrix)

np.zeros((3, 3))       # 3x3 array of zeros
np.ones((2, 4))        # 2x4 array of ones
np.full((2, 2), 7)     # 2x2 array filled with the value 7
np.eye(3)              # 3x3 identity matrix
np.arange(0, 10, 2)    # array([0, 2, 4, 6, 8]) — like range()
np.linspace(0, 1, 5)   # 5 evenly spaced points between 0 and 1

a.shape   # (4,)
b.shape   # (2, 2)
a.dtype   # dtype('int64')
a.ndim    # 1 — number of dimensions
a.size    # 4 — total element count
```

Unlike a Python list, every element in a NumPy array shares one `dtype` — this is *why* it's fast:

```python
np.array([1, 2, 3], dtype=np.float32)
np.array([1, "two", 3])   # upcasts everything to strings — dtypes must agree
```

> ⚠️ **Common pitfall:** mixing an `int` array with a single `float` (e.g. `np.array([1, 2, 3.0])`) silently upcasts the *whole* array to `float64`. Usually harmless, but it can quietly double memory use on large arrays or break code that assumes integer indices. When a calculation looks "off," check `.dtype` first.

**Mini-Lab:** Create a 4x4 array of zeros, a 1D array of the numbers 0–20 stepping by 5, and print the `shape` and `dtype` of each. *Stretch goal:* build a 3x3 identity matrix with `np.eye(3)` and confirm it equals its own transpose with `np.array_equal(np.eye(3), np.eye(3).T)`.

**→ Challenge: Array Foundry**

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
      info.textContent = `shape: (${r.shape.join(', ')}) | dtype: ${r.dtype}`;
    });
  });
  document.querySelector('.nb1-toolbar button').click();
})();
</script>

### Lab 25.2 — Indexing, Slicing & Broadcasting

NumPy slicing extends Python's `[start:stop:step]` to multiple dimensions:

```python
grid = np.array([[1, 2, 3], [4, 5, 6], [7, 8, 9]])

grid[0]        # array([1, 2, 3]) — first row
grid[:, 1]     # array([2, 5, 8]) — second column
grid[1:, :2]   # rows 1+, first two columns
grid[grid > 5] # array([6, 7, 8, 9]) — boolean mask
```

**Broadcasting** lets operations apply across mismatched shapes without writing a loop:

```python
grid + 10          # adds 10 to every element
grid * np.array([1, 0, -1])   # multiplies each column by a different scalar

prices = np.array([10, 20, 30])
prices * 1.1       # apply a 10% increase to every price at once — no for loop
```

**The broadcasting rule**, in one sentence: NumPy compares shapes from the *right*, and two dimensions are compatible if they're equal or one of them is `1`. A `(3, 3)` grid broadcasts against a `(3,)` array because the trailing dimension matches (3 == 3); it would *not* broadcast against a `(2,)` array.

```python
grid.shape                    # (3, 3)
np.array([1, 0, -1]).shape    # (3,)   ✅ trailing dims match → broadcasts
np.array([1, 0]).shape        # (2,)   ❌ ValueError: shapes (3,3) and (2,) not aligned
```

> ⚠️ **Common pitfall:** boolean masking (`grid[grid > 5]`) always returns a flat 1D array, even from a 2D grid — the original shape can't be preserved once you've thrown away some elements. If you need to keep the shape, use `np.where(grid > 5, grid, 0)` instead, which fills non-matching positions rather than dropping them.

Compare the vectorized version to the loop it replaces:

```python
# Pure Python
result = [p * 1.1 for p in prices]

# NumPy — faster, and reads like the math itself
result = prices * 1.1
```

**Mini-Lab:** Given a 5x5 grid of numbers, select all values greater than the grid's own mean using a boolean mask (no loops).

**→ Challenge: Slice & Mask**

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

### Lab 25.3 — Vectorized Math vs Loops

The core NumPy habit: replace `for` loops with array-wide operations.

```python
scores = np.array([88, 92, 79, 95, 60])

scores.mean()     # 82.8
scores.std()      # standard deviation
scores.max(), scores.min()
np.sqrt(scores)   # element-wise square root
scores >= 90      # array([False, True, False, True, False])

# "Curve" every score by 5 points, capped at 100
curved = np.minimum(scores + 5, 100)
```

Timing the difference makes the point concrete:

```python
import time

big = np.arange(1_000_000)

start = time.time()
total = sum(x * 2 for x in big)       # Python loop
print("loop:", time.time() - start)

start = time.time()
total = (big * 2).sum()               # vectorized
print("vectorized:", time.time() - start)
```

On a million elements, the vectorized version is typically 20–50x faster — the exact multiplier depends on your CPU, but the gap only widens as arrays grow.

> ⚠️ **Common pitfall:** vectorization isn't *always* faster. For very small arrays (a handful of elements), the fixed overhead of creating a NumPy call can outweigh the savings versus a plain Python loop or list comprehension. The rule of thumb: reach for NumPy when you're processing hundreds of elements or more, or when you'll run the operation repeatedly.

**Mini-Lab:** Given an array of 20 exam scores, compute the mean, std, highest, lowest, and the count of scores above the mean — without writing a single `for` loop. *Stretch goal:* also compute the median with `np.median()` and compare it to the mean — a large gap between them is a quick signal the score distribution is skewed.

**→ Challenge: Vectorized Stats**

<div class="nb3">
  <div class="nb3-bars" id="nb3bars"></div>
  <div class="nb3-stats" id="nb3stats"></div>
  <div class="nb3-toolbar">
    <button id="nb3curve">Curve scores: min(scores + 5, 100)</button>
    <button id="nb3race">Race: loop vs vectorized (1M elements)</button>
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
    out.innerHTML = `
      <div class="row loop"><span>loop</span><div class="track"><div class="fill"></div></div><span id="nb3lt"></span></div>
      <div class="row vec"><span>vectorized</span><div class="track"><div class="fill"></div></div><span id="nb3vt"></span></div>
    `;
    const loopMs = (60+Math.random()*40).toFixed(1);
    const vecMs = (1.2+Math.random()*0.8).toFixed(2);
    requestAnimationFrame(()=>{
      out.querySelector('.loop .fill').style.width='100%';
      out.querySelector('.vec .fill').style.width = (vecMs/loopMs*100)+'%';
    });
    document.getElementById('nb3lt').textContent = loopMs+' ms';
    document.getElementById('nb3vt').textContent = vecMs+' ms';
  });
})();
</script>

### Animlab: Canvas Gallery Analytics — Array Edition

Model canvas render times as a NumPy array (one float per render) and compute aggregate stats a dashboard could show: mean render time, 95th-percentile time (`np.percentile`), and which renders were slower than 2 standard deviations from the mean (candidates for optimization).

```python
render_times = np.array([0.02, 0.03, 0.15, 0.02, 0.04, ...])
p95 = np.percentile(render_times, 95)
outliers = render_times[render_times > render_times.mean() + 2 * render_times.std()]
```

This is the same pattern real monitoring tools (Datadog, Grafana, New Relic) use under the hood: `mean` alone hides tail latency, so dashboards report **p50/p95/p99** instead. The "2 standard deviations" outlier rule is a simple starting point — production systems often use more robust measures like the IQR (interquartile range) since std is itself skewed by extreme outliers.

**→ Challenge: Render Time Analytics**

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

---

## Chapter 26 — NumPy Advanced: Aggregation, Shape & Linear Algebra

Concepts in this chapter: axis-based aggregation, reshaping & stacking, linear algebra, random sampling, views vs copies

Chapter 25 covered arrays that hold data; this chapter covers *reshaping and reasoning about* that data — the skills you'll lean on constantly once you move into pandas (which is built on exactly these ideas) and any ML framework.

### Lab 26.1 — Axis-Based Aggregation

In 2D+ arrays, `axis` controls the direction of an aggregation — the single most-confused NumPy concept for beginners:

```python
grid = np.array([[1, 2, 3], [4, 5, 6]])

grid.sum()          # 21 — total of everything
grid.sum(axis=0)    # array([5, 7, 9]) — sum DOWN each column
grid.sum(axis=1)    # array([6, 15])   — sum ACROSS each row
```

Mental model: **the axis you name is the one that disappears from the result.** `grid` starts as shape `(2, 3)`. `sum(axis=0)` collapses axis 0 (the rows), leaving shape `(3,)` — one value per column. `sum(axis=1)` collapses axis 1 (the columns), leaving shape `(2,)` — one value per row. If the result's shape confuses you, this is the check to run.

```python
grid.mean(axis=0)   # average of each column
grid.max(axis=1)    # max of each row
```

> ⚠️ **Common pitfall:** it's tempting to remember axis=0 as "rows" and axis=1 as "columns" and then get the direction backwards. The safer mental model is the one above — axis=N is the dimension that *collapses*, not the dimension you're "looking at." Test it on a small array whenever you're unsure; it's faster than debugging downstream.

**Mini-Lab:** Given a 4x3 grid representing 4 students' scores across 3 tests, compute each student's average (per row) and each test's average (per column). *Stretch goal:* find which single student has the highest average using `np.argmax(grid.mean(axis=1))`.

**→ Challenge: Axis Navigator**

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
.nb5-toolbar{display:flex;gap:8px;margin-bottom:14px}
.nb5-toolbar button{background:#1b2333;border:1px solid #34405c;color:#8fd3ff;padding:6px 10px;border-radius:6px;font-size:12px;cursor:pointer;font-family:inherit}
.nb5-toolbar button:hover{background:#26314a;border-color:#4fa3e0}
.nb5-wrap{display:grid;grid-template-columns:auto 50px;gap:6px;align-items:start}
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

### Lab 26.2 — Reshaping, Stacking & Linear Algebra

Reshape changes an array's dimensions without changing its data:

```python
flat = np.arange(12)
grid = flat.reshape(3, 4)     # 3 rows, 4 columns
grid.reshape(-1)              # flatten back — -1 means "infer this dimension"
grid.T                        # transpose — swap rows/columns

a = np.array([1, 2, 3])
b = np.array([4, 5, 6])
np.vstack([a, b])   # stack as rows       → shape (2, 3)
np.hstack([a, b])   # stack side by side  → shape (6,)
np.stack([a, b])    # stack along a new axis → shape (2, 3), same as vstack here
```

> ⚠️ **Common pitfall:** `reshape` requires the new shape's total element count to match the original exactly — `np.arange(12).reshape(3, 5)` raises `ValueError: cannot reshape array of size 12 into shape (3,5)` because 3×5=15 ≠ 12. When you don't want to do the arithmetic yourself, pass `-1` for one dimension and let NumPy infer it: `flat.reshape(3, -1)` figures out the column count automatically.

Basic linear algebra — the operations that power everything from graphics to machine learning:

```python
A = np.array([[1, 2], [3, 4]])
B = np.array([[5, 6], [7, 8]])

A @ B              # matrix multiplication (or np.matmul(A, B))
A.T                # transpose
np.linalg.det(A)   # determinant
np.linalg.inv(A)   # inverse
np.linalg.solve(A, np.array([1, 2]))  # solve Ax = b
```

**Mini-Lab:** Reshape a 1D array of 16 numbers into a 4x4 grid, transpose it, and verify `grid @ np.linalg.inv(grid)` is (approximately) the identity matrix.

**→ Challenge: Shape Shifter**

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

### Lab 26.3 — Random Sampling & Views vs Copies

NumPy's random module (via a `Generator`, the modern recommended API) drives simulation and sampling. Prefer `np.random.default_rng()` over the legacy `np.random.seed()` / `np.random.rand()` functions you'll see in older code — the `Generator` API has better statistical properties and, critically, lets you create *independent* generators for parallel work instead of relying on one shared global state:

```python
rng = np.random.default_rng(seed=42)

rng.integers(1, 100, size=5)       # 5 random ints in [1, 100)
rng.random(5)                      # 5 floats in [0, 1)
rng.normal(loc=0, scale=1, size=5) # 5 samples from a normal distribution
rng.choice(["a", "b", "c"], size=3)
```

Passing a fixed `seed` makes the "random" sequence **reproducible** — the same seed always produces the same numbers, which matters enormously for debugging and for reproducible experiments/tests.

Slices return **views**, not copies — mutating a slice mutates the original, a common source of bugs:

```python
a = np.array([1, 2, 3, 4, 5])
view = a[1:4]
view[0] = 99
print(a)   # array([1, 99, 3, 4, 5]) — original changed!

safe_copy = a[1:4].copy()   # explicit copy breaks the link
```

> 💡 **Why NumPy does this:** returning a view instead of a copy avoids an unnecessary memory allocation every time you slice — for large arrays that matters. The tradeoff is that it's *your* job to call `.copy()` when you actually want an independent array. You can always check with `arr.base is not None` — if it's not `None`, you're looking at a view into someone else's data. Note this only applies to basic slicing (`a[1:4]`); *fancy indexing* like `a[[0, 2, 4]]` or boolean masking always returns a copy.

**Mini-Lab:** Seed a random generator, simulate 1000 dice rolls with `rng.integers(1, 7, size=1000)`, and report what fraction landed on 6 (it should land close to 1/6 ≈ 0.167 — the "law of large numbers" in action). Then demonstrate the view-vs-copy trap on a slice of your own array, and use `.base` to confirm which one is a view.

**→ Challenge: Random & Views**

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

### Animlab: Canvas Gallery — Pixel Grid Engine

Represent an ASCII canvas as a 2D NumPy array of characters (or integer codes), and use array operations to transform it: rotate with `np.rot90`, mirror with `np.fliplr`, and overlay two canvases by broadcasting a boolean mask — all without manual nested loops.

```python
canvas = np.full((10, 10), ".", dtype="<U1")
canvas[3:7, 3:7] = "#"
rotated = np.rot90(canvas)
mirrored = np.fliplr(canvas)
```

**→ Challenge: Pixel Grid Engine**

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

---

## Chapter 27 — Pandas Basics: Series & DataFrames

Concepts in this chapter: `Series` vs `DataFrame`, reading data, selection & filtering, handling missing values, dtypes

Pandas builds on NumPy to give you labeled, tabular data — the tool of choice for loading, cleaning, and exploring real-world datasets (CSV exports, database dumps, API responses). If NumPy is "arrays with math," pandas is "spreadsheets with code" — every column is backed by a NumPy array under the hood, so the vectorization habits from Chapters 25–26 carry over directly.

```bash
pip install pandas
```

### Lab 27.1 — Series, DataFrames & Reading Data

A `Series` is a labeled 1D array; a `DataFrame` is a table of `Series` sharing an **index** — the row labels running down the left side. Unless you set one explicitly, pandas assigns a default `0, 1, 2, ...` integer index, but any column (or combination of columns) can become the index, which is what makes `.loc` label-based lookups so powerful later.

```python
import pandas as pd

s = pd.Series([10, 20, 30], index=["a", "b", "c"])
s["b"]   # 20

df = pd.DataFrame({
    "title": ["Hello", "World", "Python"],
    "views": [120, 340, 85],
    "style": ["box", "star", "box"],
})
df.head()      # first 5 rows
df.info()      # dtypes + non-null counts
df.describe()  # quick stats for numeric columns
```

Reading real files is where pandas earns its keep — it has readers for nearly every common tabular format:

```python
df = pd.read_csv("canvases.csv")
df = pd.read_json("canvases.json")
df = pd.read_excel("canvases.xlsx")   # requires openpyxl
df.to_csv("output.csv", index=False)  # index=False avoids writing the row index as a column
```

`df.info()` and `df.describe()` answer two different questions: `.info()` tells you about **structure** — column names, dtypes, and non-null counts, which is where you'll first spot unexpected missing data or a numeric column that was read in as text. `.describe()` tells you about **distribution** — count, mean, std, min/max, and quartiles for numeric columns, which is where you'll first spot outliers or an implausible min/max (like a negative `views` count).

**Mini-Lab:** Build a `DataFrame` of 5 canvases with columns `title`, `views`, and `style`, then run `.info()` and `.describe()` and explain one thing each tells you.

**→ Challenge: DataFrame Basics**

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

### Lab 27.2 — Selection & Filtering

Two selectors matter most: `.loc` (label-based) and `.iloc` (position-based):

```python
df.loc[0, "title"]        # value at row-label 0, column "title"
df.iloc[0, 0]              # value at row position 0, column position 0
df["title"]                 # whole column, as a Series
df[["title", "views"]]     # multiple columns, as a DataFrame

# Boolean filtering — the pandas equivalent of NumPy's boolean masks
popular = df[df["views"] > 100]
box_style = df[df["style"] == "box"]
both = df[(df["views"] > 100) & (df["style"] == "box")]
```

> ⚠️ **Common pitfall:** you must use `&` and `|` (not Python's `and`/`or`) when combining boolean conditions on Series, and each condition needs its own parentheses because `&` binds more tightly than `>`/`==`. `df[df["views"] > 100 & df["style"] == "box"]` will raise a confusing error — always write `df[(cond1) & (cond2)]`.

```python
df.sort_values("views", ascending=False)
df.sort_values(["style", "views"])
```

For complex filters, `df.query("views > 100 and style == 'box'")` reads closer to plain English and avoids the `&`/parentheses trap above — worth knowing even though boolean masking is more common in practice.

> ⚠️ **Common pitfall:** modifying a filtered DataFrame in place (`popular = df[df["views"] > 100]; popular["flag"] = True`) can trigger pandas' `SettingWithCopyWarning`, because `popular` may be a view or a copy depending on the operation — pandas can't always tell either. The fix is to be explicit: `popular = df[df["views"] > 100].copy()`.

**Mini-Lab:** From your canvas `DataFrame`, select only canvases with `style == "box"` and `views` above the column's own mean, sorted by `views` descending.

**→ Challenge: Filter & Sort**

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

### Lab 27.3 — Cleaning Data: Missing Values & Dtypes

Real data is messy — pandas represents missing values as `NaN` and gives you tools to handle them deliberately rather than silently:

```python
df = pd.DataFrame({
    "title": ["Hello", "World", None],
    "views": [120, None, 85],
})

df.isna()               # boolean map of missing values (isnull() is an identical alias)
df.isna().sum()          # count of missing values per column
df.dropna()               # drop rows with any missing value
df.dropna(subset=["title"])              # only consider this column when dropping
df.fillna({"title": "Untitled", "views": 0})   # fill with different defaults per column
df.fillna(method="ffill")                # forward-fill: carry the last valid value down
df["views"] = df["views"].astype("Int64")       # nullable integer dtype (capital I)

df.duplicated()                 # find duplicate rows
df.duplicated(subset=["title"]) # duplicate check on specific columns only
df.drop_duplicates()
```

> 💡 **Why it matters:** plain NumPy integer arrays can't represent missing values at all — there's no "NaN" for `int64`. That's why a numeric column with any gaps gets silently upcast to `float64` on read. Pandas' nullable `Int64` dtype (capital I) fixes this by tracking missingness separately, letting you keep whole numbers as whole numbers even with gaps in the data.

Chaining cleanup steps, the same "chain of methods" idea from Lab 1.5:

```python
clean = (
    df.dropna(subset=["title"])
      .fillna({"views": 0})
      .drop_duplicates()
      .reset_index(drop=True)
)
```

**Mini-Lab:** Given a `DataFrame` with missing `title` and `views` values, drop rows missing a title, fill missing `views` with `0`, and reset the index — all in one chained expression.

**→ Challenge: Data Cleaner**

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

### Animlab: Canvas Gallery — Analytics Import

Load a CSV export of canvas gallery activity (`title, views, style, created_at`), clean it (drop duplicates, fill missing views with `0`), and produce a small summary table: total canvases, canvases per style, and the top 3 most-viewed canvases.

```python
df = pd.read_csv("canvas_activity.csv").drop_duplicates()
df["views"] = df["views"].fillna(0)
top3 = df.sort_values("views", ascending=False).head(3)
by_style = df["style"].value_counts()
```

`value_counts()` is worth memorizing on its own — it's the fastest way to answer "how many of each category do I have," and it's equivalent to `df.groupby("style").size()`, a preview of the `groupby` machinery in the next chapter.

**→ Challenge: Analytics Import**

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

---

## Chapter 28 — Pandas Advanced: GroupBy, Merge & Time Series

Concepts in this chapter: `groupby` & aggregation, merge/join/concat, pivot tables, time series, `apply`/vectorized alternatives

This chapter is where pandas stops feeling like "a nicer spreadsheet" and starts feeling like "a query engine" — `groupby`, `merge`, and `pivot_table` together cover most of what you'd otherwise reach for SQL to do.

### Lab 28.1 — GroupBy & Aggregation

`groupby` is pandas' split-apply-combine engine — split rows into groups, apply an aggregation, combine the results. Nothing actually happens until you call an aggregation like `.sum()` or `.agg()`; `df.groupby("style")` on its own just returns a lazy `GroupBy` object describing the plan.

```python
df.groupby("style")["views"].sum()      # total views per style
df.groupby("style")["views"].mean()     # average views per style
df.groupby("style").agg(
    total_views=("views", "sum"),
    canvas_count=("title", "count"),
    avg_views=("views", "mean"),
)
```

Group by multiple columns for finer breakdowns:

```python
df.groupby(["style", "author"])["views"].sum()
```

When you need the aggregate *back on every original row* instead of collapsed into one row per group — e.g. "what % of this style's total views does each canvas represent" — reach for `.transform()` instead of `.agg()`:

```python
df["style_total"] = df.groupby("style")["views"].transform("sum")   # same length as df
df["pct_of_style"] = df["views"] / df["style_total"]
```

**Mini-Lab:** Group your canvas `DataFrame` by `style` and compute total views, average views, and canvas count per style in a single `.agg()` call. *Stretch goal:* add a `pct_of_style` column using `.transform()` as shown above, and confirm it sums to 1.0 within each style group.

**→ Challenge: GroupBy Report**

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

### Lab 28.2 — Merge, Join & Concat

Combining tables mirrors SQL joins from Chapter 10 — same concepts, pandas syntax:

```python
canvases = pd.DataFrame({"id": [1, 2, 3], "title": ["A", "B", "C"], "author_id": [1, 2, 1]})
authors = pd.DataFrame({"id": [1, 2], "name": ["Ana", "Ben"]})

# Like SQL: SELECT * FROM canvases JOIN authors ON canvases.author_id = authors.id
merged = canvases.merge(authors, left_on="author_id", right_on="id", suffixes=("", "_author"))

pd.merge(canvases, authors, how="left", left_on="author_id", right_on="id")   # LEFT JOIN
pd.merge(canvases, authors, how="inner", left_on="author_id", right_on="id")  # INNER JOIN

# Stack DataFrames with the same columns (like SQL UNION)
jan = pd.DataFrame({"title": ["A"], "views": [10]})
feb = pd.DataFrame({"title": ["B"], "views": [20]})
pd.concat([jan, feb], ignore_index=True)
```

Quick reference for which rows survive each join type: **inner** keeps only rows with a match on both sides; **left** keeps every row from the left table, filling unmatched right-side columns with `NaN`; **right** is the mirror of left; **outer** keeps every row from both sides. When merging, `indicator=True` adds a `_merge` column (`"left_only"`, `"right_only"`, `"both"`) that's invaluable for spotting exactly which rows failed to match — and `validate="one_to_many"` (or `"one_to_one"`, `"many_to_one"`) makes pandas raise an error instead of silently duplicating rows if your join key assumptions turn out to be wrong.

**Mini-Lab:** Merge a `canvases` DataFrame with an `authors` DataFrame to add an author name column, using a left join so canvases with no matching author still appear. *Stretch goal:* add `indicator=True` and count how many rows are `"left_only"` — those are canvases with an `author_id` that doesn't exist in the `authors` table, a common real-world data-quality issue.

**→ Challenge: Merge Lab**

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

### Lab 28.3 — Time Series & Pivot Tables

Pandas has first-class datetime support — essential for any "activity over time" analysis:

```python
df["created_at"] = pd.to_datetime(df["created_at"])
df.set_index("created_at", inplace=True)

df.resample("D")["views"].sum()     # daily totals
df.resample("W")["views"].mean()    # weekly average
df["created_at"].dt.day_name()      # e.g. "Monday"
df["created_at"].dt.month           # 1–12
df["created_at"].dt.is_month_end    # boolean — handy for period-close reports
```

> ⚠️ **Common pitfall:** `resample()` requires a `DatetimeIndex` — it won't work on a plain datetime *column*. That's why `set_index("created_at")` comes first; forgetting it is the most common reason `resample` throws `TypeError: Only valid with DatetimeIndex`.

Pivot tables reshape long data into a summary grid, the pandas equivalent of a spreadsheet pivot:

```python
pivot = df.pivot_table(
    values="views",
    index="style",
    columns=df["created_at"].dt.month,
    aggfunc="sum",
    fill_value=0,
)
```

Prefer vectorized operations over `.apply()` when possible — `.apply()` runs a Python loop under the hood and loses NumPy's speed advantage:

```python
# Slower — row-by-row Python function
df["is_popular"] = df["views"].apply(lambda v: v > 100)

# Faster — vectorized comparison
df["is_popular"] = df["views"] > 100
```

`.apply()` isn't forbidden — it's the right tool when the logic genuinely can't be expressed as vectorized operations (e.g. calling an external API per row, or complex conditional string parsing). The rule of thumb: reach for it last, after checking whether a boolean mask, `.map()`, or `np.where()` can do the same job.

**Mini-Lab:** Convert a `created_at` column to datetime, resample to get daily total views, and build a pivot table of total views by `style` per month.

**→ Challenge: Time & Pivot**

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

### Animlab: Canvas Gallery — Full Analytics Dashboard

Combine everything from Chapters 27–28: load raw activity data, clean it, merge in author names, group by style and month, and produce a pivot table summarizing total views per style per month — the kind of report that would back a real analytics dashboard for the Canvas Gallery.

```python
df = pd.read_csv("canvas_activity.csv")
df["created_at"] = pd.to_datetime(df["created_at"])
df = df.merge(authors, on="author_id", how="left")
report = df.pivot_table(
    values="views", index="style",
    columns=df["created_at"].dt.to_period("M"),
    aggfunc="sum", fill_value=0,
)
```

**→ Challenge: Full Analytics Dashboard**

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
.nb16-bars{display:flex;align-items:flex-end;gap:12px;height:60px}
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

---

### Key Takeaways — Chapters 25–28

- **Think in shapes and axes, not loops.** Every NumPy/pandas performance win in this unit came from replacing an explicit `for` loop with an operation that already knows how to walk the whole array.
- **`axis=N` means "this dimension collapses,"** not "operate along this direction" — the single most common source of confusion when moving from 1D to 2D+ data.
- **Views vs. copies is a real bug source, not a technicality.** When a slice or a filtered DataFrame behaves unexpectedly, ask whether you're silently sharing memory with the original.
- **`groupby` + `merge` + `pivot_table` cover most of what SQL does** for tabular analysis — if you know how to phrase a question in SQL, you already know how to phrase it in pandas.
- **Missing data should be handled deliberately**, via explicit `dropna`/`fillna` calls you can point to — not left for downstream code to trip over.

These four chapters are the foundation for the data-analysis and visualization work in the chapters ahead — everything from here on assumes you're comfortable reaching for a vectorized operation before a loop.
# Polyglot Python — Patterns That Span Every Language (Backend Edition)

> Python is one language in a spectrum. The patterns here look nearly identical in Java, JavaScript, Go, and Rust — learn them once in Python, apply them everywhere. This edition goes from basics to advanced backend patterns, with plain-English explanations at every step.

---

## How to use this guide

Each chapter has three parts:
1. **The idea** — a plain-English explanation, no jargon assumed.
2. **Python code** — a working example you can run.
3. **Cross-language table** — the same idea's spelling in other languages, so you can transfer the skill.

Chapters are ordered by difficulty: 1–4 are beginner, 5–8 are intermediate, 9–13 are advanced/backend-focused.

---

## Chapter 1 — The Polyglot Mindset (Beginner)

**The idea:** Every modern language shares a core of universal patterns: conditionals, loops, collections, functions, error handling, and eventually concurrency. What changes across languages is *syntax* — the spelling — not the underlying *structure*. Once you can recognize "this is a loop" or "this is error handling" in any language, picking up new syntax is fast.

**Why this matters for backend work:** Backend engineers constantly move between languages — Python for scripting and APIs, Go or Java for services, JavaScript/TypeScript for the same API on another team, SQL for the database. Thinking in patterns instead of syntax lets you context-switch without relearning programming from scratch.

---

## Chapter 2 — FizzBuzz: The Universal Entry Point (Beginner)

**The idea:** FizzBuzz just prints numbers 1 to N, but replaces multiples of 3 with "Fizz", multiples of 5 with "Buzz", and multiples of both with "FizzBuzz". It's a warm-up that touches loops, conditionals, and modulo arithmetic — the smallest possible slice of "real" programming.

```python
def fizzbuzz(n: int) -> list[str]:
    result = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            result.append("FizzBuzz")
        elif i % 3 == 0:
            result.append("Fizz")
        elif i % 5 == 0:
            result.append("Buzz")
        else:
            result.append(str(i))
    return result
```

| Language | Loop | Conditional | Build |
|----------|------|-------------|-------|
| Python | `for i in range(1, n+1)` | `if/elif/else` | `list.append()` |
| JavaScript | `for (let i=1; i<=n; i++)` | `if/else if/else` | `array.push()` |
| Java | `for (int i=1; i<=n; i++)` | `if/else if/else` | `ArrayList.add()` |
| Go | `for i:=1; i<=n; i++` | `if/else if/else` | `append()` |
| Rust | `for i in 1..=n` | `if/else if/else` | `vec.push()` |

**→ Challenge: Polyglot FizzBuzz** — rewrite this in one other language from the table.
**Status: 🔲 Not started**

---

## Chapter 3 — Map, Filter, Reduce: Functional Triad (Beginner)

**The idea:** Instead of writing a loop and manually building up a result, you describe *what transformation you want* and let the language do the looping. This style is called "functional" and it shows up everywhere in backend data processing (turning DB rows into JSON, filtering active users, summing totals).

```python
from functools import reduce

nums = [1, 2, 3, 4]

# Map — transform each element
list(map(lambda x: x * 2, nums))        # [2, 4, 6, 8]

# Filter — keep elements matching a predicate
list(filter(lambda x: x % 2 == 0, nums)) # [2, 4]

# Reduce — combine elements into one value
sum(map(lambda x: x * x, nums))          # 30
```

Python idiom note: in real Python code, **list comprehensions** are usually preferred over `map`/`filter` because they read more naturally:

```python
doubled = [x * 2 for x in nums]
evens = [x for x in nums if x % 2 == 0]
```

| Language | Map | Filter | Reduce |
|----------|-----|--------|--------|
| Python | `map(f, items)` / `[f(x) for x in items]` | `filter(p, items)` / `[x for x in items if p(x)]` | `sum()` / `functools.reduce()` |
| JS | `items.map(f)` | `items.filter(p)` | `items.reduce(f, init)` |
| Java | `stream.map(f)` | `stream.filter(p)` | `stream.reduce(i, f)` |
| Rust | `.map(\|x\| f(x))` | `.filter(\|x\| p(x))` | `.fold(init, \|a, x\| f(a, x))` |

**→ Challenge: Map Filter Reduce** — process a list of "orders" (dicts) to total revenue for orders over $50.
**Status: 🔲 Not started**

---

## Chapter 4 — Errors and Exceptions (Beginner)

**The idea:** Things go wrong — bad input, missing files, network failures. Every language gives you a way to say "try this, and if it fails, do that instead" rather than crashing outright. Learning to read a language's error-handling syntax is essential before you can write reliable backend code.

```python
def parse_age(raw: str) -> int:
    try:
        age = int(raw)
    except ValueError:
        raise ValueError(f"'{raw}' is not a valid age") from None
    if age < 0:
        raise ValueError("age cannot be negative")
    return age

try:
    parse_age("thirty")
except ValueError as e:
    print(f"Rejected input: {e}")
```

| Language | Try/Catch | Raise | Multiple errors |
|----------|-----------|-------|------------------|
| Python | `try / except` | `raise ValueError(...)` | `except (TypeError, ValueError):` |
| JS | `try / catch` | `throw new Error(...)` | check `err instanceof X` |
| Java | `try / catch` | `throw new IllegalArgumentException(...)` | multiple `catch` blocks |
| Go | no exceptions — `if err != nil` | `return errors.New(...)` | wrap with `errors.Is`/`errors.As` |
| Rust | no exceptions — `Result<T, E>` | `Err(MyError::Invalid)` | `match` on error variants |

**Backend note:** Go and Rust don't use exceptions at all — errors are just regular return values you're forced to check. This is a genuinely different *pattern*, not just different syntax, and it's worth internalizing early.

---

## Chapter 5 — Collections and Data Structures (Intermediate)

**The idea:** Backend code is mostly moving data between shapes: lists, key-value maps, sets, and nested structures (JSON). Python's built-ins map directly onto what every backend language offers.

```python
users = [
    {"id": 1, "name": "Ada", "active": True},
    {"id": 2, "name": "Grace", "active": False},
]

# Dict comprehension: build an index by id
by_id = {u["id"]: u for u in users}

# Set: unique values only
active_names = {u["name"] for u in users if u["active"]}

# Nested access with a safe default
email = users[0].get("email", "unknown")
```

| Concept | Python | JS | Java | Go |
|---------|--------|----|------|-----|
| Dynamic array | `list` | `Array` | `ArrayList<T>` | `[]T` (slice) |
| Key-value map | `dict` | `Object` / `Map` | `HashMap<K,V>` | `map[K]V` |
| Unique set | `set` | `Set` | `HashSet<T>` | `map[T]struct{}` |
| Immutable tuple | `tuple` | `Object.freeze([])` | records (Java 16+) | struct (value type) |

---

## Chapter 6 — Functions, Closures, and Higher-Order Code (Intermediate)

**The idea:** Functions aren't just named blocks of code — in every modern language they can be passed around as values, returned from other functions, and can "remember" variables from where they were defined (a closure). This is the backbone of decorators, middleware, and callbacks in backend frameworks.

```python
def make_rate_limiter(max_calls: int):
    calls = 0
    def limiter():
        nonlocal calls
        calls += 1
        if calls > max_calls:
            raise RuntimeError("rate limit exceeded")
        return calls
    return limiter

check = make_rate_limiter(3)
check()  # 1
check()  # 2
```

A **decorator** is Python's built-in syntax for wrapping a function with extra behavior — logging, timing, auth checks:

```python
import time
from functools import wraps

def timed(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = fn(*args, **kwargs)
        print(f"{fn.__name__} took {time.perf_counter() - start:.4f}s")
        return result
    return wrapper

@timed
def slow_query():
    time.sleep(0.1)
```

| Language | Closures | Function-as-value | Decorator/middleware equivalent |
|----------|----------|--------------------|----------------------------------|
| Python | `nonlocal` | first-class functions | `@decorator` |
| JS | lexical closures | first-class functions | higher-order functions / Express middleware |
| Java | effectively-final captured vars | lambdas / `Function<T,R>` | annotations + AOP, or wrapping objects |
| Go | closures via captured vars | func values | middleware `func(http.Handler) http.Handler` |

---

## Chapter 7 — Classes, Interfaces, and Composition (Intermediate)

**The idea:** Backend systems model real things — users, orders, connections. Classes bundle data with behavior. Python favors "duck typing" (if it has the right methods, it works) over strict interfaces, but the underlying design pattern — defining a contract multiple types can satisfy — exists everywhere.

```python
from abc import ABC, abstractmethod

class Storage(ABC):
    @abstractmethod
    def save(self, key: str, value: str) -> None: ...
    @abstractmethod
    def load(self, key: str) -> str: ...

class InMemoryStorage(Storage):
    def __init__(self):
        self._data: dict[str, str] = {}

    def save(self, key: str, value: str) -> None:
        self._data[key] = value

    def load(self, key: str) -> str:
        return self._data[key]
```

| Language | Interface/contract | Implementation | Notes |
|----------|--------------------|-----------------|-------|
| Python | `ABC` + `@abstractmethod`, or just duck typing | `class X(Storage):` | Interfaces are optional, not enforced by default |
| Java | `interface` | `class X implements Storage` | Enforced at compile time |
| Go | `interface` (implicit) | any type with matching methods | No `implements` keyword — satisfied automatically |
| Rust | `trait` | `impl Storage for X` | Enforced at compile time |
| TypeScript | `interface` | `class X implements Storage` | Structural typing, like Go |

---

## Chapter 8 — Modules, Packages, and Dependency Management (Intermediate)

**The idea:** No real backend is one file. You split code into modules, and pull in third-party libraries via a package manager. Knowing the *pattern* — manifest file + lockfile + virtual/isolated environment — helps you navigate any language's ecosystem fast.

```python
# my_service/db.py
def get_connection(): ...

# my_service/api.py
from my_service.db import get_connection
```

```bash
# Typical Python backend project setup
python -m venv .venv
source .venv/bin/activate
pip install fastapi uvicorn sqlalchemy
pip freeze > requirements.txt
```

| Language | Manifest file | Lockfile | Isolation |
|----------|---------------|----------|-----------|
| Python | `pyproject.toml` / `requirements.txt` | `requirements.txt` (pinned) / `poetry.lock` | `venv` |
| JS/Node | `package.json` | `package-lock.json` | `node_modules` (local by default) |
| Java | `pom.xml` (Maven) | dependency tree resolved at build | per-project via Maven/Gradle |
| Go | `go.mod` | `go.sum` | Go modules cache (global, versioned) |
| Rust | `Cargo.toml` | `Cargo.lock` | `target/` build dir |

---

## Chapter 9 — Building an API: Routing and Request/Response (Advanced)

**The idea:** Almost every backend framework in every language follows the same shape: define a route (URL + method), receive a request object, return a response object. Once you've built one API in one framework, reading another framework's docs is mostly pattern-matching to this shape.

```python
# FastAPI example
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI()

class User(BaseModel):
    name: str
    email: str

users_db: dict[int, User] = {}

@app.post("/users/{user_id}")
def create_user(user_id: int, user: User):
    if user_id in users_db:
        raise HTTPException(status_code=409, detail="User already exists")
    users_db[user_id] = user
    return {"id": user_id, **user.model_dump()}

@app.get("/users/{user_id}")
def get_user(user_id: int):
    if user_id not in users_db:
        raise HTTPException(status_code=404, detail="Not found")
    return users_db[user_id]
```

| Language/Framework | Route definition | Request validation | Response |
|---------------------|-------------------|----------------------|----------|
| Python (FastAPI) | `@app.get("/path")` | Pydantic models | return dict/model, auto-JSON |
| JS (Express) | `app.get("/path", handler)` | manual or Zod/Joi | `res.json({...})` |
| Java (Spring) | `@GetMapping("/path")` | `@Valid` + DTO class | return object, auto-serialized |
| Go (net/http or Gin) | `router.GET("/path", handler)` | manual struct binding | `c.JSON(200, obj)` |
| Rust (Axum) | `.route("/path", get(handler))` | typed extractors | `Json(obj)` return |

---

## Chapter 10 — Async with Semaphore: Rate-Limited Concurrency (Advanced)

**The idea:** Backend services often need to call many external things at once (APIs, databases) without overwhelming them. A semaphore is a counter that only lets N operations run concurrently — everything else waits its turn. This exact concurrency pattern appears, almost line-for-line, in every language with async support.

```python
import asyncio
import aiohttp

async def fetch_all(urls: list[str], max_concurrent: int) -> list[tuple[str, int]]:
    sem = asyncio.Semaphore(max_concurrent)

    async def fetch_one(url):
        async with sem:
            async with aiohttp.ClientSession() as session:
                async with session.get(url) as resp:
                    return (url, resp.status)

    tasks = [fetch_one(url) for url in urls]
    return await asyncio.gather(*tasks)
```

| Language | Semaphore | Await | Gather |
|----------|-----------|-------|--------|
| Python | `asyncio.Semaphore(n)` | `async with sem` | `asyncio.gather(*tasks)` |
| JS | `new Semaphore(n)` (library) | `await` | `Promise.all(tasks)` |
| Rust | `tokio::sync::Semaphore::new(n)` | `.acquire().await` | `futures::future::join_all(tasks)` |
| Kotlin | `Semaphore(n)` | `await` | `coroutineScope { async { } }` |
| Go | buffered channel used as a semaphore | goroutine + channel receive | `sync.WaitGroup` |

---

## Chapter 11 — Databases: Connections, Queries, and Transactions (Advanced)

**The idea:** Talking to a database is a pattern of its own: open a connection (or pool of connections), run a parameterized query (never string-concatenate user input — that's SQL injection), and wrap multi-step writes in a transaction so they succeed or fail together.

```python
import sqlite3
from contextlib import contextmanager

@contextmanager
def get_db(path="app.db"):
    conn = sqlite3.connect(path)
    try:
        yield conn
    finally:
        conn.close()

def transfer_funds(from_id: int, to_id: int, amount: float):
    with get_db() as conn:
        cur = conn.cursor()
        try:
            cur.execute(
                "UPDATE accounts SET balance = balance - ? WHERE id = ?",
                (amount, from_id),
            )
            cur.execute(
                "UPDATE accounts SET balance = balance + ? WHERE id = ?",
                (amount, to_id),
            )
            conn.commit()
        except Exception:
            conn.rollback()
            raise
```

Notice the `?` placeholders — parameterized queries are how you avoid SQL injection in every language.

| Language | Connection pool | Parameterized query | Transaction |
|----------|------------------|------------------------|-------------|
| Python | SQLAlchemy `engine`, `asyncpg.Pool` | `?` or `%s` placeholders | `conn.begin()` / `try/except` + commit/rollback |
| JS (Node) | `pg.Pool` | `$1, $2` (Postgres) | `BEGIN` / `COMMIT` / `ROLLBACK` |
| Java | HikariCP + JDBC | `PreparedStatement` with `?` | `conn.setAutoCommit(false)` |
| Go | `database/sql` pool | `?` or `$1` placeholders | `tx, _ := db.Begin()` |
| Rust | `sqlx::Pool` | compile-time checked `$1` queries | `tx = pool.begin().await?` |

---

## Chapter 12 — Testing Backend Code (Advanced)

**The idea:** Tests are executable proof that your code does what you think it does. Every language has a similar three-part structure: arrange (set up data), act (call the function), assert (check the result). Mocking lets you test code that depends on a database or network without needing the real thing.

```python
import pytest
from unittest.mock import MagicMock

def send_welcome_email(user_id: int, mailer) -> bool:
    user = {"id": user_id, "email": "a@example.com"}
    mailer.send(user["email"], "Welcome!")
    return True

def test_send_welcome_email_calls_mailer():
    mock_mailer = MagicMock()
    result = send_welcome_email(1, mock_mailer)
    mock_mailer.send.assert_called_once_with("a@example.com", "Welcome!")
    assert result is True
```

| Language | Test framework | Assertion | Mocking |
|----------|-----------------|-----------|----------|
| Python | `pytest` / `unittest` | `assert x == y` | `unittest.mock.MagicMock` |
| JS | Jest / Vitest | `expect(x).toBe(y)` | `jest.fn()` |
| Java | JUnit | `assertEquals(y, x)` | Mockito `mock(Class.class)` |
| Go | `testing` package | `if x != y { t.Fail() }` | hand-rolled interfaces or `gomock` |
| Rust | built-in `#[test]` | `assert_eq!(x, y)` | trait objects + test doubles |

---

## Chapter 13 — Deployment Shape: Config, Logging, and Health Checks (Advanced)

**The idea:** A backend service isn't done when it runs locally — it needs to read config from the environment (never hardcode secrets), log in a structured way ops teams can search, and expose a health check endpoint so orchestrators (Docker, Kubernetes) know it's alive. This "operational skeleton" looks the same everywhere.

```python
import os
import logging
import json

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("my_service")

DATABASE_URL = os.environ["DATABASE_URL"]
PORT = int(os.environ.get("PORT", 8000))

def log_event(event: str, **fields):
    logger.info(json.dumps({"event": event, **fields}))

# FastAPI example
@app.get("/health")
def health():
    return {"status": "ok"}
```

| Language | Env config | Structured logging | Health endpoint |
|----------|------------|----------------------|-------------------|
| Python | `os.environ` | `logging` + JSON formatter, or `structlog` | `/health` route returning 200 |
| JS (Node) | `process.env` | `pino` / `winston` | Express route returning 200 |
| Java | `System.getenv()` / Spring `@Value` | SLF4J + Logback (JSON encoder) | Spring Actuator `/actuator/health` |
| Go | `os.Getenv` | `slog` (structured logging, stdlib) | manual `/healthz` handler |
| Rust | `std::env::var` | `tracing` crate | Axum/Actix `/health` route |

---

## Chapter 14 — The Polyglot Reflex (Wrap-up)

When you encounter a problem in a new language, ask, in order:

1. **Control flow** — where are if/for/while/match?
2. **Collections** — what's the list/array/vector/map API?
3. **Errors** — exceptions, or explicit return values (Go/Rust style)?
4. **Functions** — are they first-class? Is there a closure/decorator equivalent?
5. **Async** — what's the promise/future/semaphore/channel primitive?
6. **I/O boundary** — how does this language talk to a database, an API, the filesystem?

The logic is the same — only the spelling, and occasionally the philosophy (exceptions vs. explicit errors), changes.

---

## Suggested learning path

| Stage | Chapters | Goal |
|-------|----------|------|
| Beginner | 1–4 | Comfortable reading/writing basic Python; recognize the same shapes elsewhere |
| Intermediate | 5–8 | Can structure a small multi-file Python project with classes and dependencies |
| Advanced | 9–13 | Can build, test, and deploy a small real backend service in Python — and describe how it'd differ in another language |

This is a companion, backend-focused deepening of your original polyglot guide — the FizzBuzz, map/filter/reduce, and async-semaphore chapters carry over unchanged; everything else here is new material layered around them.

---
# Polyglot Python — Patterns That Span Every Language

> Python is one language in a spectrum. The patterns here look nearly identical in Java, JavaScript, Go, and Rust — learn them once in Python, apply them everywhere.

---

## Chapter 1 — The Polyglot Mindset

Every modern language shares a core of universal patterns: conditionals, loops, collections, functions, async. What changes is syntax, not structure. This tutorial shows each pattern in Python with side-by-side comparisons so you can read and write any language.

---

## Chapter 2 — FizzBuzz: The Universal Entry Point

FizzBuzz exists in every language — same logic, different syntax:

```python
def fizzbuzz(n: int) -> list[str]:
    result = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            result.append("FizzBuzz")
        elif i % 3 == 0:
            result.append("Fizz")
        elif i % 5 == 0:
            result.append("Buzz")
        else:
            result.append(str(i))
    return result
```

| Language | Loop | Conditional | Build |
|----------|------|-------------|-------|
| Python | `for i in range(1, n+1)` | `if/elif/else` | `list.append()` |
| JavaScript | `for (let i=1; i<=n; i++)` | `if/else if/else` | `array.push()` |
| Java | `for (int i=1; i<=n; i++)` | `if/else if/else` | `ArrayList.add()` |
| Go | `for i:=1; i<=n; i++` | `if/else if/else` | `append()` |
| Rust | `for i in 1..=n` | `if/else if/else` | `vec.push()` |

**→ Challenge: Polyglot FizzBuzz**

---

## Chapter 3 — Map, Filter, Reduce: Functional Triad

These three functions replace manual loops across every modern language:

```python
from functools import reduce

nums = [1, 2, 3, 4]

# Map — transform each element
list(map(lambda x: x * 2, nums))        # [2, 4, 6, 8]

# Filter — keep elements matching a predicate
list(filter(lambda x: x % 2 == 0, nums)) # [2, 4]

# Reduce — combine elements into one value
sum(map(lambda x: x * x, nums))          # 30
```

| Language | Map | Filter | Reduce |
|----------|-----|--------|--------|
| Python | `map(f, items)` | `filter(p, items)` | `sum()` / `functools.reduce()` |
| JS | `items.map(f)` | `items.filter(p)` | `items.reduce(f, init)` |
| Java | `stream.map(f)` | `stream.filter(p)` | `stream.reduce(i, f)` |
| Rust | `.map(\|x\| f(x))` | `.filter(\|x\| p(x))` | `.fold(init, \|a, x\| f(a, x))` |

**→ Challenge: Map Filter Reduce**

---

## Chapter 4 — Async with Semaphore: Rate-Limited Concurrency

Async concurrency with a concurrency limiter is identical in structure across Python, JS, Rust, and Kotlin:

```python
import asyncio

async def fetch_all(urls: list[str], max_concurrent: int) -> list[tuple[str, int]]:
    sem = asyncio.Semaphore(max_concurrent)

    async def fetch_one(url):
        async with sem:
            async with aiohttp.ClientSession() as session:
                async with session.get(url) as resp:
                    return (url, resp.status)

    tasks = [fetch_one(url) for url in urls]
    return await asyncio.gather(*tasks)
```

| Language | Semaphore | Await | Gather |
|----------|-----------|-------|--------|
| Python | `asyncio.Semaphore(n)` | `async with sem` | `asyncio.gather(*tasks)` |
| JS | `new Semaphore(n)` | `await` | `Promise.all(tasks)` |
| Rust | `tokio::Semaphore::new(n)` | `.acquire().await` | `futures::future::join_all(tasks)` |
| Kotlin | `Semaphore(n)` | `await` | `coroutineScope { async { } }` |

**→ Challenge: Async Fetch Pattern**

---

## Chapter 5 — The Polyglot Reflex

When you encounter a problem in a new language:
1. Find the **control flow** keywords (if/for/while/match)
2. Find the **collection** API (list/array/vector methods)
3. Find the **async** primitives (promise/future/semaphore)

The logic is the same — only the spelling changes.

Got it — here's the missing SQL content, written in the same lab format as your document, ready to slot into Chapter 10 (after Lab 10.1, before 10.2) without changing anything else:

---

### Lab 10.1B — Raw SQL: JOINs, Aggregates & GROUP BY

Before reaching for an ORM, every backend developer needs to read and write raw SQL joins and aggregations — the ORM just generates this underneath:

```sql
-- INNER JOIN — only rows that match on both sides
SELECT canvases.title, authors.name
FROM canvases
INNER JOIN authors ON canvases.author_id = authors.id;

-- LEFT JOIN — all canvases, even ones with no matching author
SELECT canvases.title, authors.name
FROM canvases
LEFT JOIN authors ON canvases.author_id = authors.id;

-- RIGHT JOIN — all authors, even ones with no canvases (not supported in SQLite)
SELECT authors.name, canvases.title
FROM authors
RIGHT JOIN canvases ON canvases.author_id = authors.id;

-- FULL OUTER JOIN — everything from both sides (not supported in SQLite; emulate with UNION)
SELECT canvases.title, authors.name FROM canvases LEFT JOIN authors ON canvases.author_id = authors.id
UNION
SELECT canvases.title, authors.name FROM canvases RIGHT JOIN authors ON canvases.author_id = authors.id;

-- SELF JOIN — compare rows in the same table (e.g. canvases by the same author)
SELECT a.title, b.title
FROM canvases a
JOIN canvases b ON a.author_id = b.author_id AND a.id != b.id;

-- CROSS JOIN — every combination of rows (cartesian product), rarely intentional
SELECT styles.name, sizes.label FROM styles CROSS JOIN sizes;
```

**Aggregates & GROUP BY / HAVING** — the raw-SQL equivalent of pandas' `groupby`:

```sql
SELECT style, COUNT(*) AS canvas_count, AVG(views) AS avg_views
FROM canvases
GROUP BY style
HAVING COUNT(*) > 2   -- filters groups, not rows (WHERE runs before grouping, HAVING after)
ORDER BY avg_views DESC;
```

From Python:

```python
cursor.execute("""
    SELECT style, COUNT(*) as cnt, AVG(views) as avg_views
    FROM canvases
    GROUP BY style
    HAVING COUNT(*) > 2
""")
for row in cursor.fetchall():
    print(row)
```

**Mini-Lab:** Write a raw SQL query that lists each author's name alongside their total canvas count and average views, using a LEFT JOIN + GROUP BY, including authors with zero canvases.

**→ Challenge: SQL Join Bench**

---

### Lab 10.1C — Indexes & Query Performance

An index lets the database find rows without scanning the whole table — the SQL equivalent of a dictionary lookup vs. reading a list top to bottom:

```sql
CREATE INDEX idx_canvases_author_id ON canvases(author_id);
CREATE UNIQUE INDEX idx_canvases_title ON canvases(title);
CREATE INDEX idx_canvases_style_views ON canvases(style, views);  -- composite index
```

`EXPLAIN QUERY PLAN` (SQLite) / `EXPLAIN ANALYZE` (Postgres) shows whether a query uses an index or does a full table scan:

```sql
EXPLAIN QUERY PLAN
SELECT * FROM canvases WHERE author_id = 5;
-- SEARCH canvases USING INDEX idx_canvases_author_id (author_id=?)   ← good
-- SCAN canvases                                                       ← bad, no index used
```

**When indexes help vs. hurt:**

| Helps | Hurts |
|---|---|
| Columns in `WHERE`, `JOIN ON`, `ORDER BY` | Every index slows down `INSERT`/`UPDATE`/`DELETE` (must update the index too) |
| High-cardinality columns (many unique values) | Low-cardinality columns (e.g. a boolean) rarely benefit |
| Large tables, selective filters | Small tables — full scan is already fast |

**Mini-Lab:** Add an index on `canvases.author_id`, run `EXPLAIN QUERY PLAN` before and after on a query filtering by `author_id`, and confirm the plan changes from `SCAN` to `SEARCH`.

**→ Challenge: Index Tuner**

---

### Lab 10.1D — Normalization & Schema Design

Normalization organizes tables to avoid redundant, inconsistent data:

- **1NF** — each column holds a single value (no comma-separated lists in a cell)
- **2NF** — every non-key column depends on the *whole* primary key, not part of it
- **3NF** — no column depends on another non-key column (no transitive dependency)

```sql
-- Unnormalized: author name repeated on every row, risk of inconsistency
CREATE TABLE canvases_bad (
    id INTEGER PRIMARY KEY,
    title TEXT,
    author_name TEXT,
    author_email TEXT
);

-- Normalized: author lives in its own table, referenced by id
CREATE TABLE authors (
    id INTEGER PRIMARY KEY,
    name TEXT,
    email TEXT
);
CREATE TABLE canvases (
    id INTEGER PRIMARY KEY,
    title TEXT,
    author_id INTEGER REFERENCES authors(id)
);
```

**When to denormalize deliberately:** read-heavy reporting tables, caching computed aggregates (`canvas_count` on `authors`), or avoiding expensive joins on hot paths — always as a conscious tradeoff, not a default.

**Mini-Lab:** Take a flat `orders_bad` table with repeated customer info on every row and normalize it into `customers` + `orders` tables with a foreign key.

**→ Challenge: Schema Normalizer**

---

### Lab 10.1E — Window Functions

Window functions compute a value across a set of related rows *without* collapsing them into one row — unlike `GROUP BY`:

```sql
SELECT
    title,
    style,
    views,
    ROW_NUMBER() OVER (PARTITION BY style ORDER BY views DESC) AS rank_in_style,
    RANK() OVER (ORDER BY views DESC) AS overall_rank,
    SUM(views) OVER (PARTITION BY style) AS style_total,
    AVG(views) OVER (ORDER BY id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS rolling_avg
FROM canvases;
```

- `ROW_NUMBER()` — unique sequential number per partition
- `RANK()` — same value gets the same rank, next rank skips (1,1,3)
- `DENSE_RANK()` — same, but no skip (1,1,2)
- `PARTITION BY` — resets the window per group, like a `GROUP BY` that doesn't collapse rows

**Mini-Lab:** Write a query ranking canvases by views within each style using `RANK()`, and a separate column showing each canvas's views as a percentage of its style's total using `SUM() OVER (PARTITION BY style)`.

**→ Challenge: Window Function Report**

---

### Lab 10.1F — Views & Stored Procedures

A **view** is a saved, reusable query that behaves like a virtual table:

```sql
CREATE VIEW popular_canvases AS
SELECT title, style, views
FROM canvases
WHERE views > 100;

SELECT * FROM popular_canvases WHERE style = 'box';
```

**Stored procedures** (Postgres syntax — SQLite has no procedural support) push logic into the database itself:

```sql
CREATE OR REPLACE FUNCTION increment_views(canvas_id INT) RETURNS VOID AS $$
BEGIN
    UPDATE canvases SET views = views + 1 WHERE id = canvas_id;
END;
$$ LANGUAGE plpgsql;

CALL increment_views(5);
```

**When to use them:** views simplify repeated complex queries and can restrict access to a subset of columns; stored procedures push logic close to the data for performance-critical or transactional operations, at the cost of moving business logic out of your application code (harder to test, version, and read alongside Python).

**Mini-Lab:** Create a view `authors_summary` showing each author's name, canvas count, and average views, then query it with a simple `WHERE`.

**→ Challenge: View Builder**

---

### Lab 10.1G — Connection Pooling in Depth

Opening a new database connection per request is slow — pools keep a set of live connections ready to reuse:

```python
from sqlalchemy import create_engine

engine = create_engine(
    "postgresql://user:pass@localhost/gallery",
    pool_size=10,          # baseline number of persistent connections
    max_overflow=5,        # extra connections allowed under burst load
    pool_timeout=30,       # seconds to wait for a free connection before erroring
    pool_recycle=1800,     # recycle connections after 30 min (avoids stale/dropped connections)
    pool_pre_ping=True,    # test connection liveness before handing it out
)
```

**Sizing rule of thumb:** pool size should roughly match `(number of app workers) × (expected concurrent DB calls per worker)` — oversized pools waste DB-side memory and connection slots; undersized pools cause request queuing under load.

**Mini-Lab:** Configure a pooled engine with `pool_size=5`, `max_overflow=2`, simulate 8 concurrent requests, and observe which ones wait for a free connection.

**→ Challenge: Pool Sizing**

---
