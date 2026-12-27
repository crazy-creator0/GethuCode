/* ==========================================================
   SPREADSHEET ENGINE
   A real (if compact) formula engine: tokenizer -> parser ->
   evaluator, plus a live grid with selection, editing, fill
   handle, copy/paste, undo/redo, and toolbar actions.
   ========================================================== */

const COL_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function colToLetter(n){ // 0-indexed
  let s=''; n++;
  while(n>0){ let r=(n-1)%26; s=COL_LETTERS[r]+s; n=Math.floor((n-1)/26); }
  return s;
}
function letterToCol(s){ let n=0; for(let i=0;i<s.length;i++){ n=n*26+(s.charCodeAt(i)-64); } return n-1; }
function parseRef(ref){
  const m = /^\$?([A-Za-z]+)\$?(\d+)$/.exec(ref);
  if(!m) return null;
  return { col:letterToCol(m[1].toUpperCase()), row:parseInt(m[2],10)-1 };
}
function makeRef(col,row){ return colToLetter(col)+(row+1); }

/* ---------------- Sheet data model ---------------- */
class Sheet{
  constructor(name, cols=6, rows=8){
    this.name=name; this.cols=cols; this.rows=rows;
    this.cells={}; // ref -> {v, f, fmt, locked, comment, spillFrom}
    this.filterActive=false; // "Create a filter" toggled on -> header funnel icons show
    this.filters={}; // colLetter -> {selected:[values currently shown]}
    this.condRules=[]; // {range, op, value, color}
    this.validations={}; // ref -> {type:'list'|'range', options|min|max}
    this.merges=[]; // blocks shown as one cell: {r0,r1,c0,c1}, the value is at the top left
    this.chart=null;
    this.freezeRows=0; // View > Freeze — number of top rows kept on screen while scrolling
    this.freezeCols=0; // View > Freeze — number of left columns kept on screen while scrolling
    this.showFormulas=false; // View > Show formulas — Ctrl+` in real Sheets/Excel
  }
  cell(ref){ if(!this.cells[ref]) this.cells[ref]={v:'', f:null, fmt:{}, locked:false, comment:null}; return this.cells[ref]; }
  setRaw(ref, raw){
    const c=this.cell(ref);
    c.spillFrom=null; // typing over a spilled result makes the cell the learner's own again
    if(typeof raw==='string' && raw.startsWith('=')){ c.f=raw; }
    else { c.f=null; c.v=raw; }
  }
}

class Workbook{
  constructor(){ this.sheets={}; this.order=[]; this.active=null; }
  add(name, cols, rows){ const s=new Sheet(name,cols,rows); this.sheets[name]=s; this.order.push(name); if(!this.active) this.active=name; return s; }
  remove(name){
    if(!this.sheets[name] || this.order.length<=1) return false; // never leave a workbook with zero sheets
    const idx = this.order.indexOf(name);
    delete this.sheets[name];
    this.order.splice(idx,1);
    if(this.active===name) this.active = this.order[Math.max(0, idx-1)];
    return true;
  }
  get(name){ return this.sheets[name]; }
  activeSheet(){ return this.sheets[this.active]; }
}

/* ---------------- Tokenizer ---------------- */
function tokenize(src){
  const toks=[]; let i=0; const n=src.length;
  const isDigit=c=>c>='0'&&c<='9';
  const quotes = '"“”'; // phone keyboards often type curly quotes
  while(i<n){
    const c=src[i];
    if(/\s/.test(c)){ i++; continue; }
    if(quotes.includes(c)){
      let j=i+1, s='';
      while(j<n){
        if(quotes.includes(src[j])){
          if(src[j]==='"' && src[j+1]==='"'){ s+='"'; j+=2; continue; } // "" inside a text is one quote
          break;
        }
        s+=src[j]; j++;
      }
      toks.push({t:'str', v:s}); i=j+1; continue;
    }
    if(c==="'"){ // quoted sheet name: 'Sheet Name'!A1
      const end=src.indexOf("'", i+1);
      if(end===-1 || src[end+1]!=='!') throw new SheetsError('#ERROR!');
      toks.push({t:'sheetname', v:src.slice(i+1,end)}); i=end+2; continue;
    }
    if(c==='#'){
      const m=/^#(REF!|DIV\/0!|VALUE!|NAME\?|NUM!|N\/A)/i.exec(src.slice(i));
      if(!m) throw new SheetsError('#ERROR!');
      toks.push({t:'err', v:m[0].toUpperCase()}); i+=m[0].length; continue;
    }
    if(isDigit(c) || (c==='.' && isDigit(src[i+1]||''))){
      const m=/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(src.slice(i));
      toks.push({t:'num', v:parseFloat(m[0])}); i+=m[0].length; continue;
    }
    if(/[A-Za-z_$]/.test(c)){
      const m=/^[A-Za-z0-9_$.!]+/.exec(src.slice(i));
      toks.push({t:'word', v:m[0]}); i+=m[0].length; continue;
    }
    const two=src.slice(i,i+2);
    if(['>=','<=','<>'].includes(two)){ toks.push({t:'cmp', v:two}); i+=2; continue; }
    if('<>='.includes(c)){ toks.push({t:'cmp', v:c}); i++; continue; }
    if('+-*/^%'.includes(c)){ toks.push({t:'op', v:c}); i++; continue; }
    if(':,()&'.includes(c)){ toks.push({t:c}); i++; continue; }
    throw new SheetsError('#ERROR!'); // anything else is not part of a formula
  }
  return toks;
}

/* ---------------- Parser (recursive descent) ---------------- */
function parseFormula(src){
  const toks = tokenize(src);
  let pos=0;
  const peek=()=>toks[pos];
  const next=()=>toks[pos++];
  const isOp=(...ops)=>{ const tk=peek(); return !!tk && tk.t==='op' && ops.includes(tk.v); };
  const fail=(code)=>{ throw new SheetsError(code||'#ERROR!'); };
  function parseExpr(){
    let left = parseConcat();
    while(peek() && peek().t==='cmp'){
      const op=next().v; left={type:'cmp', op, left, right:parseConcat()};
    }
    return left;
  }
  function parseConcat(){
    let left=parseAdd();
    while(peek() && peek().t==='&'){ next(); left={type:'concat', left, right:parseAdd()}; }
    return left;
  }
  function parseAdd(){
    let left=parseMul();
    while(isOp('+','-')){ const op=next().v; left={type:'bin', op, left, right:parseMul()}; }
    return left;
  }
  function parseMul(){
    let left=parsePow();
    while(isOp('*','/')){ const op=next().v; left={type:'bin', op, left, right:parsePow()}; }
    return left;
  }
  function parsePow(){
    let left=parseUnary();
    while(isOp('^')){ next(); left={type:'bin', op:'^', left, right:parseUnary()}; }
    return left;
  }
  function parseUnary(){
    if(isOp('-')){ next(); return {type:'neg', node:parseUnary()}; }
    if(isOp('+')){ next(); return parseUnary(); }
    let node=parsePrimary();
    while(isOp('%')){ next(); node={type:'bin', op:'/', left:node, right:{type:'lit', v:100}}; }
    return node;
  }
  function parsePrimary(){
    const tk=peek();
    if(!tk) fail();
    next();
    if(tk.t==='num' || tk.t==='str') return {type:'lit', v:tk.v};
    if(tk.t==='err') return {type:'err', code:tk.v};
    if(tk.t==='('){ const e=parseExpr(); if(peek()){ if(peek().t!==')') fail(); next(); } return e; }
    if(tk.t==='sheetname'){
      if(!peek() || (peek().t!=='word' && peek().t!=='num')) fail();
      return parseRefOrRange(tk.v, String(next().v));
    }
    if(tk.t==='num' || tk.t!=='word') fail();
    const w=tk.v;
    if(peek() && peek().t==='('){ // function call
      next();
      const args=[];
      if(peek() && peek().t!==')'){
        for(;;){
          // An argument may be left empty: =IF(A1>5,,"small")
          args.push(!peek() || peek().t===',' || peek().t===')' ? {type:'lit', v:''} : parseExpr());
          if(peek() && peek().t===','){ next(); continue; }
          break;
        }
      }
      // The last closing brackets may be missing; Sheets and Excel add them too.
      if(peek()){ if(peek().t!==')') fail(); next(); }
      return {type:'call', name:w.toUpperCase(), args};
    }
    if(w.includes('!')){ const [sn, rest]=w.split('!'); return parseRefOrRange(sn, rest); }
    if(/^TRUE$/i.test(w)) return {type:'lit', v:true};
    if(/^FALSE$/i.test(w)) return {type:'lit', v:false};
    return parseRefOrRange(null, w);
  }
  function parseRefOrRange(sheetName, w){
    if(peek() && peek().t===':'){
      next();
      const end=next();
      if(!end || (end.t!=='word' && end.t!=='num')) fail();
      const to=String(end.v).split('!').pop();
      if(!/^\$?[A-Za-z]{1,3}(\$?\d+)?$/.test(w) || !/^\$?[A-Za-z]{1,3}(\$?\d+)?$/.test(to)) fail('#NAME?');
      return {type:'range', sheet:sheetName, from:w, to};
    }
    if(!parseRef(w)) fail('#NAME?'); // a word that is not a cell, e.g. text without quotes
    return {type:'ref', sheet:sheetName, ref:w};
  }
  const ast=parseExpr();
  if(pos<toks.length) fail();
  return ast;
}

/* ---------------- Values ----------------
   A value is a number, a text, TRUE/FALSE, a Date, '' (empty), an error
   (CellError, only inside ranges) or an array {__array, m}. */
class SheetsError extends Error{ constructor(code){ super(code); this.code=code; } }
class CellError{ constructor(code){ this.code=code; } toString(){ return this.code; } }

