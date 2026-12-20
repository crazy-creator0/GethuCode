/**
 * Running React code (JSX) in lesson previews and react-code exercises.
 * JSX is compiled by the TypeScript worker (no type checks), React comes from
 * vendor/react-runtime.js (a development build, so learners see React's warnings),
 * and hooks are globals, so `import { useState } from "react"` lines are optional.
 */
import { tsTranspile } from './tsclient.js';

const GLOBALS = ['useState', 'useEffect', 'useLayoutEffect', 'useRef', 'useMemo', 'useCallback', 'useReducer', 'useContext',
  'createContext', 'useId', 'useTransition', 'useDeferredValue', 'useSyncExternalStore', 'useOptimistic', 'useActionState',
  'use', 'memo', 'forwardRef', 'lazy', 'startTransition', 'Fragment', 'StrictMode', 'Suspense', 'Children', 'cloneElement', 'isValidElement'];

function runtimeUrl() {
  return new URL('vendor/react-runtime.js', document.baseURI).href;
}

/** <head> HTML that loads React and exposes the hooks as globals. */
export function reactHead() {
  // Sandboxed frames have no real localStorage: give them an in-memory one so storage examples work.
  const storage = '<script>(function(){function mem(){var d={};return{getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[String(k)]=String(v)},removeItem:function(k){delete d[String(k)]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}}}' +
    '["localStorage","sessionStorage"].forEach(function(n){try{window[n].getItem("x")}catch(e){try{Object.defineProperty(window,n,{value:mem(),configurable:true})}catch(e2){}}})})();<\/script>';
  return storage + '<script src="' + runtimeUrl() + '"><\/script>' +
    '<script>var ' + GLOBALS.map(function (g) { return g + '=React.' + g; }).join(',') + ',createPortal=ReactDOM.createPortal,createRoot=ReactDOM.createRoot,flushSync=ReactDOM.flushSync;<\/script>';
}

/** If the code defines App and doesn't mount anything itself, render <App /> into #root. */
export function withMount(js, src) {
  if (/createRoot\s*\(/.test(src) || !/\b(function|const|let|var|class)\s+App\b/.test(src)) return js;
  return js + '\n;(function(){var el=document.getElementById("root");if(!el){el=document.createElement("div");el.id="root";document.body.prepend(el);}' +
    'var root=ReactDOM.createRoot(el);ReactDOM.flushSync(function(){root.render(React.createElement(App));});})();';
}

/** Compile learner JSX. Resolves to { errors, js } where js is ready to run after reactHead(). */
export async function prepareReact(src) {
  const out = await tsTranspile(src);
  return { errors: out.errors || [], js: withMount(out.js || '', src) };
}
