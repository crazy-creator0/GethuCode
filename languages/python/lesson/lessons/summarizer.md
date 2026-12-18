## Python Animlab Summarizer

<!-- RAW_HTML_START -->
<style>
:root{
  --bg:#0b0f1a; --panel:#111726; --panel2:#0f1420; --border:#232b40;
  --text:#e6e9f0; --muted:#93a0c2; --accent:#3ddc97; --accent2:#4fa3e0;
  --warn:#e0724f; --purple:#a78bfa; --yellow:#f2c94c;
}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font-family:ui-monospace,Menlo,Consolas,monospace;line-height:1.5}
a{color:var(--accent2);text-decoration:none}
a:hover{text-decoration:underline}

/* Layout */
.layout{display:flex;min-height:100vh}
nav.sidebar{
  width:280px;flex:0 0 280px;background:var(--panel);border-right:1px solid var(--border);
  position:sticky;top:0;height:100vh;overflow-y:auto;padding:18px 14px;
}
nav.sidebar h1{font-size:14px;color:var(--accent);margin:0 0 4px 0}
nav.sidebar .sub{font-size:11px;color:var(--muted);margin-bottom:16px}
nav.sidebar .unit{margin-top:14px}
nav.sidebar .unit-title{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--purple);margin-bottom:6px}
nav.sidebar ul{list-style:none;margin:0;padding:0}
nav.sidebar li{margin-bottom:2px}
nav.sidebar a{display:block;font-size:12px;color:var(--muted);padding:4px 8px;border-radius:5px}
nav.sidebar a:hover{background:var(--panel2);color:var(--text);text-decoration:none}

main{flex:1;min-width:0;padding:28px 34px 100px;max-width:980px}
.hero{border:1px solid var(--border);background:linear-gradient(135deg,#131a2c,#0d1220);border-radius:14px;padding:24px 26px;margin-bottom:34px}
.hero h1{margin:0 0 8px;font-size:22px;color:var(--text)}
.hero p{margin:0;color:var(--muted);font-size:13px}
.hero .badges{margin-top:14px;display:flex;gap:8px;flex-wrap:wrap}
.badge{font-size:11px;background:var(--panel2);border:1px solid var(--border);padding:4px 9px;border-radius:20px;color:var(--accent2)}

section.chapter{
  border:1px solid var(--border);background:var(--panel);border-radius:12px;
  padding:22px 24px;margin-bottom:22px;scroll-margin-top:20px;
}
section.chapter h2{margin:0 0 4px;font-size:17px;color:var(--text)}
section.chapter h2 .num{color:var(--accent);margin-right:8px}
section.chapter .desc{color:var(--muted);font-size:12.5px;margin:6px 0 14px}
.labs-checklist{font-size:11.5px;color:var(--muted);background:var(--panel2);border:1px solid var(--border);
  border-radius:8px;padding:10px 12px;margin-bottom:14px}
.labs-checklist b{color:var(--purple);display:block;margin-bottom:4px;font-size:11px;text-transform:uppercase;letter-spacing:.05em}
.labs-checklist .lab{display:inline-block;background:#0d1220;border:1px solid #232b40;border-radius:5px;
  padding:2px 7px;margin:2px 3px 2px 0;color:#c9d4ea;cursor:pointer;font-family:inherit;font-size:inherit}
.labs-checklist .lab:hover{background:var(--accent);color:#0b0f1a}
.challenges{font-size:11.5px;color:var(--accent);margin-bottom:16px}
.challenges b{color:var(--yellow);text-transform:uppercase;letter-spacing:.05em;font-size:10.5px;margin-right:6px}

.scene{
  background:#0a0e18;border:1px solid var(--border);border-radius:10px;
  padding:18px;min-height:120px;display:flex;align-items:center;justify-content:center;
  gap:10px;overflow:hidden;position:relative;margin-bottom:6px;
}
.scene-caption{font-size:10.5px;color:var(--muted);text-align:center;margin-top:6px}

/* ===== Reusable animation engines ===== */

/* 1. typing cursor */
.type-line{font-size:13px;color:var(--accent);border-right:2px solid var(--accent);white-space:nowrap;overflow:hidden;
  animation:typing 3s steps(24) infinite, blink .7s step-end infinite;}
@keyframes typing{0%,10%{width:0}50%,60%{width:15ch}90%,100%{width:0}}
@keyframes blink{50%{border-color:transparent}}

/* 2. swap boxes */
.swap-wrap{display:flex;gap:24px;align-items:center}
.swap-box{width:56px;height:40px;border-radius:6px;background:var(--accent2);display:flex;align-items:center;justify-content:center;font-size:13px;color:#0b0f1a;font-weight:700;animation:swapA 3s ease-in-out infinite}
.swap-box.b{background:var(--accent);animation:swapB 3s ease-in-out infinite}
@keyframes swapA{0%,40%{transform:translateX(0)}50%,90%{transform:translateX(80px)}100%{transform:translateX(0)}}
@keyframes swapB{0%,40%{transform:translateX(0)}50%,90%{transform:translateX(-80px)}100%{transform:translateX(0)}}

/* 3. type palette swatches */
.palette{display:flex;gap:8px}
.swatch{width:36px;height:36px;border-radius:8px;animation:pop 2.4s ease-in-out infinite}
.swatch:nth-child(1){background:var(--accent2);animation-delay:0s}
.swatch:nth-child(2){background:var(--accent);animation-delay:.2s}
.swatch:nth-child(3){background:var(--yellow);animation-delay:.4s}
.swatch:nth-child(4){background:var(--purple);animation-delay:.6s}
.swatch:nth-child(5){background:var(--warn);animation-delay:.8s}
@keyframes pop{0%,100%{transform:scale(1)}50%{transform:scale(1.25)}}

/* 4. mutable vs immutable */
.immut-wrap{display:flex;gap:30px;align-items:center;font-size:11px;color:var(--muted)}
.lockbox{width:60px;height:44px;border:2px solid var(--accent2);border-radius:6px;display:flex;align-items:center;justify-content:center;color:var(--accent2)}
.mutbox{width:60px;height:44px;border:2px dashed var(--accent);border-radius:6px;display:flex;align-items:center;justify-content:center;color:var(--accent);animation:jiggle 1.6s ease-in-out infinite}
@keyframes jiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-4deg)}75%{transform:rotate(4deg)}}

/* 5. operator wheel */
.wheel{width:90px;height:90px;border-radius:50%;border:2px dashed var(--purple);position:relative;animation:spin 8s linear infinite}
.wheel span{position:absolute;font-size:12px;color:var(--accent)}
.wheel span:nth-child(1){top:2px;left:40px}
.wheel span:nth-child(2){top:40px;right:2px}
.wheel span:nth-child(3){bottom:2px;left:40px}
.wheel span:nth-child(4){top:40px;left:2px}
@keyframes spin{100%{transform:rotate(360deg)}}

/* 6. chain transform (strings) */
.chain{display:flex;align-items:center;gap:6px;font-size:11px}
.chain .blk{background:var(--panel2);border:1px solid var(--border);border-radius:6px;padding:6px 9px;color:var(--muted);animation:chainpulse 3s ease-in-out infinite}
.chain .blk:nth-child(1){animation-delay:0s}
.chain .blk:nth-child(3){animation-delay:.6s}
.chain .blk:nth-child(5){animation-delay:1.2s}
.chain .arrow{color:var(--accent)}
@keyframes chainpulse{0%,20%,100%{color:var(--muted);border-color:var(--border)}30%,50%{color:var(--accent);border-color:var(--accent)}}

/* 7. mirror / palindrome */
.mirror{display:flex;gap:2px;font-size:16px;color:var(--accent2)}
.mirror .rev{display:inline-block;animation:flipmirror 3s ease-in-out infinite}
@keyframes flipmirror{0%,40%{transform:scaleX(1)}50%,90%{transform:scaleX(-1)}100%{transform:scaleX(1)}}

/* 8. pipeline / function chaining */
.pipe{display:flex;align-items:center;gap:8px}
.pipe .node{width:34px;height:34px;border-radius:50%;background:var(--panel2);border:2px solid var(--accent2);display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--accent2)}
.pipe .dot{width:8px;height:8px;border-radius:50%;background:var(--accent);animation:travel 2.4s linear infinite}
.pipe-track{position:relative;flex:1;height:2px;background:var(--border);margin:0 -4px}
@keyframes travel{0%{margin-left:0}100%{margin-left:calc(100% - 8px)}}

/* 9. conversation bubbles */
.chat{display:flex;flex-direction:column;gap:6px;font-size:11px}
.bubble{padding:5px 10px;border-radius:12px;max-width:160px;animation:rise .5s ease both}
.bubble.left{background:var(--panel2);border:1px solid var(--border);align-self:flex-start;animation-delay:.2s}
.bubble.right{background:var(--accent);color:#0b0f1a;align-self:flex-end;animation-delay:1.4s}
@keyframes rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}

/* 10. border draw (ascii canvas) */
.border-draw{width:120px;height:70px;border-radius:6px;border:2px solid var(--accent);
  animation:drawborder 2.6s ease-in-out infinite; display:flex;align-items:center;justify-content:center;color:var(--accent);font-size:11px}
@keyframes drawborder{0%{clip-path:inset(0 100% 100% 0)}50%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 100% 100% 0)}}

/* 11. fork road (branching) */
.fork{position:relative;width:140px;height:80px}
.fork .line{position:absolute;background:var(--border);width:2px;height:36px;left:69px;top:0}
.fork .branch{position:absolute;width:2px;height:36px;background:var(--accent2);top:36px;transform-origin:top center}
.fork .b1{left:69px;transform:rotate(-30deg)}
.fork .b2{left:69px;transform:rotate(30deg)}
.fork .ball{position:absolute;width:8px;height:8px;background:var(--accent);border-radius:50%;left:65px;top:0;animation:forkmove 3s ease-in-out infinite}
@keyframes forkmove{0%{top:0;left:65px}45%{top:36px;left:65px}70%{top:70px;left:30px}100%{top:0;left:65px}}

/* 12. ticking counter (fizzbuzz) */
.ticker{font-size:20px;color:var(--accent);font-weight:700;animation:tickfade 1.4s ease-in-out infinite}
@keyframes tickfade{0%,100%{opacity:.3}50%{opacity:1}}

/* 13. loop arrows */
.loopring{width:70px;height:70px;border:3px solid var(--accent2);border-top-color:var(--accent);border-radius:50%;animation:spin 1.6s linear infinite}