const DAY_MS = 86400000;
const SERIAL_ZERO = Date.UTC(1899,11,30); // day 0 in Sheets and Excel
function dateToSerial(d){
  return (Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),d.getHours(),d.getMinutes(),d.getSeconds())-SERIAL_ZERO)/DAY_MS;
}
function serialToDate(n){
  const u=new Date(SERIAL_ZERO+Math.round(n*86400)*1000);
  return new Date(u.getUTCFullYear(),u.getUTCMonth(),u.getUTCDate(),u.getUTCHours(),u.getUTCMinutes(),u.getUTCSeconds());
}
// Dates are typed as 2026-01-31. They stay readable text in the cell and count as dates in calculations.
function isoToDate(s){
  const m=/^\s*(\d{4})-(\d{1,2})-(\d{1,2})\s*$/.exec(s);
  if(!m) return null;
  const d=new Date(+m[1], m[2]-1, +m[3]);
  return d.getMonth()===m[2]-1 && d.getDate()===+m[3] ? d : null;
}
function textToNumber(s){
  const t=s.trim().replace(/^(-?)[₹$€£]\s*/,'$1');
  if(/^[+-]?(\d+|\d{1,3}(,\d{2,3})+)?(\.\d+)?(e[+-]?\d+)?%?$/i.test(t) && /\d/.test(t)){
    const n=parseFloat(t.replace(/,/g,''));
    return t.endsWith('%') ? n/100 : n;
  }
  const d=isoToDate(s);
  return d ? dateToSerial(d) : null;
}
const isNumeric = v => typeof v==='number' || v instanceof Date;
const isBlank = v => v==='' || v==null;
function toDate(v){
  v=single(v);
  if(v instanceof Date) return v;
  const iso = typeof v==='string' ? isoToDate(v) : null;
  return iso || serialToDate(toNum(v));
}
const dayOnly = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());

function stripDollars(ref){ return ref.replace(/\$/g,''); }

/** Runs a function on every item when one side is a range, e.g. A1:A5*B1:B5. */
function broadcast(l, r, fn){
  if(!(l && l.__array) && !(r && r.__array)) return fn(l, r);
  const a = l && l.__array ? l.m : [[l]], b = r && r.__array ? r.m : [[r]];
  const rows=Math.max(a.length,b.length), cols=Math.max(a[0].length,b[0].length);
  const at=(m,i,j)=>{ const row=m.length===1?m[0]:m[i]; if(!row) return new CellError('#N/A'); const v=row.length===1?row[0]:row[j]; return v===undefined?new CellError('#N/A'):v; };
  const out=[];
  for(let i=0;i<rows;i++){
    const row=[];
    for(let j=0;j<cols;j++){
      try{ row.push(fn(at(a,i,j), at(b,i,j))); }
      catch(e){ if(!(e instanceof SheetsError)) throw e; row.push(new CellError(e.code)); }
    }
    out.push(row);
  }
  return {__array:true, m:out};
}
function calc(op, l, r){
  l=single(l); r=single(r);
  const a=toNum(l), b=toNum(r);
  const ld=l instanceof Date, rd=r instanceof Date;
  switch(op){
    case '+': return ld!==rd ? serialToDate(a+b) : a+b;           // date + 7 is a date
    case '-': return ld && !rd ? serialToDate(a-b) : a-b;          // date - date is a number of days
    case '*': return a*b;
    case '^': return Math.pow(a,b);
    default: if(b===0) throw new SheetsError('#DIV/0!'); return a/b;
  }
}

/* ---------------- Evaluator ---------------- */
function evalFormula(ast, ctx){
  // ctx: { wb, sheet(name for relative refs), stack(for cycle detection) }
  switch(ast.type){
    case 'lit': return ast.v;
    case 'err': throw new SheetsError(ast.code);
    case 'neg': return broadcast(evalFormula(ast.node,ctx), '', a=>-toNum(a));
    case 'concat': return broadcast(evalFormula(ast.left,ctx), evalFormula(ast.right,ctx), (a,b)=>toText(a)+toText(b));
    case 'bin': return broadcast(evalFormula(ast.left,ctx), evalFormula(ast.right,ctx), (a,b)=>calc(ast.op,a,b));
    case 'cmp': return broadcast(evalFormula(ast.left,ctx), evalFormula(ast.right,ctx), (a,b)=>compareVals(a,b,ast.op));
    case 'ref': return getCellValue(ctx, ast.sheet, ast.ref);
    case 'range': return getRangeValues(ctx, ast.sheet, ast.from, ast.to);
    case 'call': return callFunction(ast.name, ast.args, ctx);
  }
  return '';
}
/** One value: an error stops the formula, a range gives its first cell. */
function single(v){
  if(v && v.__array) v = v.m[0] ? v.m[0][0] : '';
  if(v instanceof CellError) throw new SheetsError(v.code);
  return v==null ? '' : v;
}
/** Order of two values: numbers and dates, then text (capital letters do not matter), then FALSE and TRUE. */
function orderVals(l, r){
  l=single(l); r=single(r);
  if(isBlank(l) && isBlank(r)) return 0;
  const fill=(v,other)=> isBlank(v) ? (typeof other==='string' ? '' : typeof other==='boolean' ? false : 0) : v;
  l=fill(l,r); r=fill(r,l);
  // A date typed as text counts as a date next to a number or date.
  if(isNumeric(l) && typeof r==='string') r=isoToDate(r)||r;
  if(isNumeric(r) && typeof l==='string') l=isoToDate(l)||l;
  const rank=v=> isNumeric(v) ? 0 : typeof v==='string' ? 1 : 2;
  if(rank(l)!==rank(r)) return rank(l)-rank(r);
  if(rank(l)===1){ const a=l.toLowerCase(), b=r.toLowerCase(); return a===b ? 0 : a.localeCompare(b) || (a<b?-1:1); }
  return toNum(l)-toNum(r);
}
const sameVal = (a,b) => !(a instanceof CellError) && !(b instanceof CellError) && orderVals(a,b)===0;
function compareVals(l, r, op){
  const c=orderVals(l,r);
  switch(op){
    case '=': return c===0; case '<>': return c!==0;
    case '>': return c>0; case '<': return c<0;
    case '>=': return c>=0; default: return c<=0;
  }
}
function toNum(v){
  v=single(v);
  if(typeof v==='number') return v;
  if(typeof v==='boolean') return v?1:0;
  if(v instanceof Date) return dateToSerial(v);
  if(v==='') return 0;
  const n=textToNumber(v);
  if(n===null) throw new SheetsError('#VALUE!'); // "twelve" + 8
  return n;
}
function toText(v){
  v=single(v);
  if(typeof v==='number') return String(parseFloat(v.toPrecision(15)));
  if(typeof v==='boolean') return v?'TRUE':'FALSE';
  if(v instanceof Date){
    const p=n=>String(n).padStart(2,'0');
    const day=`${v.getFullYear()}-${p(v.getMonth()+1)}-${p(v.getDate())}`;
    return v.getHours()||v.getMinutes()||v.getSeconds() ? `${day} ${p(v.getHours())}:${p(v.getMinutes())}:${p(v.getSeconds())}` : day;
  }
  return String(v);
}
function toBool(v){
  v=single(v);
  if(typeof v==='boolean') return v;
  if(typeof v==='string' && /^(true|false)$/i.test(v)) return /^true$/i.test(v);
  return toNum(v)!==0;
}
function flat2(arr2d){ return [].concat(...arr2d); }

function getCellRaw(ctx, sheetName, ref){
  const sn = sheetName || ctx.sheet;
  const sheet = ctx.wb.get(sn);
  if(!sheet) throw new SheetsError('#REF!');
  const clean = stripDollars(ref).toUpperCase();
  return { sheet, clean };
}
function getCellValue(ctx, sheetName, ref){
  const {sheet, clean} = getCellRaw(ctx, sheetName, ref);
  const result = computeCell(ctx.wb, sheet.name, clean, ctx.stack||[]);
  const cell = sheet.cell(clean);
  if(cell._isErr) throw new SheetsError(typeof result==='string' ? result : '#ERROR!');
  return result;
}
/** The corners of a range. A:A and A2:A run to the last row of the sheet. */
function rangeBounds(sheet, fromRef, toRef){
  const part=(ref, lastRow)=>{
    const m=/^([A-Z]+)(\d*)$/.exec(stripDollars(ref).toUpperCase());
    return { col:letterToCol(m[1]), row:m[2] ? m[2]-1 : lastRow };
  };
  const a=part(fromRef,0), b=part(toRef,sheet.rows-1);
  return { r0:Math.min(a.row,b.row), r1:Math.max(a.row,b.row), c0:Math.min(a.col,b.col), c1:Math.max(a.col,b.col) };
}
function getRangeValues(ctx, sheetName, fromRef, toRef){
  const sheet = ctx.wb.get(sheetName || ctx.sheet);
  if(!sheet) throw new SheetsError('#REF!');
  const {r0,r1,c0,c1} = rangeBounds(sheet, fromRef, toRef);
  const m=[];
  for(let r=r0;r<=r1;r++){
    const row=[];
    for(let c=c0;c<=c1;c++){
      const ref=makeRef(c,r);
      const v=computeCell(ctx.wb, sheet.name, ref, ctx.stack||[]);
      row.push(sheet.cell(ref)._isErr ? new CellError(String(v)) : v);
    }
    m.push(row);
  }
  return {__array:true, m, r0,r1,c0,c1, sheetName:sheet.name};
}

/* Compute a cell's value (with formula), memoized per recalculation pass */
function computeCell(wb, sheetName, ref, stack){
  const sheet = wb.get(sheetName);
  if(!sheet) throw new SheetsError('#REF!');
  const key = sheetName+'!'+ref;
  if(stack.includes(key)){
    // Circular guard: mark this cell as errored the same way a thrown
    // formula error would be, so ISERROR/IFERROR/IFNA/ISNA wrapped around
    // a *reference* to this cell (not the circular formula itself) can
    // still detect it — see getCellValue below.
    const cell = sheet.cell(ref);
    cell._cache = '#REF!'; cell._cacheValid=true; cell._isErr=true;
    throw new SheetsError('#REF!');
  }
  const cell = sheet.cell(ref);
  if(cell._cache !== undefined && cell._cacheValid) return cell._cache;
  if(!cell.f){ cell._cache = cell.v; cell._cacheValid=true; cell._isErr=false; return cell.v; }
  try{
    const ast = parseFormula(cell.f.slice(1));
    const result = evalFormula(ast, {wb, sheet:sheetName, stack:[...stack,key], ref});
    if(result && result.__array){
      // spill: write into subsequent cells, but return the top-left value here
      const first = single(result);
      spillArray(wb, sheetName, ref, result.m);
      cell._cache=first; cell._cacheValid=true; cell._spillMatrix=result.m; cell._isErr=false; return first;
    }
    cell._cache = result; cell._cacheValid=true; cell._spillMatrix=null; cell._isErr=false; return result;
  }catch(e){
    const msg = (e instanceof SheetsError) ? e.code : '#ERROR!';
    cell._cache = msg; cell._cacheValid=true; cell._isErr=true; return msg;
  }
}
function spillArray(wb, sheetName, anchorRef, matrix){
  const sheet=wb.get(sheetName);
  const a=parseRef(anchorRef);
  const source=sheetName+'!'+anchorRef;
  const targets=[];
  matrix.forEach((row,r)=> row.forEach((value,c)=>{
    if(r===0 && c===0) return;
    const cell=sheet.cell(makeRef(a.col+c, a.row+r));
    // Sheets and Excel never write over your data: the formula shows an error instead.
    if(cell.spillFrom!==source && (cell.f || !isBlank(cell.v))) throw new SheetsError('#REF!');
    targets.push([cell,value]);
  }));
  targets.forEach(([cell,value])=>{
    cell._isErr = value instanceof CellError;
    cell.v = cell._isErr ? value.code : value==null ? '' : value;
    cell.f=null; cell.spillFrom=source;
    cell._cache=cell.v; cell._cacheValid=true;
  });
}
function invalidateAll(wb){
  Object.values(wb.sheets).forEach(sheet=>{
    Object.values(sheet.cells).forEach(c=>{ c._cacheValid=false; c._spillMatrix=null; });
  });
}
function computeAll(wb){
  Object.entries(wb.sheets).forEach(([name,sheet])=>{
    Object.keys(sheet.cells).forEach(ref=>{ computeCell(wb, name, ref, []); });
  });
}
function recalc(wb){
  // Empty every spilled cell first, so that a shorter result leaves nothing behind.
  Object.values(wb.sheets).forEach(sheet=>{
    Object.values(sheet.cells).forEach(c=>{ if(c.spillFrom){ c.v=''; c.f=null; c.spillFrom=null; } });
  });
  invalidateAll(wb);
  computeAll(wb);
  // Formulas that read a spilled cell may have run before the spill, so they run once more.
  if(Object.values(wb.sheets).some(sheet=>Object.values(sheet.cells).some(c=>c.spillFrom))){
    Object.values(wb.sheets).forEach(sheet=>{
      Object.values(sheet.cells).forEach(c=>{ if(!c.spillFrom) c._cacheValid=false; });
    });
    computeAll(wb);
  }
  // Pivot tables are live here: rebuild every pivot from its (now fresh) source
  // sheet. This is pure data (no DOM writes), so it can't recurse into recalc().
  Object.values(wb.sheets).forEach(sheet=>{
    if(sheet.isPivot && sheet.pivotConfig) computePivotSheet(sheet);
  });
  // Formulas that read a pivot table need its new numbers.
  if(Object.values(wb.sheets).some(sheet=>sheet.isPivot)){
    Object.values(wb.sheets).forEach(sheet=> Object.values(sheet.cells).forEach(c=>{ if(!c.spillFrom) c._cacheValid=false; }));
    computeAll(wb);
  }
}

/* ---------------- Built-in functions ---------------- */
function rangeMatrix(v){ return v && v.__array ? v.m : [[v]]; }
function flatten(v){ return v && v.__array ? flat2(v.m) : [v]; }
/** Every value of every argument in one list. */
function allVals(argsAst, A){ return argsAst.flatMap((_,i)=>flatten(A(i))); }
/** The numbers for SUM, AVERAGE, MAX...: in cells, text and empty cells are skipped; an error stops the formula. */
function numbersOf(argsAst, A){
  return argsAst.flatMap((node,i)=>{
    const v=A(i);
    const fromCells = (v && v.__array) || node.type==='ref';
    return flatten(v).map(single).filter(x=> fromCells ? isNumeric(x) : !isBlank(x)).map(toNum);
  });
}
const average = list => { if(!list.length) throw new SheetsError('#DIV/0!'); return list.reduce((a,b)=>a+b,0)/list.length; };
/** Text with * and ? as wildcards; ~ makes the next one an ordinary character. */
function wildcard(pattern){
  const body=pattern.replace(/~([*?~])|([*?])|([.+^${}()|[\]\\/])/g, (_,lit,wild,special)=> lit ? '\\'+lit : wild ? (wild==='*'?'[\\s\\S]*':'[\\s\\S]') : '\\'+special);
  return new RegExp('^'+body+'$','i');
}
/** One rule of COUNTIF, SUMIFS...: "Open", ">80", "<>Paid", "A*", a number or a date. */
function matchCriterion(val, crit){
  if(val instanceof CellError) return false;
  crit=single(crit);
  let op='=', want=crit;
  if(typeof crit==='string'){
    const m=/^(>=|<=|<>|>|<|=)([\s\S]*)$/.exec(crit.trim());
    if(m){ op=m[1]; want=m[2].trim(); }
    if(want==='') return op==='<>' ? !isBlank(val) : isBlank(val);
    const n=textToNumber(want);
    if(n!==null) want=n;
  }
  if(typeof want!=='string'){
    const n = isNumeric(val) ? toNum(val) : typeof val==='string' ? textToNumber(val) : null;
    if(typeof want==='boolean') return (val===want) === (op!=='<>');
    if(n===null) return op==='<>';
    return compareVals(n, toNum(want), op);
  }
  if(op==='=' || op==='<>') return (typeof val==='string' && val!=='' && wildcard(want).test(val)) === (op==='=');
  return typeof val==='string' && val!=='' && compareVals(val, want, op);
}
/** The rows of a ...IFS function where every rule fits. */
function rowsThatFit(argsAst, A, from){
  const pairs=[];
  for(let i=from;i<argsAst.length;i+=2) pairs.push([flatten(A(i)), A(i+1)]);
  const len=pairs[0][0].length;
  if(pairs.some(([rng])=>rng.length!==len)) throw new SheetsError('#VALUE!'); // ranges must be the same size
  return [...Array(len).keys()].filter(r=>pairs.every(([rng,crit])=>matchCriterion(rng[r],crit)));
}
function pickNumbers(list, rows){ return rows.map(r=>single(list[r])).filter(isNumeric).map(toNum); }
function regex(pattern, flags){
  try{ return new RegExp(toText(pattern), flags); }catch(e){ throw new SheetsError('#REF!'); }
}
/** Position of a key for lookups: exact, or the last value that is not past the key (sorted lists only). */
function findKey(list, key, type){
  key=single(key);
  if(type===0){
    const pattern = typeof key==='string' && /[*?]/.test(key) ? wildcard(key) : null;
    return list.findIndex(v=> pattern ? typeof v==='string' && pattern.test(v) : !isBlank(v) && sameVal(v,key));
  }
  let best=-1;
  for(let i=0;i<list.length;i++){
    if(isBlank(list[i])) continue;
    const c=orderVals(list[i],key);
    if(type>0 ? c<=0 : c>=0) best=i; else break;
  }
  return best;
}
function lookup(argsAst, A, rows){
  const i=toNum(A(2))-1;
  if(i<0) throw new SheetsError('#VALUE!');
  if(!rows[0] || i>=rows[0].length) throw new SheetsError('#REF!');
  const sorted = argsAst[3]===undefined || toBool(A(3));
  const at=findKey(rows.map(r=>r[0]), A(0), sorted?1:0);
  if(at===-1) throw new SheetsError('#N/A');
  return rows[at][i];
}
const flip = m => m[0].map((_,c)=>m.map(r=>r[c]));