/* 14. pattern match shapes */
.matchrow{display:flex;gap:10px;align-items:center}
.matchshape{width:28px;height:28px;background:var(--panel2);border:2px solid var(--border);animation:matchhi 3s ease-in-out infinite}
.matchshape.circle{border-radius:50%}
.matchshape:nth-child(1){animation-delay:0s}
.matchshape:nth-child(2){animation-delay:1s}
.matchshape:nth-child(3){animation-delay:2s}
@keyframes matchhi{0%,15%,100%{border-color:var(--border)}20%,30%{border-color:var(--accent);background:#123}}

/* 15. checkerboard grid fill */
.checker{display:grid;grid-template-columns:repeat(6,16px);grid-template-rows:repeat(4,16px);gap:2px}
.checker div{background:var(--panel2);animation:checkfill 2.4s ease-in-out infinite}
.checker div:nth-child(odd){animation-delay:.1s}
@keyframes checkfill{0%,100%{background:var(--panel2)}50%{background:var(--accent2)}}

/* 16. array boxes shuffle */
.arrbox-row{display:flex;gap:5px}
.arrbox{width:30px;height:30px;background:var(--panel2);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--muted);animation:sortbounce 2.4s ease-in-out infinite}
.arrbox:nth-child(1){animation-delay:0s}.arrbox:nth-child(2){animation-delay:.15s}
.arrbox:nth-child(3){animation-delay:.3s}.arrbox:nth-child(4){animation-delay:.45s}
.arrbox:nth-child(5){animation-delay:.6s}
@keyframes sortbounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px);color:var(--accent)}}

/* 17. stack push/pop */
.stackcol{display:flex;flex-direction:column-reverse;gap:3px;width:60px}
.stackitem{height:18px;background:var(--accent2);border-radius:3px;animation:stackpop 2.4s ease-in-out infinite}
.stackitem:nth-child(3){animation-delay:0s}
.stackitem:nth-child(2){animation-delay:0s}
.stackitem:nth-child(1){animation:stackpoptop 2.4s ease-in-out infinite}
@keyframes stackpoptop{0%,60%{opacity:1;transform:translateX(0)}75%{opacity:0;transform:translateX(30px)}90%,100%{opacity:1;transform:translateX(0)}}

/* 18. locked box (tuple) */
.tuplebox{width:80px;height:44px;border:2px solid var(--purple);border-radius:6px;display:flex;align-items:center;justify-content:center;color:var(--purple);font-size:16px;position:relative}
.tuplebox::after{content:"🔒";position:absolute;top:-10px;right:-10px;font-size:14px;animation:pop 2s ease-in-out infinite}

/* 19. key -> value arrows (dict) */
.kv-row{display:flex;align-items:center;gap:6px;font-size:11px}
.kv-key,.kv-val{background:var(--panel2);border:1px solid var(--border);border-radius:5px;padding:4px 8px}
.kv-arrow{color:var(--accent);animation:arrowmove 1.6s ease-in-out infinite}
@keyframes arrowmove{0%,100%{transform:translateX(0)}50%{transform:translateX(4px)}}

/* 20. venn diagram (sets) */
.venn{position:relative;width:110px;height:70px}
.venn .circ{position:absolute;width:60px;height:60px;border-radius:50%;opacity:.55;animation:vennpulse 3s ease-in-out infinite}
.venn .c1{background:var(--accent2);left:6px;top:5px}
.venn .c2{background:var(--accent);left:44px;top:5px;animation-delay:.3s}
@keyframes vennpulse{0%,100%{opacity:.45}50%{opacity:.8}}

/* 21. color grid mosaic */
.mosaic{display:grid;grid-template-columns:repeat(8,10px);grid-template-rows:repeat(5,10px);gap:1px}
.mosaic div{animation:mosaicshift 4s ease-in-out infinite}
@keyframes mosaicshift{0%,100%{filter:hue-rotate(0deg)}50%{filter:hue-rotate(120deg)}}

/* 22. funnel (comprehensions) */
.funnel{width:0;height:0;border-left:34px solid transparent;border-right:34px solid transparent;border-top:44px solid var(--panel2);position:relative}
.funnel .drop{position:absolute;width:6px;height:6px;background:var(--accent);border-radius:50%;top:-40px;left:-3px;animation:drop 1.8s linear infinite}
@keyframes drop{0%{top:-40px;opacity:0}20%{opacity:1}90%{top:20px;opacity:1}100%{top:24px;opacity:0}}

/* 23. conveyor belt (generators) */
.conveyor{width:150px;height:22px;background:repeating-linear-gradient(90deg,var(--panel2) 0 10px,var(--border) 10px 12px);border-radius:4px;overflow:hidden;position:relative}
.conveyor .item{position:absolute;top:2px;width:16px;height:16px;background:var(--accent);border-radius:3px;animation:belt 2.6s linear infinite}
@keyframes belt{0%{left:-20px}100%{left:150px}}

/* 24. chain links (itertools) */
.linkchain{display:flex}
.link{width:22px;height:14px;border:3px solid var(--accent2);border-radius:8px;margin-left:-6px;animation:linkspin 3s ease-in-out infinite}
.link:nth-child(even){border-color:var(--accent)}
@keyframes linkspin{0%,100%{transform:rotate(0)}50%{transform:rotate(8deg)}}

/* 25. wave pattern */
.wave{display:flex;align-items:flex-end;gap:3px;height:50px}
.wave span{width:6px;background:var(--accent2);animation:wavey 1.4s ease-in-out infinite}
.wave span:nth-child(2n){animation-delay:.15s;background:var(--accent)}
.wave span:nth-child(3n){animation-delay:.3s}
@keyframes wavey{0%,100%{height:10px}50%{height:44px}}

/* 26. nested tree (recursion) */
.tree{font-size:11px;color:var(--muted);text-align:left}
.tree .branch{margin-left:16px;border-left:1px dashed var(--border);padding-left:10px;animation:fadein 2.4s ease-in-out infinite}
.tree .branch:nth-child(1){animation-delay:.3s}
@keyframes fadein{0%,100%{opacity:.3}50%{opacity:1}}

/* 27. stack frame tower */
.tower{display:flex;flex-direction:column-reverse;gap:3px}
.towerlvl{width:100px;height:16px;background:var(--panel2);border:1px solid var(--accent2);border-radius:3px;font-size:9px;color:var(--accent2);text-align:center;animation:towerbuild 3s ease-in-out infinite}
.towerlvl:nth-child(1){animation-delay:0s}.towerlvl:nth-child(2){animation-delay:.2s}
.towerlvl:nth-child(3){animation-delay:.4s}.towerlvl:nth-child(4){animation-delay:.6s}
@keyframes towerbuild{0%,20%{opacity:0;transform:scaleX(0)}40%,80%{opacity:1;transform:scaleX(1)}100%{opacity:0;transform:scaleX(0)}}

/* 28. sierpinski-ish fractal via nested triangles (css borders) */
.tri{width:0;height:0;border-left:30px solid transparent;border-right:30px solid transparent;border-bottom:52px solid var(--accent2);position:relative;animation:fracpulse 3s ease-in-out infinite}
.tri::before{content:"";position:absolute;left:-15px;top:26px;width:0;height:0;border-left:15px solid transparent;border-right:15px solid transparent;border-bottom:26px solid var(--bg)}
@keyframes fracpulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.4)}}

/* 29. sort bars */
.sortbars{display:flex;align-items:flex-end;gap:4px;height:60px}
.sortbars span{width:10px;background:var(--accent2);animation:barsort 2.2s ease-in-out infinite}
.sortbars span:nth-child(2){animation-delay:.1s}.sortbars span:nth-child(3){animation-delay:.2s}
.sortbars span:nth-child(4){animation-delay:.3s}.sortbars span:nth-child(5){animation-delay:.4s}

/* 30. split-merge */
.splitmerge{display:flex;flex-direction:column;gap:4px;font-size:10px;color:var(--muted)}
.sm-row{display:flex;gap:4px}
.sm-row div{background:var(--panel2);border:1px solid var(--border);padding:2px 6px;border-radius:4px;animation:smpulse 2.6s ease-in-out infinite}
@keyframes smpulse{0%,100%{opacity:.4}50%{opacity:1;border-color:var(--accent)}}

/* 31. narrowing range (binary search) */
.narrowtrack{position:relative;width:160px;height:10px;background:var(--panel2);border-radius:5px}
.narrowfill{position:absolute;height:100%;background:var(--accent);border-radius:5px;animation:narrow 3s ease-in-out infinite}
@keyframes narrow{0%{left:0;width:160px}50%{left:60px;width:40px}100%{left:0;width:160px}}

/* 32. closures nested circles */
.nestcirc{position:relative;width:90px;height:90px}
.nestcirc .c{position:absolute;border:2px dashed var(--accent2);border-radius:50%}
.nestcirc .c1{width:90px;height:90px;top:0;left:0}
.nestcirc .c2{width:56px;height:56px;top:17px;left:17px;border-color:var(--accent)}
.nestcirc .dot{position:absolute;width:8px;height:8px;background:var(--yellow);border-radius:50%;top:40px;left:40px;animation:pop 2s ease-in-out infinite}

/* 33. wrapping layers (decorators) */
.wraplayers{position:relative;width:90px;height:60px}
.wraplayers div{position:absolute;border:2px solid;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:9px;animation:wrapin 3s ease-in-out infinite}
.wl1{width:90px;height:60px;top:0;left:0;border-color:var(--accent2);color:var(--accent2);animation-delay:0s !important}
.wl2{width:64px;height:40px;top:10px;left:13px;border-color:var(--accent);color:var(--accent);animation-delay:.2s !important}
.wl3{width:36px;height:20px;top:20px;left:27px;border-color:var(--yellow);color:var(--yellow);animation-delay:.4s !important}
@keyframes wrapin{0%,100%{opacity:.4}50%{opacity:1}}

/* 34. blueprint -> object */
.blueprint{display:flex;align-items:center;gap:14px}
.bp-card{width:50px;height:36px;border:2px dashed var(--muted);border-radius:6px}
.bp-obj{width:34px;height:34px;border-radius:6px;background:var(--accent2);animation:spawnobj 2.4s ease-in-out infinite}
.bp-obj:nth-child(3){animation-delay:.3s;background:var(--accent)}
@keyframes spawnobj{0%{transform:scale(0);opacity:0}30%{transform:scale(1);opacity:1}100%{transform:scale(1);opacity:1}}