const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const WEEKDAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
/** TEXT(value, format): numbers (0.00, #,##0, 0%, ₹ in front) and dates (dd-mmm-yyyy, dddd, hh:mm). */
function formatText(v, fmt){
  const literal=/"([^"]*)"/g;
  if(/[ymdhs]/i.test(fmt.replace(literal,''))){
    if(typeof v==='string' && textToNumber(v)===null) return v;
    const d=toDate(v), p=n=>String(n).padStart(2,'0');
    const half=/am\/pm/i.test(fmt), hour=half ? d.getHours()%12||12 : d.getHours();
    let afterHour=false;
    return fmt.replace(/"[^"]*"|am\/pm|y+|m+|d+|h+|s+/gi, tk=>{
      if(tk[0]==='"') return tk.slice(1,-1);
      const t=tk.toLowerCase(), n=t.length;
      if(t==='am/pm') return d.getHours()<12?'AM':'PM';
      if(t[0]==='y') return n<=2 ? String(d.getFullYear()).slice(-2) : String(d.getFullYear());
      if(t[0]==='d') return n===1 ? String(d.getDate()) : n===2 ? p(d.getDate()) : n===3 ? WEEKDAYS[d.getDay()].slice(0,3) : WEEKDAYS[d.getDay()];
      if(t[0]==='h'){ afterHour=true; return n===1 ? String(hour) : p(hour); }
      if(t[0]==='s') return n===1 ? String(d.getSeconds()) : p(d.getSeconds());
      if(afterHour){ afterHour=false; return n===1 ? String(d.getMinutes()) : p(d.getMinutes()); }
      return n===1 ? String(d.getMonth()+1) : n===2 ? p(d.getMonth()+1) : n===3 ? MONTHS[d.getMonth()].slice(0,3) : MONTHS[d.getMonth()];
    });
  }
  const spot=/[#0][#0,]*(\.[#0]+)?/.exec(fmt);
  if(!spot || (typeof v==='string' && textToNumber(v)===null)) return toText(v);
  const percent=fmt.includes('%'), n=toNum(v)*(percent?100:1);
  const [whole, part='']=spot[0].split('.');
  const must=(part.match(/0/g)||[]).length;
  // #,##,##0 groups the Indian way: 1,00,000
  let out=roundTo(Math.abs(n),part.length).toLocaleString(/,##,/.test(whole)?'en-IN':'en-US',
    {useGrouping:whole.includes(','), minimumFractionDigits:must, maximumFractionDigits:part.length, minimumIntegerDigits:Math.max(1,(whole.match(/0/g)||[]).length)});
  if(!/0/.test(whole) && out.startsWith('0')) out=out.slice(1);
  return (n<0?'-':'')+(fmt.slice(0,spot.index)+out+fmt.slice(spot.index+spot[0].length)).replace(literal,'$1');
}
/** Rounds half away from zero, like Sheets and Excel: 2.5 is 3 and -2.5 is -3. */
function roundTo(n, digits, how='round'){
  const f=Math.pow(10,digits), x=parseFloat((Math.abs(n)*f).toPrecision(15));
  return Math.sign(n)*(how==='up'?Math.ceil(x):how==='down'?Math.floor(x):Math.round(x))/f || 0;
}
function wholeMonths(a, b){
  return (b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth()-(b.getDate()<a.getDate()?1:0);
}
const daysBetween=(a,b)=>Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/DAY_MS);
/** The same day some months later; 31 January plus one month is 28 or 29 February. */
function addMonths(d, n){
  const last=new Date(d.getFullYear(), d.getMonth()+n+1, 0);
  return new Date(last.getFullYear(), last.getMonth(), Math.min(d.getDate(), last.getDate()));
}

/* ---------------- Formulas follow their cells ----------------
   Copying, filling, sorting, cutting, renaming a sheet, and inserting or
   deleting rows and columns all rewrite the references in a formula here. */
const REF_PATTERN = (()=>{
  const col='\\$?[A-Za-z]{1,3}', cell=col+'\\$?\\d+';
  return new RegExp(
    '["“”](?:[^"“”]|"")*["“”]'+                       // a text is left alone
    '|(?<![\\w.$!\'])((?:\'[^\']+\'|[A-Za-z_]\\w*)!)?'+   // Sheet1! or 'My sheet'!
    '(?:('+cell+')(?::('+cell+'|'+col+'))?|('+col+'):('+cell+'|'+col+'))(?![\\w(.])', 'g');
})();
function refPart(text){
  const [,colFixed,col,rowFixed,row]=/^(\$?)([A-Z]+)(\$?)(\d*)$/.exec(text.toUpperCase());
  return { col:letterToCol(col), row:row ? row-1 : null, colFixed, rowFixed };
}
const partText = p => p.colFixed+colToLetter(p.col)+(p.row===null ? '' : p.rowFixed+(p.row+1));
/** Calls change({sheet, from, to}) for every reference. It returns the new {from, to}, or null for a reference that is gone. */
function mapRefs(formula, change){
  return formula.replace(REF_PATTERN, (all, prefix='', one, oneTo, colFrom, colTo)=>{
    const first=one||colFrom, last=oneTo||colTo;
    if(!first) return all;
    const sheet=prefix ? prefix.slice(0,-1).replace(/^'|'$/g,'') : null;
    const next=change({ sheet, from:refPart(first), to:last ? refPart(last) : null });
    if(!next) return '#REF!';
    const place = next.sheet ? sheetPrefix(next.sheet) : prefix;
    return place+partText(next.from)+(next.to ? ':'+partText(next.to) : '');
  });
}
const sheetPrefix = name => (/^[A-Za-z_]\w*$/.test(name) ? name : "'"+name+"'")+'!';
/** The formula as it reads after a copy dr rows down and dc columns to the right. $ parts stay. */
function translateFormulaRefs(formula, dr, dc){
  return mapRefs(formula, ref=>{
    const move=p=> p && { ...p, col:p.colFixed ? p.col : p.col+dc, row:p.row===null || p.rowFixed ? p.row : p.row+dr };
    const from=move(ref.from), to=move(ref.to);
    return [from,to].some(p=> p && (p.col<0 || (p.row!==null && p.row<0))) ? null : { from, to };
  });
}
function eachFormula(wb, change){
  Object.values(wb.sheets).forEach(sheet=> Object.values(sheet.cells).forEach(c=>{ if(c.f) c.f=mapRefs(c.f, ref=>change(ref, ref.sheet||sheet.name)); }));
}
/** Results that spilled out of a formula are not data: recalc() writes them again. */
function dropSpills(sheet){
  Object.entries(sheet.cells).forEach(([ref,c])=>{ if(c.spillFrom) delete sheet.cells[ref]; });
}
/**
 * Inserts (count > 0) or deletes (count < 0) rows or columns at an index.
 * Values, formulas, rules, merged cells, charts and pivot tables all follow.
 */
function resizeSheet(wb, name, axis, at, count){
  const sheet=wb.get(name), gone=Math.max(0,-count);
  const at1 = i => i<at ? i : i<at+gone ? null : i+count;
  const span = (a,b)=>{ // a range shrinks when a part of it is deleted, and is gone only when all of it is
    let from=Math.min(a,b), to=Math.max(a,b);
    from = at1(from)===null ? at : at1(from);
    to = at1(to)===null ? at-1 : at1(to);
    return from>to ? null : [from,to];
  };
  Object.values(wb.sheets).forEach(dropSpills);
  const moveKeys = map => Object.fromEntries(Object.entries(map).flatMap(([ref,value])=>{
    const p=parseRef(ref), i=at1(p[axis]);
    return i===null ? [] : [[makeRef(axis==='col'?i:p.col, axis==='row'?i:p.row), value]];
  }));
  const [lo,hi] = axis==='row' ? ['r0','r1'] : ['c0','c1'];
  const moveBox = box=>{ const s=span(box[lo],box[hi]); return s && { ...box, [lo]:s[0], [hi]:s[1] }; };
  sheet.cells=moveKeys(sheet.cells);
  sheet.validations=moveKeys(sheet.validations);
  sheet.condRules=sheet.condRules.map(moveBox).filter(Boolean);
  sheet.merges=sheet.merges.map(moveBox).filter(m=> m && (m.r1>m.r0 || m.c1>m.c0));
  if(sheet.chart){ const range=moveBox(sheet.chart.range); sheet.chart=range && { ...sheet.chart, range }; }
  const letter = col=>{ const i=at1(letterToCol(col)); return i===null ? null : colToLetter(i); };
  if(axis==='col'){
    sheet.filters=Object.fromEntries(Object.entries(sheet.filters).map(([c,f])=>[letter(c),f]).filter(([c])=>c));
    Object.values(wb.sheets).filter(s=> s.isPivot && s.pivotSource===name).forEach(({pivotConfig:cfg})=>{
      cfg.rowCols=cfg.rowCols.map(letter).filter(Boolean);
      cfg.colCols=cfg.colCols.map(letter).filter(Boolean);
      for(const key of ['valFields','filters']) cfg[key]=cfg[key].map(f=>({ ...f, col:letter(f.col) })).filter(f=>f.col);
    });
  }
  const size=axis==='row'?'rows':'cols', frozen=axis==='row'?'freezeRows':'freezeCols';
  sheet[size]+=count;
  sheet[frozen]=Math.min(sheet[frozen], sheet[size]-1);
  eachFormula(wb, (ref, target)=>{
    if(target!==name) return ref;
    if(!ref.to){ const i=at1(ref.from[axis]); return i===null ? null : { from:{ ...ref.from, [axis]:i } }; }
    if(ref.from[axis]===null) return ref; // A:A has every row anyway
    if(ref.to[axis]===null){ const i=at1(ref.from[axis]); return { ...ref, from:{ ...ref.from, [axis]:i===null ? at : i } }; }
    const s=span(ref.from[axis], ref.to[axis]);
    return s && { from:{ ...ref.from, [axis]:s[0] }, to:{ ...ref.to, [axis]:s[1] } };
  });
}
/** Formulas keep pointing at cells that were cut and pasted somewhere else on the sheet. */
function followMovedCells(wb, name, range, dr, dc){
  const inside=p=> p.row!==null && p.row>=range.r0 && p.row<=range.r1 && p.col>=range.c0 && p.col<=range.c1;
  const move=p=>({ ...p, row:p.row+dr, col:p.col+dc });
  eachFormula(wb, (ref, target)=> target===name && inside(ref.from) && (!ref.to || inside(ref.to)) ? { from:move(ref.from), to:ref.to && move(ref.to) } : ref);
}
function renameSheetIn(wb, oldName, name){
  const sheet=wb.sheets[oldName];
  delete wb.sheets[oldName];
  sheet.name=name; wb.sheets[name]=sheet;
  wb.order[wb.order.indexOf(oldName)]=name;
  if(wb.active===oldName) wb.active=name;
  Object.values(wb.sheets).forEach(s=>{ if(s.pivotSource===oldName) s.pivotSource=name; });
  eachFormula(wb, ref=> ref.sheet===oldName ? { ...ref, sheet:name } : ref);
}

/* ---------------- Sorting, filling and showing values ---------------- */
/** A to Z like Sheets and Excel: dates by day, then text, and empty cells always last. */
function compareForSort(a, b, dir){
  if(isBlank(a) || isBlank(b)) return isBlank(a)-isBlank(b);
  const v=x=> typeof x==='string' ? isoToDate(x)||x : x;
  return orderVals(v(a), v(b))*(dir==='desc' ? -1 : 1);
}
/** What the fill handle writes: n is the distance from the first of the selected values (below 0 = upwards). */
function fillValue(list, n){
  const at=((n%list.length)+list.length)%list.length;
  if(list.length>1 && list.every(v=>typeof v==='number')) return roundTo(list[0]+(list[list.length-1]-list[0])/(list.length-1)*n, 10);
  const text=String(list[0]), days=list.map(v=> typeof v==='string' ? isoToDate(v) : null);
  if(days.every(Boolean)){
    const step=list.length>1 ? daysBetween(days[0], days[1]) : 1, d=days[0];
    return formatText(new Date(d.getFullYear(), d.getMonth(), d.getDate()+step*n), 'yyyy-mm-dd');
  }
  if(list.length>1 || typeof list[0]!=='string') return list[at];
  for(const names of [MONTHS, WEEKDAYS]) for(const short of [false,true]){
    const shown=names.map(x=> short ? x.slice(0,3) : x), i=shown.findIndex(x=>x.toLowerCase()===text.toLowerCase());
    if(i>=0) return shown[(((i+n)%shown.length)+shown.length)%shown.length];
  }
  const m=/^(.*?)(\d+)$/.exec(text);
  return m && m[1] ? m[1]+String(Math.abs(Number(m[2])+n)).padStart(m[2].startsWith('0') ? m[2].length : 0,'0') : list[0];
}
const DEFAULT_DECIMALS = { currency:2, percent:0, scientific:2 };
/** How many decimals a number shows now. The two decimal buttons start from here. */
function shownDecimals(n, fmt){
  if(fmt.decimals!==undefined) return fmt.decimals;
  if(fmt.numFmt in DEFAULT_DECIMALS) return DEFAULT_DECIMALS[fmt.numFmt];
  return (String(roundTo(n,6)).split('.')[1]||'').length;
}
function showNumber(n, fmt){
  const places=shownDecimals(n, fmt);
  const grouped=x=>x.toLocaleString('en-IN', { minimumFractionDigits:places, maximumFractionDigits:places });
  switch(fmt.numFmt){
    case 'currency': return (n<0 ? '-' : '')+'₹'+grouped(Math.abs(n));
    case 'percent': return roundTo(n*100, places).toFixed(places)+'%';
    case 'comma': return grouped(n);
    case 'scientific': return n.toExponential(places).replace(/e([+-])(\d)$/,'E$10$2').replace('e','E');
    default: return fmt.decimals===undefined ? String(roundTo(n,6)) : roundTo(n, places).toFixed(places);
  }
}

/* ---------------- IMPORTRANGE demo source ----------------
   Real IMPORTRANGE pulls live cells from a totally different spreadsheet
   file by URL — something a sandbox obviously can't reach over the network.
   Instead of just describing that (the old behaviour), we ship one small
   fake "external" spreadsheet baked into the app and a matching demo link.
   Typing =IMPORTRANGE("that exact link","A1:C6") behaves exactly like the
   real function: paste the link, name the range, get the external data
   spilled into your sheet — the actual muscle memory, on a source that
   can't ever go offline or need re-authorizing mid-lesson. */