/* 35. 4 pillar icon grid */
.pillars{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;font-size:9px;color:var(--muted)}
.pillar{background:var(--panel2);border:1px solid var(--border);border-radius:6px;padding:8px;text-align:center;animation:pillarpulse 3.2s ease-in-out infinite}
.pillar:nth-child(1){animation-delay:0s}.pillar:nth-child(2){animation-delay:.4s}
.pillar:nth-child(3){animation-delay:.8s}.pillar:nth-child(4){animation-delay:1.2s}
@keyframes pillarpulse{0%,80%,100%{border-color:var(--border)}90%{border-color:var(--accent)}}

/* 36. gear + circle (properties) */
.gearwrap{font-size:28px;animation:spin 5s linear infinite;display:inline-block}

/* 37. inheritance tree */
.itree{font-size:10px;color:var(--muted);text-align:center}
.itree .parent{background:var(--panel2);border:1px solid var(--accent2);border-radius:5px;padding:4px 10px;display:inline-block;margin-bottom:8px}
.itree .children{display:flex;gap:10px;justify-content:center}
.itree .child{background:var(--panel2);border:1px solid var(--accent);border-radius:5px;padding:4px 8px;animation:fadein 2.4s ease-in-out infinite}

/* 38. badges (typing) */
.typebadges{display:flex;gap:6px;flex-wrap:wrap}
.typebadge{font-size:9px;border:1px solid var(--accent2);color:var(--accent2);padding:3px 8px;border-radius:12px;animation:badgepulse 2.8s ease-in-out infinite}
.typebadge:nth-child(2n){border-color:var(--accent);color:var(--accent);animation-delay:.4s}
@keyframes badgepulse{0%,100%{opacity:.5}50%{opacity:1}}

/* 39. puzzle piece match (protocol) */
.puzzle{display:flex;align-items:center}
.pz{width:36px;height:36px;background:var(--panel2);border:2px solid var(--accent2);position:relative;animation:pzmove 2.6s ease-in-out infinite}
.pz2{width:36px;height:36px;background:var(--panel2);border:2px solid var(--accent);margin-left:-2px}
@keyframes pzmove{0%,100%{transform:translateX(0)}50%{transform:translateX(-6px)}}

/* 40. schema grid (typed dict) */
.schemagrid{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;font-size:8.5px}
.schemagrid div{background:var(--panel2);border:1px solid var(--border);padding:4px;text-align:center;color:var(--muted);animation:pillarpulse 3s ease-in-out infinite}

/* 41. lock icon pulsing (type safe engine) */
.lockicon{font-size:34px;animation:pop 2.2s ease-in-out infinite;color:var(--accent)}

/* 42. try/catch net */
.net{position:relative;width:120px;height:60px}
.net .ball{position:absolute;width:10px;height:10px;background:var(--warn);border-radius:50%;left:55px;animation:fallcatch 2.4s ease-in infinite}
.net .netline{position:absolute;bottom:6px;left:0;right:0;height:2px;background:repeating-linear-gradient(90deg,var(--accent) 0 6px,transparent 6px 10px)}
@keyframes fallcatch{0%{top:0}80%{top:44px}100%{top:44px}}

/* 43. exception hierarchy */
.exctree{font-size:9px;color:var(--muted);text-align:center}

/* 44. log ticker stream */
.logstream{display:flex;flex-direction:column;gap:3px;font-size:9px;color:var(--muted);width:180px}
.logline{background:var(--panel2);border-left:2px solid var(--accent);padding:2px 6px;animation:logscroll .1s;white-space:nowrap;overflow:hidden}

/* 45. conveyor with error branch (robust pipeline) */
.errbranch{display:flex;align-items:center;gap:6px;font-size:9px}
.errdot{width:8px;height:8px;border-radius:50%;background:var(--accent);animation:errmove 3s linear infinite}
@keyframes errmove{0%{transform:translateX(0);background:var(--accent)}70%{transform:translateX(90px);background:var(--accent)}85%{background:var(--warn)}100%{transform:translateX(0)}}

/* 46. folder tree expand */
.foldertree{font-size:10px;color:var(--muted);text-align:left}
.foldertree .item{padding-left:12px;border-left:1px dashed var(--border);animation:fadein 2.6s ease-in-out infinite}

/* 47. table transform to braces (csv/json) */
.transform-io{display:flex;align-items:center;gap:10px;font-size:11px}
.io-box{padding:8px 10px;border:1px solid var(--border);border-radius:6px;background:var(--panel2);animation:iomorph 3s ease-in-out infinite}
@keyframes iomorph{0%,45%{color:var(--accent2)}55%,100%{color:var(--accent)}}

/* 48. terminal flags (CLI) */
.flags{display:flex;gap:6px;font-size:10px}
.flag{background:var(--panel2);border:1px solid var(--accent2);border-radius:4px;padding:3px 7px;color:var(--accent2);animation:flagpop 2.6s ease-in-out infinite}
.flag:nth-child(2){animation-delay:.3s;border-color:var(--accent);color:var(--accent)}
@keyframes flagpop{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}

/* 49. table join venn (SQL) */
.joinvenn{position:relative;width:130px;height:70px}
.joinvenn .jc{position:absolute;width:60px;height:60px;border-radius:50%;border:2px solid;animation:vennpulse 3s ease-in-out infinite}
.joinvenn .j1{border-color:var(--accent2);left:6px;top:5px}
.joinvenn .j2{border-color:var(--accent);left:44px;top:5px;animation-delay:.4s}

/* 50. class -> table mapping arrows */
.ormrow{display:flex;align-items:center;gap:10px;font-size:10px}
.ormbox{background:var(--panel2);border:1px solid var(--border);border-radius:6px;padding:6px 10px}
.ormarrow{color:var(--accent);animation:arrowmove 1.6s ease-in-out infinite}

/* 51. all-or-nothing lock (transactions) */
.txnlock{display:flex;gap:6px}
.txnitem{width:20px;height:20px;border-radius:4px;background:var(--accent2);animation:txnflash 2.4s ease-in-out infinite}
@keyframes txnflash{0%,40%{background:var(--accent2)}50%{background:var(--warn)}60%,100%{background:var(--accent2)}}

/* 52. checklist ticks (testing) */
.checklist{display:flex;flex-direction:column;gap:5px;font-size:11px}
.checkitem{display:flex;align-items:center;gap:6px;color:var(--muted)}
.checkitem .tick{color:var(--accent);opacity:0;animation:tickin 3s ease-in-out infinite}
.checkitem:nth-child(1) .tick{animation-delay:0s}
.checkitem:nth-child(2) .tick{animation-delay:.5s}
.checkitem:nth-child(3) .tick{animation-delay:1s}
@keyframes tickin{0%,10%,100%{opacity:0}20%,90%{opacity:1}}

/* 53. progress bar fill (coverage) */
.progwrap{width:160px;height:12px;background:var(--panel2);border-radius:6px;overflow:hidden;border:1px solid var(--border)}
.progfill{height:100%;background:linear-gradient(90deg,var(--accent2),var(--accent));animation:progfill 3s ease-in-out infinite}
@keyframes progfill{0%{width:10%}100%{width:96%}}