const DEMO_IMPORT_URL = 'https://docs.google.com/spreadsheets/d/1LAZYLEARNER-DEMO-EXTERNAL-SHEET/edit';
const DEMO_IMPORT_SHEET_NAME = 'DemoSales';
const DEMO_IMPORT_DATA = [
  ['Region','Product','Sales'],
  ['North','Widget',420],
  ['South','Gadget',260],
  ['East','Widget',610],
  ['West','Gadget',180],
  ['North','Gadget',300]
];
function normalizeImportUrl(u){
  return String(u==null?'':u).trim().replace(/['"]/g,'').replace(/\/edit.*$/,'').replace(/\/+$/,'').toLowerCase();
}
function isDemoImportUrl(u){ return normalizeImportUrl(u) === normalizeImportUrl(DEMO_IMPORT_URL); }
// Parses "A1:C6" or "DemoSales!A1:C6" against the fixed demo grid above —
// deliberately simple (no negative/whole-column ranges) since its only job
// is teaching the IMPORTRANGE workflow, not a general range engine.
function sliceDemoImportRange(rangeStr){
  let ref = String(rangeStr||'').trim().replace(/['"]/g,'');
  if(ref.includes('!')) ref = ref.split('!')[1];
  const parts = ref.split(':');
  const p0 = parseRef(parts[0]);
  const p1 = parts[1] ? parseRef(parts[1]) : p0;
  if(!p0 || !p1) throw new SheetsError('#REF!');
  const r0=Math.max(0,Math.min(p0.row,p1.row)), r1=Math.min(DEMO_IMPORT_DATA.length-1, Math.max(p0.row,p1.row));
  const c0=Math.max(0,Math.min(p0.col,p1.col)), c1=Math.min(DEMO_IMPORT_DATA[0].length-1, Math.max(p0.col,p1.col));
  const out=[];
  for(let r=r0;r<=r1;r++){ out.push(DEMO_IMPORT_DATA[r].slice(c0,c1+1)); }
  return out.length ? out : [['']];
}
// Copies the demo link so the person can paste it into IMPORTRANGE's first
// argument themselves — the same "grab the share link" step real Sheets
// requires, just pointed at a source that's guaranteed to always answer.
window.copyDemoImportUrl = function(){
  const done = ()=> toast('🔗 Demo link copied — paste it as the first argument of IMPORTRANGE.');
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(DEMO_IMPORT_URL).then(done).catch(()=>{
      window.prompt('Copy this demo link:', DEMO_IMPORT_URL);
    });
  } else {
    window.prompt('Copy this demo link:', DEMO_IMPORT_URL);
  }
};

function callFunction(name, argsAst, ctx){
  const A = (i)=>evalFormula(argsAst[i], ctx);
  const raw = (i)=>argsAst[i];
  switch(name){
    case 'SUM': return numbersOf(argsAst, A).reduce((s,v)=>s+v,0);
    case 'AVERAGE': return average(numbersOf(argsAst, A));
    case 'MAX': { const vals=numbersOf(argsAst, A); return vals.length? Math.max(...vals) : 0; }
    case 'MIN': { const vals=numbersOf(argsAst, A); return vals.length? Math.min(...vals) : 0; }
    case 'IF': {
      const test=A(0);
      const pick=yes=> yes ? A(1) : argsAst[2]!==undefined ? A(2) : false;
      if(!(test && test.__array)) return pick(toBool(test));
      return { __array:true, m:test.m.map((row,r)=>row.map((t,c)=>{
        const v=pick(toBool(t));
        return v && v.__array ? (v.m[r]||v.m[0])[c] : v;
      })) };
    }
    case 'AND': case 'OR': {
      const vals=allVals(argsAst, A).map(single).filter(v=>!isBlank(v)).map(toBool);
      if(!vals.length) throw new SheetsError('#VALUE!');
      return name==='AND' ? vals.every(Boolean) : vals.some(Boolean);
    }
    case 'NOT': return !toBool(A(0));
    case 'COUNT': return allVals(argsAst, A).filter(isNumeric).length;
    case 'COUNTA': return allVals(argsAst, A).filter(v=>!isBlank(v)).length;
    case 'CONCAT': case 'CONCATENATE': return allVals(argsAst, A).map(toText).join('');
    case 'TEXT': return formatText(single(A(0)), toText(A(1)));
    case 'ARRAYFORMULA': return A(0);
    case 'TODAY': return dayOnly(new Date());
    case 'UNIQUE': {
      const seen=new Set();
      const out=rangeMatrix(A(0)).filter(row=>{ const key=JSON.stringify(row.map(v=>[typeof v, toText(v)])); return !seen.has(key) && seen.add(key); });
      return {__array:true, m: out};
    }
    case 'COUNTUNIQUE': return new Set(allVals(argsAst, A).filter(v=>!isBlank(v)).map(toText)).size;
    case 'COUNTIF': { const crit=A(1); return flatten(A(0)).filter(v=>matchCriterion(v,crit)).length; }
    case 'SUMIF': case 'AVERAGEIF': {
      const crit=A(1), list=flatten(argsAst[2]?A(2):A(0));
      const rows=flatten(A(0)).flatMap((v,i)=>matchCriterion(v,crit)?[i]:[]).filter(i=>i<list.length);
      const nums=pickNumbers(list, rows);
      return name==='SUMIF' ? nums.reduce((s,v)=>s+v,0) : average(nums);
    }
    case 'COUNTIFS': return rowsThatFit(argsAst, A, 0).length;
    case 'SUMIFS': case 'AVERAGEIFS': case 'MAXIFS': case 'MINIFS': {
      const list=flatten(A(0));
      if(argsAst[1] && flatten(A(1)).length!==list.length) throw new SheetsError('#VALUE!');
      const nums=pickNumbers(list, rowsThatFit(argsAst, A, 1));
      if(name==='AVERAGEIFS') return average(nums);
      if(name==='SUMIFS') return nums.reduce((s,v)=>s+v,0);
      return !nums.length ? 0 : name==='MAXIFS' ? Math.max(...nums) : Math.min(...nums);
    }
    case 'FILTER': {
      const m=rangeMatrix(A(0));
      const rest=argsAst.slice(1).map((_,i)=>A(i+1));
      // Excel: the last argument may say what to show when no row is left.
      const ifEmpty = rest.length>1 && !rest[rest.length-1].__array ? rest.pop() : undefined;
      const conds=rest.map(flatten);
      if(!conds.length || conds.some(c=>c.length!==m.length)) throw new SheetsError('#N/A');
      const out=m.filter((_,r)=>conds.every(c=>toBool(c[r])));
      if(out.length) return {__array:true, m:out};
      if(ifEmpty!==undefined) return ifEmpty;
      throw new SheetsError('#N/A');
    }
    case 'VLOOKUP': return lookup(argsAst, A, rangeMatrix(A(1)));
    case 'HLOOKUP': return lookup(argsAst, A, flip(rangeMatrix(A(1))));
    case 'XLOOKUP': {
      const keys=flatten(A(1)), key=single(A(0));
      const at=keys.findIndex(v=>!isBlank(v) && sameVal(v,key));
      if(at===-1){ if(argsAst[3]!==undefined) return A(3); throw new SheetsError('#N/A'); }
      const ret=rangeMatrix(A(2));
      if(ret.length===keys.length) return ret[at].length===1 ? ret[at][0] : {__array:true, m:[ret[at]]};
      if(ret[0].length===keys.length) return ret.length===1 ? ret[0][at] : {__array:true, m:ret.map(r=>[r[at]])};
      throw new SheetsError('#VALUE!');
    }
    case 'LOWER': return toText(A(0)).toLowerCase();
    case 'UPPER': return toText(A(0)).toUpperCase();
    case 'PROPER': return toText(A(0)).toLowerCase().replace(/\p{L}+/gu, t=>t[0].toUpperCase()+t.slice(1));
    case 'SPLIT': case 'TEXTSPLIT': {
      const t=toText(A(0)), d=toText(A(1));
      if(!d) throw new SheetsError('#VALUE!');
      // SPLIT (Sheets) cuts at every single character of the delimiter unless the 3rd argument is FALSE,
      // and leaves out empty pieces. TEXTSPLIT (Excel) cuts at the whole delimiter.
      const each = name==='SPLIT' && (argsAst[2]===undefined || toBool(A(2)));
      const pieces = each ? t.split(new RegExp('['+d.replace(/[\]\\^-]/g,'\\$&')+']')) : t.split(d);
      if(name==='TEXTSPLIT') return {__array:true, m:[pieces]};
      const dropEmpty = argsAst[3]===undefined || toBool(A(3));
      return {__array:true, m:[pieces.filter(x=>!dropEmpty||x!=='').map(x=>textToNumber(x)!==null && !isoToDate(x) ? textToNumber(x) : x)]};
    }
    case 'TEXTJOIN': { const d=toText(A(0)); const ignoreEmpty=toBool(A(1));
      return allVals(argsAst.slice(2), i=>A(i+2)).map(toText).filter(v=>!ignoreEmpty || v!=='').join(d); }
    case 'IFERROR': { try{ const v=A(0); single(v); return v; }catch(e){ return argsAst[1]!==undefined?A(1):''; } }
    case 'ISERROR': { try{ single(A(0)); return false; }catch(e){ return true; } }
    case 'IFNA': { try{ const v=A(0); single(v); return v; }catch(e){ if(e.code==='#N/A') return A(1); throw e; } }
    case 'ISNA': { try{ single(A(0)); return false; }catch(e){ return e.code==='#N/A'; } }
    case 'ISNUMBER': { try{ return isNumeric(single(A(0))); }catch(e){ return false; } }
    case 'INDIRECT': {
      const text=toText(A(0));
      const node=parseFormula(text);
      if(node.type!=='ref' && node.type!=='range') throw new SheetsError('#REF!');
      return evalFormula(node, ctx);
    }
    case 'ADDRESS': {
      const row=toNum(A(0)), col=toNum(A(1)); const absNum= argsAst[2]!==undefined?toNum(A(2)):1;
      const a1 = argsAst[3]!==undefined? !!A(3) : true;
      const sheetText = argsAst[4]!==undefined? toText(A(4)) : null;
      let colL=colToLetter(col-1);
      let addr;
      if(absNum===1) addr=`$${colL}$${row}`;
      else if(absNum===2) addr=`${colL}$${row}`;
      else if(absNum===3) addr=`$${colL}${row}`;
      else addr=`${colL}${row}`;
      if(sheetText) addr = `'${sheetText}'!${addr}`;
      return addr;
    }
    case 'IMPORTRANGE': {
      const url = toText(A(0));
      const rangeStr = toText(A(1));
      if(!isDemoImportUrl(url)){
        throw new SheetsError("#REF! — use the demo link (📋 button in this lesson) as the first argument, e.g. IMPORTRANGE('"+DEMO_IMPORT_URL+"','A1:C6')");
      }
      return {__array:true, m: sliceDemoImportRange(rangeStr)};
    }
    case 'REGEXMATCH': case 'REGEXTEST': return regex(A(1)).test(toText(A(0)));
    case 'REGEXEXTRACT': {
      const m=regex(A(1)).exec(toText(A(0)));
      if(!m) throw new SheetsError('#N/A');
      return m[1]!==undefined ? m[1] : m[0];
    }
    case 'REGEXREPLACE': return toText(A(0)).replace(regex(A(1),'g'), toText(A(2)));
    case 'QUERY': return runQuery(argsAst, ctx);
    case 'INDEX': {
      // INDEX(range, [row], [col]) — four shapes, matching real Sheets:
      //  - row>0, col>0        -> single cell
      //  - row>0, col=0/omit   -> whole row (array, unless the row is 1 wide)
      //  - row=0, col>0        -> whole column (array, unless the column is 1 tall)
      //  - row=0/omit, col=0/omit -> whole range
      // Leniency: if the source is a single row or single column and only one
      // index is given (col omitted), that index is applied to whichever
      // dimension actually has more than one element — this matches how real
      // Sheets treats INDEX(A1:C1, 2) as "2nd item" rather than an invalid row.
      const m=A(0); const arr = (m && m.__array) ? m.m : [[m]];
      const nRows = arr.length; const nCols = arr[0] ? arr[0].length : 0;
      let rowN = argsAst[1]!==undefined ? toNum(A(1)) : 0;
      let colN = argsAst[2]!==undefined ? toNum(A(2)) : 0;

      if(argsAst[2]===undefined && rowN!==0 && nRows===1 && nCols>1){
        colN = rowN; rowN = 1;
      }

      if(rowN===0 && colN===0){
        if(nRows===1 && nCols===1) return arr[0][0];
        return {__array:true, m: arr.map(r=>r.slice())};
      }
      if(rowN===0){ // whole column colN
        if(colN<1 || colN>nCols) throw new SheetsError('#REF!');
        const col = arr.map(r=> r[colN-1]);
        return col.length===1 ? col[0] : {__array:true, m: col.map(v=>[v])};
      }
      if(colN===0){ // whole row rowN
        const row = arr[rowN-1];
        if(!row) throw new SheetsError('#REF!');
        return row.length===1 ? row[0] : {__array:true, m:[row.slice()]};
      }
      const row = arr[rowN-1];
      if(!row || row[colN-1]===undefined) throw new SheetsError('#REF!');
      return row[colN-1];
    }
    case 'MATCH': {
      const at=findKey(flatten(A(1)), A(0), argsAst[2]!==undefined ? toNum(A(2)) : 1);
      if(at===-1) throw new SheetsError('#N/A');
      return at+1;
    }
    case 'LEFT': { const t=toText(A(0)); const n=argsAst[1]!==undefined?toNum(A(1)):1; return t.slice(0,n); }
    case 'RIGHT': { const t=toText(A(0)); const n=argsAst[1]!==undefined?toNum(A(1)):1; return n<=0?'':t.slice(-n); }
    case 'MID': { const t=toText(A(0)); const start=toNum(A(1)); const n=toNum(A(2)); return t.slice(Math.max(0,start-1), Math.max(0,start-1)+n); }
    case 'LEN': return toText(A(0)).length;
    case 'TRIM': return toText(A(0)).replace(/ +/g,' ').trim();
    case 'FIND': { const t=toText(A(1)); const needle=toText(A(0)); const start=argsAst[2]!==undefined?toNum(A(2))-1:0; const idx=t.indexOf(needle,start); if(idx===-1) throw new SheetsError('#VALUE!'); return idx+1; }
    case 'SEARCH': { const idx=toText(A(1)).toLowerCase().indexOf(toText(A(0)).toLowerCase(), argsAst[2]!==undefined?toNum(A(2))-1:0); if(idx===-1) throw new SheetsError('#VALUE!'); return idx+1; }
    case 'ROUND': case 'ROUNDUP': case 'ROUNDDOWN':
      return roundTo(toNum(A(0)), argsAst[1]!==undefined?toNum(A(1)):0, {ROUND:'round', ROUNDUP:'up', ROUNDDOWN:'down'}[name]);
    case 'ABS': return Math.abs(toNum(A(0)));
    case 'DATE': { const y=toNum(A(0)), m=toNum(A(1)), d=toNum(A(2)); return new Date(y, m-1, d); }
    case 'YEAR': return toDate(A(0)).getFullYear();
    case 'MONTH': return toDate(A(0)).getMonth()+1;
    case 'DAY': return toDate(A(0)).getDate();
    case 'NOW': return new Date();
    case 'DATEDIF': {
      const a=dayOnly(toDate(A(0))), b=dayOnly(toDate(A(1))), unit=toText(A(2)).toUpperCase();
      if(a>b) throw new SheetsError('#NUM!');
      const months=wholeMonths(a,b);
      switch(unit){
        case 'D': return daysBetween(a,b);
        case 'M': return months;
        case 'Y': return Math.floor(months/12);
        case 'YM': return months%12;
        case 'MD': return daysBetween(addMonths(a,months),b);
        case 'YD': return daysBetween(addMonths(a,months-months%12),b);
        default: throw new SheetsError('#NUM!');
      }
    }
    case 'CHOOSE': { const i=Math.trunc(toNum(A(0))); if(i<1 || i>=argsAst.length) throw new SheetsError('#NUM!'); return A(i); }
    case 'SWITCH': {
      const val=A(0);
      for(let i=1;i<argsAst.length-1;i+=2){ if(sameVal(A(i),val)) return A(i+1); }
      if(argsAst.length%2===0) return A(argsAst.length-1);
      throw new SheetsError('#N/A');
    }
    case 'SORT': {
      const keys=[];
      for(let i=1;i<Math.max(argsAst.length,2);i+=2){
        const order=argsAst[i+1]!==undefined ? single(A(i+1)) : true;
        keys.push([argsAst[i]!==undefined?toNum(A(i))-1:0, order!==-1 && toBool(order)]); // Excel writes -1 for descending
      }
      const rows=rangeMatrix(A(0)).slice().sort((a,b)=>{
        for(const [c,up] of keys){
          if(isBlank(a[c])||isBlank(b[c])){ if(isBlank(a[c])!==isBlank(b[c])) return isBlank(a[c])?1:-1; continue; }
          const d=orderVals(a[c],b[c]); if(d) return up?d:-d;
        }
        return 0;
      });
      return {__array:true, m:rows};
    }
    /* ---- Math & Engineering ---- */
    case 'POWER': return Math.pow(toNum(A(0)), toNum(A(1)));
    case 'SQRT': { const n=toNum(A(0)); if(n<0) throw new SheetsError('#NUM!'); return Math.sqrt(n); }
    case 'MOD': { const n=toNum(A(0)), d=toNum(A(1)); if(d===0) throw new SheetsError('#DIV/0!'); return n - d*Math.floor(n/d); }
    case 'INT': return Math.floor(toNum(A(0)));
    case 'TRUNC': { const n=toNum(A(0)); const d=argsAst[1]!==undefined?toNum(A(1)):0; const f=Math.pow(10,d); return (n<0?Math.ceil(n*f):Math.floor(n*f))/f; }
    case 'CEILING': { const n=toNum(A(0)); const sig=argsAst[1]!==undefined?toNum(A(1)):1; if(sig===0) return 0; return Math.ceil(n/sig)*sig; }
    case 'FLOOR': { const n=toNum(A(0)); const sig=argsAst[1]!==undefined?toNum(A(1)):1; if(sig===0) return 0; return Math.floor(n/sig)*sig; }
    case 'SIGN': return Math.sign(toNum(A(0)));
    case 'PRODUCT': { return numbersOf(argsAst, A).reduce((a,b)=>a*b,1); }
    case 'SUMPRODUCT': {
      const lists=argsAst.map((_,i)=>flatten(A(i)));
      if(lists.some(l=>l.length!==lists[0].length)) throw new SheetsError('#VALUE!');
      // Text and TRUE/FALSE count as 0, so a condition has to be multiplied: (A1:A5="North")*B1:B5
      return lists[0].reduce((s,_,r)=>s+lists.reduce((p,l)=>{ const v=single(l[r]); return p*(isNumeric(v)?toNum(v):0); },1),0);
    }
    case 'PI': return Math.PI;
    case 'EXP': return Math.exp(toNum(A(0)));
    case 'LN': return Math.log(toNum(A(0)));
    case 'LOG': { const n=toNum(A(0)); const base=argsAst[1]!==undefined?toNum(A(1)):10; return Math.log(n)/Math.log(base); }
    case 'RAND': return Math.random();
    case 'RANDBETWEEN': { const lo=toNum(A(0)), hi=toNum(A(1)); return Math.floor(Math.random()*(hi-lo+1))+lo; }
    case 'GCD': { const g=(a,b)=>b?g(b,a%b):a; const vals=numbersOf(argsAst, A).map(Math.abs); return vals.reduce((a,b)=>g(a,b)); }
    case 'LCM': { const g=(a,b)=>b?g(b,a%b):a; const vals=numbersOf(argsAst, A).map(Math.abs); return vals.reduce((a,b)=> (a&&b) ? Math.abs(a*b)/g(a,b) : 0); }

    /* ---- Statistics ---- */
    case 'MEDIAN': { const f=numbersOf(argsAst, A).sort((a,b)=>a-b); const n=f.length; if(!n) throw new SheetsError('#NUM!');
      const mid=Math.floor(n/2); return n%2? f[mid] : (f[mid-1]+f[mid])/2; }
    case 'MODE': { const f=numbersOf(argsAst, A); const counts={}; f.forEach(v=>counts[v]=(counts[v]||0)+1);
      let best=null,bestC=0; f.forEach(v=>{ if(counts[v]>bestC){ bestC=counts[v]; best=v; } }); if(best===null) throw new SheetsError('#N/A'); return best; }
    case 'STDEV': { const f=numbersOf(argsAst, A); const n=f.length; if(n<2) throw new SheetsError('#DIV/0!');
      const mean=f.reduce((a,b)=>a+b,0)/n; return Math.sqrt(f.reduce((s,v)=>s+(v-mean)*(v-mean),0)/(n-1)); }
    case 'VAR': { const f=numbersOf(argsAst, A); const n=f.length; if(n<2) throw new SheetsError('#DIV/0!');
      const mean=f.reduce((a,b)=>a+b,0)/n; return f.reduce((s,v)=>s+(v-mean)*(v-mean),0)/(n-1); }
    case 'LARGE': { const f=numbersOf([raw(0)], A).sort((a,b)=>b-a); const k=toNum(A(1)); if(k<1||k>f.length) throw new SheetsError('#NUM!'); return f[k-1]; }
    case 'SMALL': { const f=numbersOf([raw(0)], A).sort((a,b)=>a-b); const k=toNum(A(1)); if(k<1||k>f.length) throw new SheetsError('#NUM!'); return f[k-1]; }
    case 'RANK': { const val=toNum(A(0)); const f=flatten(A(1)).filter(isNumeric).map(toNum); const asc = argsAst[2]!==undefined && !!A(2);
      const sorted=f.slice().sort((a,b)=>asc?a-b:b-a); const i=sorted.indexOf(val); if(i===-1) throw new SheetsError('#N/A'); return i+1; }
    case 'COUNTBLANK': return flatten(A(0)).filter(v=>v===''||v==null).length;

    /* ---- Text ---- */
    case 'SUBSTITUTE': { const t=toText(A(0)); const search=toText(A(1)); const repl=toText(A(2));
      if(argsAst[3]!==undefined){ const occ=toNum(A(3)); let idx=-1, count=0, pos=0;
        while(search && (idx=t.indexOf(search,pos))!==-1){ count++; if(count===occ) return t.slice(0,idx)+repl+t.slice(idx+search.length); pos=idx+search.length; }
        return t; }
      return search? t.split(search).join(repl) : t; }
    case 'REPLACE': { const t=toText(A(0)); const start=toNum(A(1)); const len=toNum(A(2)); const nt=toText(A(3)); return t.slice(0,start-1)+nt+t.slice(start-1+len); }
    case 'EXACT': return toText(A(0))===toText(A(1));
    case 'REPT': { const t=toText(A(0)); const n=toNum(A(1)); return n>0? t.repeat(Math.floor(n)) : ''; }
    case 'CLEAN': return toText(A(0)).replace(/[\x00-\x1F]/g,'');
    case 'CODE': { const t=toText(A(0)); return t.length? t.charCodeAt(0) : 0; }
    case 'CHAR': return String.fromCharCode(toNum(A(0)));
    case 'VALUE': { const n=textToNumber(toText(A(0))); if(n===null) throw new SheetsError('#VALUE!'); return n; }
    case 'T': { const v=A(0); return typeof v==='string' ? v : ''; }
    case 'N': { const v=A(0); if(typeof v==='number') return v; if(typeof v==='boolean') return v?1:0; if(v instanceof Date) return dateToSerial(v); return 0; }
    case 'DOLLAR': { const n=toNum(A(0)); const d=argsAst[1]!==undefined?toNum(A(1)):2; return '$'+n.toFixed(Math.max(0,d)).replace(/\B(?=(\d{3})+(?!\d))/g,','); }
    case 'FIXED': { const n=toNum(A(0)); const d=argsAst[1]!==undefined?toNum(A(1)):2; const noCommas=argsAst[2]!==undefined&&!!A(2);
      const s=n.toFixed(Math.max(0,d)); return noCommas? s : s.replace(/\B(?=(\d{3})+(?!\d))/g,','); }

    /* ---- Date & Time ---- */
    case 'WEEKDAY': { const day=toDate(A(0)).getDay(); const type=argsAst[1]!==undefined?toNum(A(1)):1;
      if(type===2) return day===0?7:day; if(type===3) return day===0?6:day-1; return day+1; }
    case 'EDATE': return addMonths(toDate(A(0)), toNum(A(1)));
    case 'EOMONTH': { const d=toDate(A(0)); return new Date(d.getFullYear(), d.getMonth()+toNum(A(1))+1, 0); }
    case 'NETWORKDAYS': {
      let start=dayOnly(toDate(A(0))), end=dayOnly(toDate(A(1))), sign=1; if(start>end){ [start,end]=[end,start]; sign=-1; }
      const free=argsAst[2]!==undefined ? flatten(A(2)).filter(v=>!isBlank(v)).map(v=>dayOnly(toDate(v)).getTime()) : [];
      let count=0; for(const cur=new Date(start); cur<=end; cur.setDate(cur.getDate()+1)){ if(cur.getDay()%6 && !free.includes(cur.getTime())) count++; }
      return count*sign; }
    case 'DAYS': return daysBetween(toDate(A(1)), toDate(A(0)));
    case 'HOUR': return toDate(A(0)).getHours();
    case 'MINUTE': return toDate(A(0)).getMinutes();
    case 'SECOND': return toDate(A(0)).getSeconds();
    case 'ISOWEEKNUM': { const d=toDate(A(0)); const target=new Date(d.getFullYear(),d.getMonth(),d.getDate());
      const dayNr=(target.getDay()+6)%7; target.setDate(target.getDate()-dayNr+3); const firstThursday=target.getTime();
      target.setMonth(0,1); if(target.getDay()!==4) target.setMonth(0, 1+((4-target.getDay())+7)%7);
      return 1+Math.round((firstThursday-target.getTime())/(7*86400000)); }

    /* ---- Logical ---- */
    case 'XOR': { let count=0; argsAst.forEach((_,i)=>{ if(toBool(A(i))) count++; }); return count%2===1; }
    case 'IFS': { for(let i=0;i<argsAst.length;i+=2){ if(toBool(A(i))) return A(i+1); } throw new SheetsError('#N/A'); }

    /* ---- Info ---- */
    case 'ISBLANK': { const v=A(0); return v===''||v==null; }
    case 'ISTEXT': { try{ return typeof A(0)==='string'; }catch(e){ return false; } }
    case 'ISNONTEXT': { try{ return typeof A(0)!=='string'; }catch(e){ return true; } }
    case 'ISLOGICAL': { try{ return typeof A(0)==='boolean'; }catch(e){ return false; } }
    case 'ISEVEN': return toNum(A(0))%2===0;
    case 'ISODD': return Math.abs(toNum(A(0))%2)===1;

    /* ---- Lookup / Array ---- */
    case 'ROW': { if(argsAst[0]===undefined) return ctx.ref ? parseRef(stripDollars(ctx.ref)).row+1 : 1;
      const node=raw(0); const refStr = node.type==='range'? node.from : node.ref; const p=parseRef(stripDollars(refStr||'')); return p? p.row+1 : 1; }
    case 'COLUMN': { if(argsAst[0]===undefined) return ctx.ref ? parseRef(stripDollars(ctx.ref)).col+1 : 1;
      const node=raw(0); const refStr = node.type==='range'? node.from : node.ref; const p=parseRef(stripDollars(refStr||'')); return p? p.col+1 : 1; }
    case 'ROWS': { const m=rangeMatrix(A(0)); return m.length; }
    case 'COLUMNS': { const m=rangeMatrix(A(0)); return m[0]? m[0].length : 0; }
    case 'TRANSPOSE': { const m=rangeMatrix(A(0)); const nR=m.length, nC=m[0]?m[0].length:0; const out=[];
      for(let c=0;c<nC;c++){ const row=[]; for(let r=0;r<nR;r++){ row.push(m[r][c]); } out.push(row); } return {__array:true, m: out.length?out:[['']]}; }
    case 'SEQUENCE': { const rows=toNum(A(0)); const cols=argsAst[1]!==undefined?toNum(A(1)):1; const start=argsAst[2]!==undefined?toNum(A(2)):1; const step=argsAst[3]!==undefined?toNum(A(3)):1;
      const out=[]; let v=start; for(let r=0;r<rows;r++){ const row=[]; for(let c=0;c<cols;c++){ row.push(v); v+=step; } out.push(row); } return {__array:true, m: out}; }

    default: throw new SheetsError('#NAME?');
  }
}

/* QUERY(): SELECT / WHERE (AND, OR, NOT, brackets) / GROUP BY / ORDER BY / LIMIT / LABEL.
   Columns are the letters of the sheet, text goes in single quotes: WHERE B = 'North' */
function runQuery(argsAst, ctx){
  const data = evalFormula(argsAst[0], ctx);
  const m = rangeMatrix(data).map(r=>r.map(single));
  const text = toText(evalFormula(argsAst[1], ctx)).trim();
  const bad = () => { throw new SheetsError('#VALUE!'); };
  const looksLikeHeader = m.length>1 && m[0].every(v=>typeof v==='string') && m[1].some(isNumeric);
  const headers = argsAst[2]!==undefined ? toNum(evalFormula(argsAst[2],ctx)) : looksLikeHeader ? 1 : 0;
  const head = headers>0 ? m[headers-1] : null;
  const width = m[0].length;
  const column = (letter)=>{
    const i = /^[A-Za-z]{1,2}$/.test(letter||'') ? letterToCol(letter.toUpperCase())-(data.c0||0) : -1;
    return i>=0 && i<width ? i : bad();
  };

  // Words, quoted text, numbers and signs of the query.
  const toks=[]; const re=/\s*(?:'([^']*)'|"([^"]*)"|(<>|!=|>=|<=|[<>=(),*])|(-?\d+(?:\.\d+)?)|([A-Za-z_]+))/y;
  let last=0;
  while(last<text.length && text.slice(last).trim()){
    re.lastIndex=last; const t=re.exec(text); if(!t) bad(); last=re.lastIndex;
    toks.push(t[1]!==undefined||t[2]!==undefined ? {text:t[1]!==undefined?t[1]:t[2]} : t[3] ? {sign:t[3]} : t[4] ? {num:parseFloat(t[4])} : {word:t[5]});
  }
  let pos=0;
  const isWord=(...w)=> w.every((x,i)=>toks[pos+i] && toks[pos+i].word && toks[pos+i].word.toUpperCase()===x);
  const take=(...w)=>{ if(!isWord(...w)) return false; pos+=w.length; return true; };
  const sign=(x)=>{ if(!toks[pos] || toks[pos].sign!==x) return false; pos++; return true; };
  const item=()=>{
    const w=toks[pos] && toks[pos].word; if(!w) bad(); pos++;
    if(!sign('(')) return {col:column(w)};
    const agg=w.toUpperCase(); if(!['SUM','COUNT','AVG','MAX','MIN'].includes(agg)) bad();
    const it={agg, col:column(toks[pos] && toks[pos].word)}; pos++; if(!sign(')')) bad();
    return it;
  };
  const list=(one)=>{ const out=[one()]; while(sign(',')) out.push(one()); return out; };
  const same=(a,b)=>a.col===b.col && a.agg===b.agg;

  // WHERE: a small tree of tests
  const value=()=>{
    if(take('DATE')){ const d=isoToDate(toks[pos] && toks[pos].text || ''); pos++; return d || bad(); }
    if(take('TRUE')) return true; if(take('FALSE')) return false;
    const t=toks[pos++]; if(!t) bad();
    return t.num!==undefined ? t.num : t.text!==undefined ? t.text : bad();
  };
  const orTest=()=>{ let l=andTest(); while(take('OR')){ const a=l, b=andTest(); l=r=>a(r)||b(r); } return l; };
  const andTest=()=>{ let l=oneTest(); while(take('AND')){ const a=l, b=oneTest(); l=r=>a(r)&&b(r); } return l; };
  const oneTest=()=>{
    if(take('NOT')){ const t=oneTest(); return r=>!t(r); }
    if(sign('(')){ const t=orTest(); if(!sign(')')) bad(); return t; }
    const {col}=item();
    if(take('IS','NOT','NULL')) return r=>!isBlank(r[col]);
    if(take('IS','NULL')) return r=>isBlank(r[col]);
    for(const [words,fn] of [[['CONTAINS'],(a,b)=>a.includes(b)],[['STARTS','WITH'],(a,b)=>a.startsWith(b)],[['ENDS','WITH'],(a,b)=>a.endsWith(b)]]){
      if(take(...words)){ const v=toText(value()); return r=>fn(toText(r[col]),v); }
    }
    const op=toks[pos] && toks[pos].sign; if(!['=','<>','!=','>','<','>=','<='].includes(op)) bad(); pos++;
    const v=value();
    return r=>{
      const cell=r[col]; if(isBlank(cell)) return false;
      if(typeof v==='string'){ const c=toText(cell); return op==='=' ? c===v : op==='<>'||op==='!=' ? c!==v : compareVals(c,v,op); } // text is case-sensitive here
      if(typeof cell!==typeof v && !isNumeric(cell) && !isoToDate(cell)) return op==='<>'||op==='!=';
      return compareVals(cell, v, op==='!='?'<>':op);
    };
  };

  let select=null, test=null, group=[], order=[], limit=Infinity; const labels=[];
  if(take('SELECT') && !sign('*')) select=list(item);
  if(take('WHERE')) test=orTest();
  if(take('GROUP','BY')) group=list(item);
  if(take('ORDER','BY')) order=list(()=>{ const it=item(); const desc=take('DESC'); if(!desc) take('ASC'); return {...it, desc}; });
  if(take('LIMIT')){ limit=toks[pos] ? toks[pos].num : bad(); pos++; }
  if(take('LABEL')) labels.push(...list(()=>({...item(), name:value()})));
  if(pos<toks.length) bad(); // an unknown or misplaced word
  if(!select) select=[...Array(width).keys()].map(col=>({col}));

  const rows=m.slice(headers).filter(r=>r.some(v=>!isBlank(v))).filter(r=>!test||test(r));
  const grouped=group.length>0 || select.some(s=>s.agg);
  // Every column that is not added up must be in GROUP BY, as in SQL.
  if(grouped && select.some(s=>!s.agg && !group.some(g=>same(g,s)))) bad();
  const groups=new Map();
  if(grouped) rows.forEach(r=>{ const key=JSON.stringify(group.map(g=>toText(r[g.col]))); if(!groups.has(key)) groups.set(key,[]); groups.get(key).push(r); });
  const cell=(set,it)=>{
    if(!it.agg) return set[0][it.col];
    const vals=set.map(r=>r[it.col]).filter(v=>!isBlank(v));
    if(it.agg==='COUNT') return vals.length;
    const nums=vals.filter(isNumeric).map(toNum);
    if(nums.length!==vals.length) bad(); // SUM of a text column
    if(!nums.length) return '';
    return it.agg==='SUM' ? nums.reduce((a,b)=>a+b,0) : it.agg==='AVG' ? average(nums) : it.agg==='MAX' ? Math.max(...nums) : Math.min(...nums);
  };
  const sets=grouped ? [...groups.values()] : rows.map(r=>[r]);
  // Without ORDER BY, groups come out in the order of their names.
  const sortBy=order.length ? order : group;
  sets.sort((a,b)=>{ for(const o of sortBy){ const d=orderVals(cell(a,o),cell(b,o)); if(d) return o.desc?-d:d; } return 0; });
  const out=sets.slice(0,limit).map(set=>select.map(it=>cell(set,it)));
  if(head || labels.length){
    out.unshift(select.map(it=>{
      const own=labels.find(l=>same(l,it)); if(own) return own.name;
      const name=head ? toText(head[it.col]) : '';
      return it.agg ? (it.agg.toLowerCase()+' '+name).trim() : name;
    }));
  }
  if(!out.length) throw new SheetsError('#N/A');
  return {__array:true, m:out};
}