/* 54. route diagram (fastapi) */
.routes{display:flex;flex-direction:column;gap:4px;font-size:9px}
.routeline{display:flex;gap:6px;align-items:center;color:var(--muted)}
.method{padding:1px 6px;border-radius:3px;font-weight:700}
.get{background:#123;color:var(--accent2)}.post{background:#132;color:var(--accent)}.del{background:#311;color:var(--warn)}

/* 55. injection arrow (dependencies) */
.inject{display:flex;align-items:center;gap:8px}
.inject-arrow{animation:arrowmove 1.4s ease-in-out infinite;color:var(--accent)}

/* 56. ping pong request/response */
.pingpong{position:relative;width:140px;height:30px}
.pingpong .ball2{position:absolute;width:10px;height:10px;background:var(--accent);border-radius:50%;top:10px;animation:pingpong 2s ease-in-out infinite}
@keyframes pingpong{0%,100%{left:0}50%{left:126px}}

/* 57. graphql query shape */
.gqlshape{font-size:9px;color:var(--muted);text-align:left;line-height:1.7}
.gqlshape .field{color:var(--accent);animation:pillarpulse 2.6s ease-in-out infinite}

/* 58. parallel timeline bars (async) */
.timelinebars{display:flex;flex-direction:column;gap:4px}
.tbar{height:8px;background:var(--panel2);border-radius:4px;overflow:hidden}
.tbar div{height:100%;background:var(--accent2);animation:tbargrow 2.4s ease-in-out infinite}
.tbar:nth-child(2) div{animation-delay:.2s;background:var(--accent)}
.tbar:nth-child(3) div{animation-delay:.4s;background:var(--yellow)}
@keyframes tbargrow{0%{width:0}60%,100%{width:100%}}

/* 59. converging arrows (gather) */
.converge{position:relative;width:100px;height:60px}
.converge .src{position:absolute;width:8px;height:8px;background:var(--accent2);border-radius:50%;animation:convergemove 2.4s ease-in-out infinite}
@keyframes convergemove{0%{transform:translate(0,0)}100%{transform:translate(40px,25px)}}

/* 60. gate limited slots (semaphore) */
.gate{display:flex;gap:4px;align-items:center}
.gateslot{width:16px;height:24px;border:2px solid var(--accent2);border-radius:3px}
.gateslot.full{background:var(--accent2);animation:slotflash 2s ease-in-out infinite}
@keyframes slotflash{0%,100%{opacity:1}50%{opacity:.3}}

/* 61. broadcast (websockets) */
.broadcast{position:relative;width:100px;height:80px}
.broadcast .center{position:absolute;left:44px;top:34px;width:12px;height:12px;border-radius:50%;background:var(--accent)}
.broadcast .ring{position:absolute;left:44px;top:34px;width:12px;height:12px;border-radius:50%;border:2px solid var(--accent2);animation:ripple 2s ease-out infinite}
.broadcast .ring:nth-child(3){animation-delay:.6s}
@keyframes ripple{0%{width:12px;height:12px;left:44px;top:34px;opacity:1}100%{width:90px;height:90px;left:5px;top:-5px;opacity:0}}

/* 62. binary pipe (grpc) */
.binarypipe{font-size:10px;color:var(--accent2);letter-spacing:2px;animation:tickfade 1.6s ease-in-out infinite}

/* 63. shield icon */
.shield{font-size:34px;color:var(--accent);animation:pop 2.4s ease-in-out infinite}

/* 64. hash lock animation (password) */
.hashflow{display:flex;align-items:center;gap:8px;font-size:9px;color:var(--muted)}

/* 65. filter funnel validation */
.validfunnel{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:9px;color:var(--muted)}

/* 66. blocked arrow (ssrf) */
.blocked{position:relative;width:100px;height:20px}
.blocked .arrow2{position:absolute;height:2px;background:var(--warn);top:9px;animation:blockmove 2.4s ease-in-out infinite}
@keyframes blockmove{0%{width:0;left:0}60%{width:70px;left:0}70%,100%{width:70px;left:0;background:var(--warn)}}

/* 67. scan animation (audit) */
.scanline{position:relative;width:110px;height:40px;border:1px solid var(--border);overflow:hidden}
.scanline .beam{position:absolute;top:0;bottom:0;width:6px;background:var(--accent);opacity:.6;animation:scanmove 2s linear infinite}
@keyframes scanmove{0%{left:-6px}100%{left:110px}}

/* 68. token flow (jwt) */
.tokenflow{display:flex;align-items:center;gap:6px;font-size:9px}
.token{background:var(--panel2);border:1px solid var(--yellow);color:var(--yellow);border-radius:4px;padding:3px 7px;animation:travel2 2.4s ease-in-out infinite}
@keyframes travel2{0%{transform:translateX(0)}100%{transform:translateX(60px)}}

/* 69. blocked script (csp) */
.cspblock{font-size:10px;color:var(--warn);animation:tickfade 1.6s ease-in-out infinite}

/* 70. JSON log stream */
.jsonlog{font-size:9px;color:var(--muted);text-align:left}

/* 71. env vars flowing in */
.envflow{display:flex;flex-direction:column;gap:3px;font-size:9px}
.envvar{background:var(--panel2);border:1px solid var(--border);border-radius:4px;padding:2px 6px;animation:envin 2.6s ease-in-out infinite}
@keyframes envin{0%{transform:translateX(-20px);opacity:0}30%,70%{transform:translateX(0);opacity:1}100%{transform:translateX(20px);opacity:0}}

/* 72. layered box (docker) */
.dockerlayers{display:flex;flex-direction:column-reverse;gap:2px}
.dlayer{width:80px;height:14px;border-radius:2px;animation:towerbuild 3.2s ease-in-out infinite}
.dlayer:nth-child(1){background:var(--accent2);animation-delay:0s}
.dlayer:nth-child(2){background:var(--accent);animation-delay:.3s}
.dlayer:nth-child(3){background:var(--yellow);animation-delay:.6s}

/* 73. pipeline stages (cicd) */
.cicdstages{display:flex;gap:4px;font-size:8px}
.cicdstage{background:var(--panel2);border:1px solid var(--border);border-radius:4px;padding:5px 6px;color:var(--muted);animation:pillarpulse 3.2s ease-in-out infinite}
.cicdstage:nth-child(1){animation-delay:0s}.cicdstage:nth-child(2){animation-delay:.4s}
.cicdstage:nth-child(3){animation-delay:.8s}.cicdstage:nth-child(4){animation-delay:1.2s}

/* 74. flame graph bars (profiling) */
.flamebars{display:flex;align-items:flex-end;gap:2px;height:40px}
.flamebars span{width:8px;background:linear-gradient(0deg,var(--warn),var(--yellow));animation:barsort 2s ease-in-out infinite}

/* 75. frontend<->backend arrow */
.bridge{display:flex;align-items:center;gap:10px;font-size:10px}
.bridgebox{background:var(--panel2);border:1px solid var(--accent2);border-radius:6px;padding:8px 10px}
.bridgearrow{animation:arrowmove 1.6s ease-in-out infinite;color:var(--accent)}

/* 76. login token animation reuse tokenflow */

/* 77. CRUD UI mockup */
.crudmock{display:flex;flex-direction:column;gap:3px;font-size:8px}
.crudrow{background:var(--panel2);border:1px solid var(--border);border-radius:3px;padding:3px 6px;animation:fadein 2.4s ease-in-out infinite}

/* 78. error bubble propagate */
.errprop{display:flex;align-items:center;gap:6px;font-size:9px}
.errbubble{background:var(--panel2);border:1px solid var(--warn);color:var(--warn);border-radius:10px;padding:3px 8px;animation:travel2 2.4s ease-in-out infinite}

/* 79. cache hit/miss */
.cachehm{display:flex;gap:10px;font-size:10px}
.cachebox{border:2px solid;border-radius:6px;padding:6px 10px;animation:cacheflash 3s ease-in-out infinite}
.cachebox.hit{border-color:var(--accent);color:var(--accent)}
.cachebox.miss{border-color:var(--warn);color:var(--warn);animation-delay:1.5s}
@keyframes cacheflash{0%,40%,100%{opacity:.35}50%,60%{opacity:1}}

/* 80. distributed nodes (redis) */
.nodes{position:relative;width:110px;height:70px}
.nodes .node2{position:absolute;width:14px;height:14px;border-radius:50%;background:var(--accent2);animation:pop 2.4s ease-in-out infinite}

/* 81. queue processing */
.queueproc{display:flex;gap:4px}
.qitem{width:20px;height:20px;background:var(--panel2);border:1px solid var(--accent2);border-radius:3px;animation:qmove 2.4s linear infinite}
@keyframes qmove{0%{transform:translateX(0);opacity:1}90%{transform:translateX(70px);opacity:1}100%{transform:translateX(80px);opacity:0}}

/* 82. page flip */
.pageflip{width:50px;height:64px;background:var(--panel2);border:1px solid var(--border);border-radius:4px;position:relative;perspective:200px}
.pageflip::after{content:"";position:absolute;inset:0;background:var(--accent2);border-radius:4px;transform-origin:left;animation:flip 2.4s ease-in-out infinite}
@keyframes flip{0%,100%{transform:rotateY(0)}50%{transform:rotateY(-140deg)}}

/* 83. v1/v2 branch */
.vbranch{font-size:9px;color:var(--muted)}

/* 84. traffic light gate (rate limit) */
.trafficlight{display:flex;flex-direction:column;gap:3px;width:16px}
.tlight{width:16px;height:16px;border-radius:50%;background:#222;animation:tlcycle 3s ease-in-out infinite}
.tlight:nth-child(1){animation-delay:0s;--c:var(--warn)}
.tlight:nth-child(2){animation-delay:1s;--c:var(--yellow)}
.tlight:nth-child(3){animation-delay:2s;--c:var(--accent)}
@keyframes tlcycle{0%,25%,100%{background:#222}5%,20%{background:var(--c)}}

/* 85. heartbeat pulse */
.heartbeat{width:70px;height:30px}
.heartbeat svg{animation:none}
.hbline{stroke:var(--accent);stroke-width:2;fill:none;stroke-dasharray:120;animation:hbdraw 1.8s linear infinite}
@keyframes hbdraw{0%{stroke-dashoffset:120}100%{stroke-dashoffset:-120}}

/* 86. live bar chart (metrics) */
.livebars{display:flex;align-items:flex-end;gap:4px;height:44px}
.livebars span{width:9px;background:var(--accent2);animation:livebar 1.8s ease-in-out infinite}
.livebars span:nth-child(2n){background:var(--accent);animation-delay:.3s}
@keyframes livebar{0%,100%{height:8px}50%{height:40px}}

/* 87. span waterfall (tracing) */
.waterfall{display:flex;flex-direction:column;gap:3px;font-size:8px}
.wfspan{height:8px;background:var(--accent2);border-radius:2px;animation:wfgrow 2.6s ease-in-out infinite}
.wfspan:nth-child(2){margin-left:14px;background:var(--accent);animation-delay:.3s}
.wfspan:nth-child(3){margin-left:28px;background:var(--yellow);animation-delay:.6s}
@keyframes wfgrow{0%{width:0}60%,100%{width:80px}}

/* 88. isolated box (venv) */
.isobox{width:70px;height:70px;border:2px dashed var(--accent2);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:9px;color:var(--accent2)}

/* 89. gear icons (tooling) */
.gears{display:flex;gap:6px;font-size:22px}
.gears span{display:inline-block;animation:spin 4s linear infinite}
.gears span:nth-child(2){animation-direction:reverse;animation-duration:3s}

/* 90. gate check (pre-commit) */
.gatecheck{display:flex;align-items:center;gap:8px;font-size:20px}

/* 91. toolbox */
.toolbox{font-size:30px;animation:jiggle 2s ease-in-out infinite}

/* 92. django folder tree - reuse foldertree */

/* 93. function vs class card */
.viewcards{display:flex;gap:10px;font-size:9px}
.viewcard{background:var(--panel2);border:1px solid var(--border);border-radius:6px;padding:8px 10px;animation:pillarpulse 3s ease-in-out infinite}

/* 94. template fill */
.templatefill{font-size:10px;color:var(--muted)}
.tfill-var{color:var(--accent);animation:tickfade 1.6s ease-in-out infinite}

/* 95. schema timeline (migrations) */
.migtimeline{display:flex;gap:6px;align-items:center}
.migdot{width:10px;height:10px;border-radius:50%;background:var(--panel2);border:2px solid var(--accent2);animation:migfill 3s ease-in-out infinite}
.migdot:nth-child(1){animation-delay:0s}.migdot:nth-child(2){animation-delay:.6s}
.migdot:nth-child(3){animation-delay:1.2s}
@keyframes migfill{0%,20%{background:var(--panel2)}30%,100%{background:var(--accent2)}}

/* 96. filter animation (querysets) - reuse validfunnel/funnel */

/* 97. admin panel mockup */
.adminmock{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;font-size:7px}
.adminmock div{background:var(--panel2);border:1px solid var(--border);padding:4px;text-align:center;color:var(--muted);animation:pillarpulse 3s ease-in-out infinite}

/* 98. data flow validation (serializers) - reuse transform-io */

/* 99. auto route generation */
.autoroutes{font-size:9px;color:var(--muted)}
.autoroutes b{color:var(--accent)}

/* 100. lock levels (permissions) */
.locklevels{display:flex;gap:4px;font-size:16px}
.locklevels span{animation:pop 2.4s ease-in-out infinite}
.locklevels span:nth-child(2){animation-delay:.3s}
.locklevels span:nth-child(3){animation-delay:.6s}

/* 101. request pipeline with hook (middleware) */
.midpipe{display:flex;align-items:center;gap:4px;font-size:8px}
.midbox{background:var(--panel2);border:1px solid var(--border);border-radius:4px;padding:4px 6px;color:var(--muted)}
.midhook{color:var(--yellow);animation:pop 2s ease-in-out infinite}

/* 102. query count animation (n+1) */
.qcount{font-size:22px;color:var(--warn);animation:tickfade 1.2s ease-in-out infinite}

/* 103. transaction rollback animation - reuse txnlock */

/* 104. comparison table icons (decision matrix) */
.decision{display:flex;gap:14px;font-size:24px}
.decision span{animation:pop 2.6s ease-in-out infinite}
.decision span:nth-child(2){animation-delay:.5s}

/* 105. array grid (numpy) */
.ndarray{display:grid;grid-template-columns:repeat(4,20px);gap:2px}
.ndarray div{background:var(--panel2);border:1px solid var(--accent2);animation:pillarpulse 3s ease-in-out infinite}

/* 106. axis collapse animation */
.axisgrid{display:grid;grid-template-columns:repeat(3,20px);gap:2px}
.axisgrid div{background:var(--panel2);border:1px solid var(--border)}
.axisgrid .hi{animation:checkfill 2s ease-in-out infinite;border-color:var(--accent)}

/* 107. dataframe table (pandas) */
.dftable{font-size:8px;border-collapse:collapse}
.dftable td,.dftable th{border:1px solid var(--border);padding:2px 5px;color:var(--muted)}
.dftable th{color:var(--accent2)}
.dftable tr{animation:fadein 3s ease-in-out infinite}

/* 108. groupby bars */
.groupbybars{display:flex;align-items:flex-end;gap:8px;height:40px}
.groupbybars span{width:16px;background:var(--accent2);animation:barsort 2.4s ease-in-out infinite}

/* Polyglot: language badges rotating */
.polyglot{display:flex;gap:6px;flex-wrap:wrap}
.langbadge{font-size:9px;border:1px solid var(--purple);color:var(--purple);padding:3px 8px;border-radius:10px;animation:badgepulse 3s ease-in-out infinite}
.langbadge:nth-child(2n){border-color:var(--accent2);color:var(--accent2);animation-delay:.5s}
.langbadge:nth-child(3n){border-color:var(--accent);color:var(--accent);animation-delay:1s}

footer{color:var(--muted);font-size:11px;text-align:center;padding:30px 0;border-top:1px solid var(--border);margin-top:20px}
.unit-divider{margin:44px 0 20px;padding-bottom:8px;border-bottom:2px solid var(--border)}
.unit-divider h2{color:var(--purple);font-size:19px;margin:0}
.unit-divider p{color:var(--muted);font-size:12px;margin:4px 0 0}

/* Sub-track track banner */
.subtrack-banner{
  display:inline-flex;align-items:center;gap:10px;
  background:linear-gradient(90deg,#111a2e,#0d1523);
  border:1px solid var(--accent2);
  border-radius:8px;padding:8px 16px;margin:16px 0 24px;
  font-size:12px;color:var(--accent2);
}
.subtrack-banner .stb-label{font-weight:700;text-transform:uppercase;letter-spacing:.06em;font-size:10px;color:var(--muted);margin-right:4px}
.subtrack-banner .stb-name{color:var(--accent2)}
.subtrack-banner .stb-desc{color:var(--muted);font-size:11px;margin-left:6px;border-left:1px solid var(--border);padding-left:10px}

/* Why this matters blurb */
.why-matters{
  background:#0c1220;border-left:3px solid var(--accent);
  padding:10px 14px;border-radius:0 6px 6px 0;
  font-size:11.5px;color:var(--muted);margin:8px 0 14px;
}
.why-matters .wm-head{color:var(--accent);font-weight:700;font-size:10px;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px}
.reorg-note{background:#141b2e;border:1px solid var(--accent2);border-radius:8px;padding:12px 16px;font-size:11.5px;color:var(--accent2);margin-bottom:16px}
</style>

<div class="layout">

<nav class="sidebar">
  <h1>🐍 Python Mastery Path</h1>
  <div class="sub">5 Sub-Tracks · 28 Chapters · Animlab per chapter</div>

  <div class="unit" style="margin-top:20px">
    <div class="unit-title" style="color:var(--accent2)">🏗 Foundations (Ch 1–4C)</div>
    <ul>
      <li><a href="#ch1">Ch 1 · First Light</a></li>
      <li><a href="#ch2">Ch 2 · Control Flow</a></li>
      <li><a href="#ch3">Ch 3 · Collections</a></li>
      <li><a href="#ch4">Ch 4 · Comprehensions & Generators</a></li>
      <li><a href="#ch4b">Ch 4B · Recursion</a></li>
      <li><a href="#ch4c">Ch 4C · Sorting & Search</a></li>
    </ul>
  </div>

  <div class="unit" style="border-top:1px solid var(--border);padding-top:12px">
    <div class="unit-title" style="color:var(--accent2)">⚙️ Core (Ch 5–11)</div>
    <ul>
      <li><a href="#ch5">Ch 5 · Advanced Functions</a></li>
      <li><a href="#ch6">Ch 6 · OOP: Classes & Objects</a></li>
      <li><a href="#ch7">Ch 7 · Type System</a></li>
      <li><a href="#ch8">Ch 8 · Errors & Logging</a></li>
      <li><a href="#ch9">Ch 9 · I/O, Files & CLI</a></li>
      <li><a href="#ch10">Ch 10 · SQL & Databases <span style="color:var(--accent)">(merged)</span></a></li>
      <li><a href="#ch11">Ch 11 · Testing</a></li>
    </ul>
  </div>

  <div class="unit" style="border-top:1px solid var(--border);padding-top:12px">
    <div class="unit-title" style="color:var(--accent2)">🌐 Web & APIs (Ch 12–24)</div>
    <ul>
      <li><a href="#ch12">Ch 12 · Web APIs (FastAPI)</a></li>
      <li><a href="#ch13">Ch 13 · Async Programming</a></li>
      <li><a href="#ch13b">Ch 13B · WebSockets & gRPC</a></li>
      <li><a href="#ch14">Ch 14 · Security</a></li>
      <li><a href="#ch15">Ch 15 · Production & DevOps</a></li>
      <li><a href="#ch16">Ch 16 · Fullstack Bridge</a></li>
      <li><a href="#ch17">Ch 17 · Caching & Jobs</a></li>
      <li><a href="#ch18">Ch 18 · API Design at Scale</a></li>
      <li><a href="#ch19">Ch 19 · Observability</a></li>
      <li><a href="#ch20">Ch 20 · Environments & Tooling</a></li>
      <li><a href="#ch21">Ch 21 · Django Fundamentals</a></li>
      <li><a href="#ch22">Ch 22 · Django Models & ORM</a></li>
      <li><a href="#ch23">Ch 23 · Django REST Framework</a></li>
      <li><a href="#ch24">Ch 24 · Django Advanced</a></li>
    </ul>
  </div>

  <div class="unit" style="border-top:1px solid var(--border);padding-top:12px">
    <div class="unit-title" style="color:var(--yellow)">🔬 Extras (Ch 25–28 + Polyglot)</div>
    <ul>
      <li><a href="#ch25">Ch 25 · NumPy Basics</a></li>
      <li><a href="#ch26">Ch 26 · NumPy Advanced</a></li>
      <li><a href="#ch27">Ch 27 · Pandas Basics</a></li>
      <li><a href="#ch28">Ch 28 · Pandas Advanced</a></li>
      <li><a href="#polyglot">Cross-Language Patterns (1–14)</a></li>
    </ul>
  </div>
</nav>

<main>
  <div class="hero">
    <h1>🐍 Python Mastery Path</h1>
    <p>28 chapters arranged into <strong>4 progressive sub-tracks</strong>. Every chapter carries a live CSS/SVG Animlab animation illustrating its core idea, full Mini-Lab checklist, and named Challenges. Choose your entry point: begin with Foundations and progress linearly, or jump directly to Web &amp; APIs if you're already comfortable with OOP and data structures.</p>
    <div class="badges">
      <span class="badge">🏗 Foundations — Ch 1–4C</span>
      <span class="badge">⚙️ Core — Ch 5–11</span>
      <span class="badge">🌐 Web &amp; APIs — Ch 12–24 (FastAPI + Django)</span>
      <span class="badge">🔬 Extras — Ch 25–28 (NumPy, Pandas, Polyglot)</span>
      <span class="badge">150+ Mini-Labs</span>
      <span class="badge">SQL merged → Ch 10</span>
    </div>
    <div style="margin-top:16px;padding:12px 16px;background:rgba(63,220,151,.07);border:1px solid rgba(63,220,151,.25);border-radius:8px;font-size:12px;color:var(--muted)">
      <strong style="color:var(--accent)">→ How to use this map:</strong> Open your sub-track in Web Dev Mastery, then use this page as your chapter guide. Each section shows exactly what you'll build, which labs to complete, and which challenges to pass before moving on.
    </div>
  </div>

  <!-- ============ SUB-TRACK 1: FOUNDATIONS (Ch 1–4C) ============ -->
  <div class="subtrack-banner">
    <span class="stb-label">Sub-Track</span>
    <span class="stb-name">🏗 Python: Foundations</span>
    <span class="stb-desc">Chapters 1–4C · Unlock with: Foundation Exam complete</span>
  </div>
  <!-- ============ UNIT 1 ============ -->
  <div class="unit-divider"><h2>Unit 1 — Foundations</h2><p>Syntax, types, control flow, collections, recursion, and algorithmic thinking.</p></div>

  <section class="chapter" id="ch1">
    <h2><span class="num">Ch 1</span>First Light — Python Basics</h2>
    <p class="desc">print(), variables, types, immutability, arithmetic, strings & string algorithms, functions, input, and the ASCII Canvas Builder synthesis project.</p>
    <div class="why-matters"><div class="wm-head">💡 Why this matters</div>Every Python program starts with these seven constructs. Variables store your data. Strings manipulate it. Functions wrap it into reusable logic. You'll use all of these every single day — whether writing a CLI tool, scraping data, or building a REST API. The ASCII Canvas Builder at the end forces you to combine them all into something real.</div>
    <div class="scene">
      <div class="chain">
        <div class="blk">" py "</div><span class="arrow">→</span>
        <div class="blk">.strip()</div><span class="arrow">→</span>
        <div class="blk">.upper()</div>
      </div>
    </div>
    <div class="scene-caption">Animlab: string method chaining — each call transforms the previous result</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 1.1 print() </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 1.2 Variables </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 1.3 Types </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 1.3B Immutability </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 1.4 Arithmetic </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 1.5 Strings </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 1.5B String Algorithms </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 1.6 Functions </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 1.7 Input </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Synthesis: ASCII Canvas Builder </button>
    </div>
    <div class="challenges"><b>Challenges</b>First Light · Variable Canvas · Type Lab · Immutability Lab · Arithmetic Engine · String Alchemist · String Algorithms · Function Composer · ASCII Canvas Builder</div>
  </section>

  <section class="chapter" id="ch2">
    <h2><span class="num">Ch 2</span>Control Flow — The Decision Engine</h2>
    <p class="desc">if/elif/else, truthiness, classic branching puzzles, for/while loops, break/continue/else, and structural match/case.</p>
    <div class="why-matters"><div class="wm-head">💡 Why this matters</div>Control flow is the difference between a script that runs once and one that <em>makes decisions</em>. Every API handler, data validator, and business rule is a branch. Python's match/case, added in 3.10, is the modern pattern-matching system you'll use in FastAPI routers and CLI parsers.</div>
    <div class="scene"><div class="fork">
      <div class="line"></div><div class="branch b1"></div><div class="branch b2"></div><div class="ball"></div>
    </div></div>
    <div class="scene-caption">Animlab: a value traveling down one branch of a decision tree</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 2.1 Branching </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 2.1B Branching Puzzles </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 2.2 Loops </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 2.3 Match/Case </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Pattern Forge </button>
    </div>
    <div class="challenges"><b>Challenges</b>Grade Classifier · Branching Puzzles · Loop Weaver · Match Master · Pattern Forge</div>
  </section>

  <section class="chapter" id="ch3">
    <h2><span class="num">Ch 3</span>Collections — Lists, Tuples, Dicts, Sets</h2>
    <p class="desc">Ordered lists, stacks & queues, immutable tuples, key-value dicts, and unique sets with set algebra.</p>
    <div class="scene"><div class="stackcol">
      <div class="stackitem" style="width:60px"></div>
      <div class="stackitem" style="width:50px"></div>
      <div class="stackitem" style="width:40px"></div>
    </div></div>
    <div class="scene-caption">Animlab: stack push/pop — last in, first out</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 3.1 Lists </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 3.1B Stack & Queue </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 3.2 Tuples </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 3.3 Dicts </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 3.4 Sets </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Mosaic Builder </button>
    </div>
    <div class="challenges"><b>Challenges</b>List Crafter · Stack & Queue · Tuple Reporter · Frequency Map · Set Alchemist · Mosaic Builder</div>
  </section>

  <section class="chapter" id="ch4">
    <h2><span class="num">Ch 4</span>Comprehensions & Generators</h2>
    <p class="desc">List/dict/set comprehensions, lazy generator expressions, yield, and itertools composition.</p>
    <div class="scene"><div class="conveyor"><div class="item"></div></div></div>
    <div class="scene-caption">Animlab: a generator yielding one value at a time, lazily</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 4.1 Comprehensions </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 4.2 Generators </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 4.3 itertools </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Infinite Pattern Stream </button>
    </div>
    <div class="challenges"><b>Challenges</b>Comprehension Studio · Generator Pipeline · itertools Artist · Infinite Pattern Stream</div>
  </section>

  <section class="chapter" id="ch4b">
    <h2><span class="num">Ch 4B</span>Recursion — Functions That Call Themselves</h2>
    <p class="desc">Base/recursive cases, the call stack, memoization, recursion vs. iteration, and fractal ASCII art.</p>
    <div class="scene"><div class="tower">
      <div class="towerlvl">fib(1)</div><div class="towerlvl">fib(2)</div><div class="towerlvl">fib(3)</div><div class="towerlvl">fib(4)</div>
    </div></div>
    <div class="scene-caption">Animlab: call-stack frames building up and unwinding</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 4B.1 Anatomy of Recursion </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 4B.2 Recursion vs Iteration </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Recursive Art Generator </button>
    </div>
    <div class="challenges"><b>Challenges</b>Recursive Sum · Recursive Flatten · Fractal Generator</div>
  </section>

  <section class="chapter" id="ch4c">
    <h2><span class="num">Ch 4C</span>Sorting & Search Algorithms</h2>
    <p class="desc">Bubble & insertion sort, merge & quick sort (divide and conquer), and binary search.</p>
    <div class="scene"><div class="sortbars">
      <span style="height:20px"></span><span style="height:40px"></span><span style="height:15px"></span>
      <span style="height:50px"></span><span style="height:30px"></span>
    </div></div>
    <div class="scene-caption">Animlab: bars bouncing into sorted order</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 4C.1 Bubble & Insertion Sort </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 4C.2 Merge & Quick Sort </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 4C.3 Binary Search </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Algorithm Visualizer </button>
    </div>
    <div class="challenges"><b>Challenges</b>Bubble Sorter · Quick Sorter · Binary Search · Sort Visualizer</div>
  </section>

  <!-- ============ SUB-TRACK 2: CORE (Ch 5–11) ============ -->
  <div class="subtrack-banner">
    <span class="stb-label">Sub-Track</span>
    <span class="stb-name">⚙️ Python: Core</span>
    <span class="stb-desc">Chapters 5–11 · Unlock with: Foundations complete</span>
  </div>
  <!-- ============ UNIT 2 ============ -->
  <div class="unit-divider"><h2>Unit 2 — Functions & OOP</h2><p>Advanced function techniques, object-oriented design, the type system, and Python's composition tools.</p></div>

  <section class="chapter" id="ch5">
    <h2><span class="num">Ch 5</span>Functions: Advanced Techniques</h2>
    <p class="desc">Closures, *args/**kwargs, lambda, pure vs. impure functions, and decorators.</p>
    <div class="scene"><div class="wraplayers">
      <div class="wl1">@log</div><div class="wl2">@timer</div><div class="wl3">fn()</div>
    </div></div>
    <div class="scene-caption">Animlab: decorators wrapping a function in layers</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 5.1 Closures </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 5.2 *args/**kwargs & Lambda </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 5.2B Pure vs Impure </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 5.3 Decorators </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Decorator Studio </button>
    </div>
    <div class="challenges"><b>Challenges</b>Closure Counter · Flex Args · Pure Functions · Decorator Chain · Decorator Studio</div>
  </section>

  <section class="chapter" id="ch6">
    <h2><span class="num">Ch 6</span>OOP — Classes & Objects</h2>
    <p class="desc">Classes, the four OOP pillars, properties & dunders, inheritance and dataclasses.</p>
    <div class="scene"><div class="pillars">
      <div class="pillar">Encapsulation</div><div class="pillar">Polymorphism</div>
      <div class="pillar">Abstraction</div><div class="pillar">Composition</div>
    </div></div>
    <div class="scene-caption">Animlab: the four pillars lighting up in sequence</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 6.1 Classes </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 6.1B OOP Principles </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 6.2 Properties & Dunders </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 6.3 Inheritance & Dataclasses </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Character Builder </button>
    </div>
    <div class="challenges"><b>Challenges</b>Class Architect · OOP Principles · Dunder Builder · Dataclass Designer · Character Builder</div>
  </section>

  <section class="chapter" id="ch7">
    <h2><span class="num">Ch 7</span>Type System</h2>
    <p class="desc">Gradual typing, generics & protocols, TypedDict, Literal, and Self.</p>
    <div class="scene"><div class="typebadges">
      <span class="typebadge">int</span><span class="typebadge">str | None</span><span class="typebadge">Protocol</span><span class="typebadge">TypedDict</span>
    </div></div>
    <div class="scene-caption">Animlab: type badges pulsing to show the type system in motion</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 7.1 Gradual Typing </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 7.2 Generics & Protocols </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 7.3 TypedDict & Advanced Patterns </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Type Safe Engine </button>
    </div>
    <div class="challenges"><b>Challenges</b>Type Annotator · Protocol Craft · Typed Config · Type Safe Engine</div>
  </section>

  <section class="chapter" id="ch8">
    <h2><span class="num">Ch 8</span>Error Handling & Logging</h2>
    <p class="desc">try/except/else/finally, custom exception hierarchies, and structured logging with correlation IDs.</p>
    <div class="scene"><div class="net">
      <div class="ball"></div><div class="netline"></div>
    </div></div>
    <div class="scene-caption">Animlab: an exception falling — caught by a try/except net</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 8.1 Exceptions </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 8.2 Custom Exceptions & Chaining </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 8.3 Logging & Correlation </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Robust Pipeline </button>
    </div>
    <div class="challenges"><b>Challenges</b>Safe Executor · Exception Hierarchy · Log Builder · Robust Pipeline</div>
  </section>

  <!-- ============ UNIT 3 (still Core) ============ -->
  <div class="unit-divider"><h2>Unit 3 — I/O, Data & Databases</h2><p>Files, structured data, SQL (fully merged), and production testing with pytest.</p></div>

  <section class="chapter" id="ch9">
    <h2><span class="num">Ch 9</span>I/O, Files & CLI</h2>
    <p class="desc">pathlib file I/O, CSV/JSON/regex, and building command-line tools with argparse.</p>
    <div class="scene"><div class="flags"><span class="flag">--input</span><span class="flag">--uppercase</span></div></div>
    <div class="scene-caption">Animlab: CLI flags popping in as they're parsed</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 9.1 Paths & File I/O </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 9.2 CSV, JSON & Regex </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 9.3 CLI with argparse </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: File Explorer </button>
    </div>
    <div class="challenges"><b>Challenges</b>File Explorer · Data Converter · CLI Builder</div>
  </section>

  <section class="chapter" id="ch10">
    <h2><span class="num">Ch 10</span>SQL & Databases <span style="color:var(--accent);font-size:11px">— reorganized: full SQL deep-dive now lives here</span></h2>
    <p class="desc">SQLite basics, raw SQL joins & aggregates, indexes & query plans, normalization, window functions, views, SQLAlchemy ORM & Core, transactions, Alembic migrations, MongoDB, and connection pooling.</p>
    <div class="reorg-note">📌 Reorganization applied: Labs 10.1B–10.1G (joins, indexes, normalization, window functions, views/procedures, and pooling — previously stranded at the end of the source document) are now placed here, directly after 10.1 and before 10.2, in proper reading order.</div>
    <div class="scene"><div class="joinvenn"><div class="jc j1"></div><div class="jc j2"></div></div></div>
    <div class="scene-caption">Animlab: two tables overlapping — the shape of an SQL JOIN</div>
    <div class="labs-checklist"><b>Labs covered (in corrected order)</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 10.1 SQLite Basics </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 10.1B Raw SQL: JOINs, Aggregates & GROUP BY </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 10.1C Indexes & Query Performance </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 10.1D Normalization & Schema Design </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 10.1E Window Functions </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 10.1F Views & Stored Procedures </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 10.1G Connection Pooling in Depth </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 10.2 SQLAlchemy ORM </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 10.3 Transactions </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 10.3B SQLAlchemy Core </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Canvas Gallery DB </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 10.4 Alembic Migrations </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 10.5 NoSQL with MongoDB </button>
    </div>
    <div class="challenges"><b>Challenges</b>SQLite Studio · SQL Join Bench · Index Tuner · Schema Normalizer · Window Function Report · View Builder · Pool Sizing · ORM Designer · Transaction Guard · Core Query Builder · Canvas Gallery · Migration Manager · NoSQL Gallery</div>
  </section>

  <section class="chapter" id="ch11">
    <h2><span class="num">Ch 11</span>Testing</h2>
    <p class="desc">pytest basics, fixtures & parametrize, monkeypatch, mocks & hypothesis, and coverage measurement.</p>
    <div class="scene"><div class="checklist">
      <div class="checkitem"><span class="tick">✓</span> test_creates_box</div>
      <div class="checkitem"><span class="tick">✓</span> test_width</div>
      <div class="checkitem"><span class="tick">✓</span> test_invariant</div>
    </div></div>
    <div class="scene-caption">Animlab: test assertions ticking green one by one</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 11.1 pytest Basics </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 11.2 Fixtures & Parametrize </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 11.2B monkeypatch </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 11.3 Mocks & Property Tests </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 11.3B Test Coverage </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Test the Canvas </button>
    </div>
    <div class="challenges"><b>Challenges</b>Test Basics · Fixture Forge · Patch Bench · Mock Test · Coverage Report · Test the Canvas</div>
  </section>

  <!-- ============ SUB-TRACK 3: WEB & APIs (Ch 12–24) ============ -->
  <div class="subtrack-banner">
    <span class="stb-label">Sub-Track</span>
    <span class="stb-name">🌐 Python: Web & APIs</span>
    <span class="stb-desc">Chapters 12–24 · FastAPI + Async + Security + DevOps + Django · Unlock with: Core complete</span>
  </div>
  <!-- ============ UNIT 4 ============ -->
  <div class="unit-divider"><h2>Unit 4 — Web & Async</h2><p>Building real APIs, concurrency, real-time protocols, and the async programming model that powers modern Python backends.</p></div>

  <section class="chapter" id="ch12">
    <h2><span class="num">Ch 12</span>Web APIs with FastAPI</h2>
    <p class="desc">Routes & Pydantic models, dependency injection & validation, and testing APIs with TestClient + GraphQL.</p>
    <div class="scene"><div class="routes">
      <div class="routeline"><span class="method get">GET</span> /health</div>
      <div class="routeline"><span class="method post">POST</span> /canvases</div>
      <div class="routeline"><span class="method del">DEL</span> /canvases/{id}</div>
    </div></div>
    <div class="scene-caption">Animlab: the API route table for the Canvas Gallery service</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 12.1 First Endpoint </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 12.2 Dependencies & Validation </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Canvas API Service </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 12.3 Testing with TestClient </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 12.4 GraphQL </button>
    </div>
    <div class="challenges"><b>Challenges</b>API Basics · API Validator · Canvas API · API Test Suite · GraphQL Bridge</div>
  </section>

  <section class="chapter" id="ch13">
    <h2><span class="num">Ch 13</span>Async Programming</h2>
    <p class="desc">async/await basics, gather & TaskGroup concurrency, and semaphores/to_thread for advanced patterns.</p>
    <div class="scene"><div class="timelinebars">
      <div class="tbar"><div></div></div><div class="tbar"><div></div></div><div class="tbar"><div></div></div>
    </div></div>
    <div class="scene-caption">Animlab: three async tasks running concurrently instead of sequentially</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 13.1 async/await Basics </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 13.2 gather & TaskGroup </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 13.3 Semaphore & to_thread </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Async Canvas Renderer </button>
    </div>
    <div class="challenges"><b>Challenges</b>Async Basics · Concurrent Renderer · Semaphore Limiter · Async Canvas Renderer</div>
  </section>

  <section class="chapter" id="ch13b">
    <h2><span class="num">Ch 13B</span>WebSockets, Real-Time & gRPC</h2>
    <p class="desc">WebSocket echo servers, the broadcast pattern for chat/real-time apps, and gRPC for typed service-to-service calls.</p>
    <div class="scene"><div class="broadcast">
      <div class="center"></div><div class="ring"></div><div class="ring"></div>
    </div></div>
    <div class="scene-caption">Animlab: a message rippling out to every connected client</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 13B.1 WebSocket Server </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 13B.2 Broadcast Pattern </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 13B.3 gRPC </button>
    </div>
    <div class="challenges"><b>Challenges</b>Real-Time Chat · gRPC Gallery</div>
  </section>

  <section class="chapter" id="ch14">
    <h2><span class="num">Ch 14</span>Security</h2>
    <p class="desc">Injection prevention, password hashing, input validation & SSRF prevention, dependency audits, JWT auth, and CSP headers.</p>
    <div class="scene"><div class="shield">🛡️</div></div>
    <div class="scene-caption">Animlab: the shield pulsing — every request passes through a hardened gate</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 14.1 Injection Prevention </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 14.1B Password Handling </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 14.2 Input Validation & Secrets </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 14.2B SSRF Prevention </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 14.3 Dependency Auditing </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Secure Gallery </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 14.4 JWT Authentication </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 14.5 Content Security Policy </button>
    </div>
    <div class="challenges"><b>Challenges</b>Injection Guard · Secure Password · Validation Shield · SSRF Guard · Security Audit · Secure Gallery · JWT Auth Service · CSP Lockdown</div>
  </section>

  <!-- ============ UNIT 5 ============ -->
  <div class="unit-divider"><h2>Unit 5 — Production</h2><p>Everything between "runs on my machine" and a real, observable, scalable service.</p></div>

  <section class="chapter" id="ch15">
    <h2><span class="num">Ch 15</span>Production & DevOps</h2>
    <p class="desc">Structured logging, pydantic-settings config, Docker multi-stage builds, GitHub Actions CI/CD, and profiling.</p>
    <div class="scene"><div class="dockerlayers">
      <div class="dlayer"></div><div class="dlayer" style="width:60px"></div><div class="dlayer" style="width:40px"></div>
    </div></div>
    <div class="scene-caption">Animlab: Docker's layered image build</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 15.1 Structured Logging </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 15.2 pydantic-settings Config </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 15.3 Packaging & Docker </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 15.3B CI/CD Pipeline Deep Dive </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 15.4 Profiling </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Canvas Service Deployment </button>
    </div>
    <div class="challenges"><b>Challenges</b>Log Config · Config Manager · Package & Deploy · CI/CD Pipeline · Profiler · Canvas Service Deployment</div>
  </section>

  <section class="chapter" id="ch16">
    <h2><span class="num">Ch 16</span>Fullstack Bridge</h2>
    <p class="desc">CORS, JWT-in-headers auth flow, a full gallery app (Jinja2/htmx), and clean error handling across the frontend/backend boundary.</p>
    <div class="scene"><div class="bridge">
      <div class="bridgebox">Frontend</div><span class="bridgearrow">⇄</span><div class="bridgebox">FastAPI</div>
    </div></div>
    <div class="scene-caption">Animlab: JSON + JWT flowing across the frontend↔backend bridge</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 16.1 Auth Flow Integration </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 16.2 Fullstack Gallery App </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 16.3 Error Handling Across the Bridge </button>
    </div>
    <div class="challenges"><b>Challenges</b>Auth Bridge · Fullstack Gallery App · Resilient Bridge</div>
  </section>

  <section class="chapter" id="ch17">
    <h2><span class="num">Ch 17</span>Caching & Background Jobs</h2>
    <p class="desc">lru_cache, Redis cache-aside pattern, and background work with FastAPI BackgroundTasks + Celery.</p>
    <div class="scene"><div class="cachehm">
      <div class="cachebox hit">HIT</div><div class="cachebox miss">MISS</div>
    </div></div>
    <div class="scene-caption">Animlab: cache-aside — a hit returns instantly, a miss falls through to the source</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 17.1 In-Process Caching </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 17.2 Redis Distributed Cache </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 17.3 Background Jobs </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Async Gallery Pipeline </button>
    </div>
    <div class="challenges"><b>Challenges</b>Cache Layer · Redis Cache · Job Queue · Async Gallery Pipeline</div>
  </section>

  <section class="chapter" id="ch18">
    <h2><span class="num">Ch 18</span>API Design at Scale</h2>
    <p class="desc">Limit/offset & cursor pagination, URL versioning, rate limiting, and idempotency keys.</p>
    <div class="scene"><div class="trafficlight">
      <div class="tlight"></div><div class="tlight"></div><div class="tlight"></div>
    </div></div>
    <div class="scene-caption">Animlab: a rate-limit gate cycling through allow/throttle/block</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 18.1 Pagination </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 18.2 Versioning & OpenAPI Docs </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 18.3 Rate Limiting & Idempotency </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Public API Gateway </button>
    </div>
    <div class="challenges"><b>Challenges</b>Pager · Version Control · Rate Limiter · Public API Gateway</div>
  </section>

  <section class="chapter" id="ch19">
    <h2><span class="num">Ch 19</span>Observability & Monitoring</h2>
    <p class="desc">Liveness/readiness probes, Prometheus metrics, and OpenTelemetry distributed tracing.</p>
    <div class="scene">
      <svg class="heartbeat" viewBox="0 0 70 30"><path class="hbline" d="M0 15 L15 15 L20 4 L25 26 L30 15 L70 15"/></svg>
    </div>
    <div class="scene-caption">Animlab: a health-check heartbeat pulse</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 19.1 Health & Readiness Probes </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 19.2 Prometheus Metrics </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 19.3 Distributed Tracing </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Observable Canvas Service </button>
    </div>
    <div class="challenges"><b>Challenges</b>Probe Builder · Metrics Exporter · Trace It · Observable Service</div>
  </section>

  <section class="chapter" id="ch20">
    <h2><span class="num">Ch 20</span>Environments, Packaging & Tooling</h2>
    <p class="desc">Virtual environments, modern tooling (uv/ruff/mypy), and pre-commit hooks.</p>
    <div class="scene"><div class="gears"><span>⚙️</span><span>⚙️</span></div></div>
    <div class="scene-caption">Animlab: lint + typecheck gears turning together</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 20.1 Virtual Environments </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 20.2 uv, ruff, mypy </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 20.3 pre-commit Hooks </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Developer Experience Kit </button>
    </div>
    <div class="challenges"><b>Challenges</b>Env Isolation · Tooling Setup · Guard the Gate · Developer Experience Kit</div>
  </section>

  <!-- ============ UNIT 6 (Django Path, still Web & APIs) ============ -->
  <div class="unit-divider"><h2>Unit 6 — Django Path</h2><p>The same Canvas Gallery, rebuilt on Django — the batteries-included alternative to FastAPI. ORM, templates, DRF, and admin.</p></div>

  <section class="chapter" id="ch21">
    <h2><span class="num">Ch 21</span>Django Fundamentals</h2>
    <p class="desc">Project/app structure, function vs. class-based views, and server-rendered templates.</p>
    <div class="scene"><div class="foldertree">
      <div>canvasgallery/</div><div class="item">settings.py</div><div class="item">canvases/views.py</div>
    </div></div>
    <div class="scene-caption">Animlab: Django's project → app folder structure unfolding</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 21.1 Project & App Structure </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 21.2 URLs & Views </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 21.3 Templates </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Django Canvas Skeleton </button>
    </div>
    <div class="challenges"><b>Challenges</b>Project Scaffold · URL Router · Template Renderer · Django Canvas Skeleton</div>
  </section>

  <section class="chapter" id="ch22">
    <h2><span class="num">Ch 22</span>Django Models & the ORM vs SQLAlchemy</h2>
    <p class="desc">Models & migrations, QuerySets & relationships, and the free admin CRUD console.</p>
    <div class="scene"><div class="migtimeline">
      <div class="migdot"></div><div class="migdot"></div><div class="migdot"></div>
    </div></div>
    <div class="scene-caption">Animlab: migrations applying in sequence over time</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 22.1 Models & Migrations </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 22.2 QuerySets & Relationships </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 22.3 Django Admin </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Django Data Layer </button>
    </div>
    <div class="challenges"><b>Challenges</b>Model Migration · QuerySet Explorer · Admin Console · Django Data Layer</div>
  </section>

  <section class="chapter" id="ch23">
    <h2><span class="num">Ch 23</span>Django REST Framework</h2>
    <p class="desc">Serializers vs. Pydantic, ViewSets & routers vs. APIRouter, and permission-based auth.</p>
    <div class="scene"><div class="locklevels"><span>🔓</span><span>🔒</span><span>🔒</span></div></div>
    <div class="scene-caption">Animlab: permission levels — read open, write locked</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 23.1 Serializers vs Pydantic </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 23.2 ViewSets & Routers </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 23.3 Authentication & Permissions </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: DRF Canvas API </button>
    </div>
    <div class="challenges"><b>Challenges</b>Serializer Lab · ViewSet Router · API Guard · DRF Canvas API</div>
  </section>

  <section class="chapter" id="ch24">
    <h2><span class="num">Ch 24</span>Django Advanced</h2>
    <p class="desc">Middleware & signals, async views & N+1 query fixes, and TestCase vs. pytest-django — capped by a FastAPI-vs-Django decision matrix.</p>
    <div class="scene"><div class="decision"><span>⚡</span><span>🏛️</span></div></div>
    <div class="scene-caption">Animlab: FastAPI's speed vs. Django's structure, weighed side by side</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 24.1 Middleware & Signals </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 24.2 Async Views & ORM Performance </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 24.3 Testing Django vs pytest </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Decision Matrix </button>
    </div>
    <div class="challenges"><b>Challenges</b>Middleware & Signals · Async & N+1 Fix · Django Test Suite · Stack Decision</div>
  </section>

    <!-- ============ SUB-TRACK 4: POLYGLOT ============ -->
  <div class="subtrack-banner" style="border-color:var(--purple);">
    <span class="stb-label">Sub-Track</span>
    <span class="stb-name" style="color:var(--purple)">🐍 Python: Polyglot</span>
    <span class="stb-desc">Chapters 1–14 Backend Patterns in Node, Go, Java & Rust</span>
  </div>

<div class="unit-divider"><h2>Unit 8 — Polyglot Patterns</h2><p>The same 14 backend patterns, shown in Python alongside Node.js, Go, Java, and Rust. Deepen your understanding by seeing how each language solves the same problem.</p></div>

  <section class="chapter" id="polyglot">
    <h2><span class="num">Unit 8</span>Polyglot Python — Backend Edition (Ch. 1–14)</h2>
    <p class="desc">The polyglot mindset, FizzBuzz, map/filter/reduce, error handling, collections, closures & decorators, classes & interfaces, modules/dependencies, API routing, semaphore-limited async, database transactions, testing, and the operational skeleton (config/logging/health checks) — each with a cross-language syntax table.</p>
    <div class="reorg-note">📌 Reorganization applied: the short 5-chapter "Polyglot Python" guide was a duplicate subset of this 14-chapter Backend Edition (its FizzBuzz, map/filter/reduce, and async-semaphore chapters are near-identical copies). It has been removed; this fuller edition is kept as the single source of truth.</div>
    <div class="scene"><div class="polyglot">
      <span class="langbadge">Python</span><span class="langbadge">JavaScript</span><span class="langbadge">Java</span>
      <span class="langbadge">Go</span><span class="langbadge">Rust</span>
    </div></div>
    <div class="scene-caption">Animlab: one pattern, five languages — same logic, different spelling</div>
    <div class="labs-checklist"><b>Chapters covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 1 Polyglot Mindset </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 2 FizzBuzz </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 3 Map/Filter/Reduce </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 4 Errors & Exceptions </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 5 Collections </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 6 Closures & Higher-Order </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 7 Classes & Interfaces </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 8 Modules & Dependencies </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 9 API Routing </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 10 Semaphore Concurrency </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 11 DB Connections & Transactions </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 12 Testing </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 13 Deployment Shape </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 14 The Polyglot Reflex </button>
    </div>
    <div class="challenges"><b>Challenges</b>Polyglot FizzBuzz · Map Filter Reduce · Async Fetch Pattern</div>
  </section>

<!-- ============ SUB-TRACK 5: EXTRAS (Ch 25–28) ============ -->
  <div class="subtrack-banner" style="border-color:var(--yellow);">
    <span class="stb-label">Sub-Track</span>
    <span class="stb-name" style="color:var(--yellow)">🔬 Python: Extras</span>
    <span class="stb-desc">Chapters 25–28 · Knowledge extension — complete alongside or after Web & APIs · Unlock with: Core complete</span>
  </div>
  <!-- ============ UNIT 7 ============ -->
  <div class="unit-divider"><h2>Unit 7 — Data Science Extras</h2><p>NumPy vectorization and Pandas analysis — the foundation of the entire PyData ecosystem. Complete these alongside or after Web & APIs.</p></div>

  <section class="chapter" id="ch25">
    <h2><span class="num">Ch 25</span>NumPy Basics — Arrays & Vectorization</h2>
    <p class="desc">ndarray creation, indexing & slicing, broadcasting, and vectorized math vs. Python loops.</p>
    <div class="scene"><div class="ndarray">
      <div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div>
    </div></div>
    <div class="scene-caption">Animlab: a contiguous ndarray — one dtype, one memory block</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 25.1 Creating Arrays </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 25.2 Indexing, Slicing & Broadcasting </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 25.3 Vectorized Math vs Loops </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Render Time Analytics </button>
    </div>
    <div class="challenges"><b>Challenges</b>Array Foundry · Slice & Mask · Vectorized Stats · Render Time Analytics</div>
  </section>

  <section class="chapter" id="ch26">
    <h2><span class="num">Ch 26</span>NumPy Advanced — Aggregation, Shape & Linear Algebra</h2>
    <p class="desc">axis-based aggregation, reshaping & stacking, linear algebra, random sampling, and views vs. copies.</p>
    <div class="scene"><div class="axisgrid">
      <div class="hi"></div><div class="hi"></div><div class="hi"></div>
      <div></div><div></div><div></div>
      <div></div><div></div><div></div>
    </div></div>
    <div class="scene-caption">Animlab: axis=0 collapsing — the highlighted row shows what disappears</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 26.1 Axis-Based Aggregation </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 26.2 Reshaping, Stacking & Linear Algebra </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 26.3 Random Sampling & Views vs Copies </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Pixel Grid Engine </button>
    </div>
    <div class="challenges"><b>Challenges</b>Axis Navigator · Shape Shifter · Random & Views · Pixel Grid Engine</div>
  </section>

  <section class="chapter" id="ch27">
    <h2><span class="num">Ch 27</span>Pandas Basics — Series & DataFrames</h2>
    <p class="desc">Series vs. DataFrame, reading real files, selection & filtering, and cleaning missing values.</p>
    <div class="scene">
      <table class="dftable"><tr><th>title</th><th>views</th></tr><tr><td>Hello</td><td>120</td></tr><tr><td>World</td><td>340</td></tr></table>
    </div>
    <div class="scene-caption">Animlab: a DataFrame — labeled rows and columns fading in</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 27.1 Series, DataFrames & Reading Data </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 27.2 Selection & Filtering </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 27.3 Missing Values & Dtypes </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Analytics Import </button>
    </div>
    <div class="challenges"><b>Challenges</b>DataFrame Basics · Filter & Sort · Data Cleaner · Analytics Import</div>
  </section>

  <section class="chapter" id="ch28">
    <h2><span class="num">Ch 28</span>Pandas Advanced — GroupBy, Merge & Time Series</h2>
    <p class="desc">Split-apply-combine with groupby, SQL-style merge/join/concat, and datetime resampling & pivot tables.</p>
    <div class="scene"><div class="groupbybars">
      <span style="height:20px"></span><span style="height:38px"></span>
    </div></div>
    <div class="scene-caption">Animlab: groupby("style")["views"].sum() — one bar per group</div>
    <div class="labs-checklist"><b>Labs covered</b>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 28.1 GroupBy & Aggregation </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 28.2 Merge, Join & Concat </button>
      <button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> 28.3 Time Series & Pivot Tables </button><button class="lab" onclick="if(window.openAnimlab) window.openAnimlab('python', this.innerText); else if (window.parent && window.parent.openAnimlab) window.parent.openAnimlab('python', this.innerText);"> Animlab: Full Analytics Dashboard </button>
    </div>
    <div class="challenges"><b>Challenges</b>GroupBy Report · Merge Lab · Time & Pivot · Full Analytics Dashboard</div>
  </section>

  <footer>
    Python Mastery Path · 28 chapters · 8 units · SQL content fully merged into Ch. 10 · duplicate Polyglot guide removed · every chapter carries one CSS/SVG Animlab
  </footer>
</main>
</div>
<!-- RAW_HTML_END -->
