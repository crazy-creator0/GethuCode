/* ==========================================================
   GAME APPLICATION LAYER
   Ties the formula engine + content data into a playable game:
   navigation, HUD, lessons, challenges, achievements, save/load,
   sound, and the interactive spreadsheet UI itself.
   ========================================================== */

/* ---------------- Persistent game state ---------------- */
const SAVE_KEY = 'gethucode_excel_v1'; // js/data/roadmap.js reads the finished challenges from it;
function defaultState(){
  return {
    xp:0, coins:20, level:1, streak:0, lastPlayISO:null,
    completed:{}, // challengeId -> {correct, hintsUsed, attempts}
    unlocked:{}, // achievementId -> true
    accuracy:{attempts:0, correct:0},
    settings:{
      dark:false, sound:true, bigText:false, highContrast:false, timedMode:false,
      uiSkin:null, // null = not chosen yet; 'sheets' | 'excel' — picked via the entry-point modal
      // Optional user-supplied sound URLs, per event. Blank = use the built-in chime.
      customSounds:{correct:'', wrong:'', levelup:'', boss:'', achievement:'', victory:''}
    },
    perfectWorlds:{}, // worldId -> true (no wrong attempts)
    lastPlayed:null, // {worldId, indexInWorld} — last challenge opened, so "Continue" can resume it
    stats:{
      playerName:'',           // filled in when a certificate is earned
      firstPlay:null,          // ISO date string of first ever challenge
      playCount:0,             // number of distinct days played
      timePlayedMs:0,          // total time spent in the app this session bucket
      correctEver:0, wrongEver:0,
      examBest:0, examAttempts:0, examPass:false,
      examLog:[],              // [{score,total,date}] recent attempts, for the Hall of Fame
      activity:{},             // "YYYY-MM-DD" -> number of challenges completed that day
    },
  };
}
let STATE = loadState();
function loadState(){
  try{
    const raw = localStorage.getItem(SAVE_KEY);
    if(!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if(!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return defaultState();
    const def = defaultState();
    const merged = Object.assign({}, parsed);
    // Deep-merge nested objects so fields added in newer versions survive older saves.
    // Note: build from {} each time — Object.assign(def, parsed) would overwrite
    // def.settings with the raw saved settings and break the customSounds merge below.
    merged.settings = Object.assign({}, def.settings, parsed.settings||{});
    merged.settings.customSounds = Object.assign({}, def.settings.customSounds, (parsed.settings&&parsed.settings.customSounds)||{});
    merged.stats = Object.assign({}, def.stats, parsed.stats||{});
    if(!Array.isArray(merged.stats.examLog)) merged.stats.examLog = [];
    merged.stats.examLog = merged.stats.examLog.map(e=>({score:Number(e.score)||0, total:Number(e.total)||0, date:String(e.date||'')}));
    for(const k of ['examBest','examAttempts','playCount','correctEver','wrongEver','timePlayedMs']) merged.stats[k] = Number(merged.stats[k])||0;
    merged.accuracy = Object.assign({attempts:0, correct:0}, parsed.accuracy||{});
    // Fill top-level keys that older saves may not have (perfectWorlds, lastPlayed, stats…).
    for(const k of Object.keys(def)){
      if(!(k in merged)) merged[k] = def[k];
    }
    for(const k of ['xp','coins','level','streak']) merged[k] = Number(merged[k])||def[k];
    return merged;
  }catch(e){ return defaultState(); }
}
function saveState(){
  try{ localStorage.setItem(SAVE_KEY, JSON.stringify(STATE)); }catch(e){ /* storage unavailable */ }
}
/* ---------------- Continue / resume progress ---------------- */
function nextIncompleteChallenge(){
  // Prefer resuming exactly where the person left off, if that challenge is still unfinished
  if(STATE.lastPlayed){
    const w = WORLDS.find(x=>x.id===STATE.lastPlayed.worldId);
    const ch = w && w.challenges[STATE.lastPlayed.indexInWorld];
    if(ch && !STATE.completed[ch.id]) return {worldId:w.id, indexInWorld:STATE.lastPlayed.indexInWorld};
  }
  // Otherwise, the first not-yet-completed challenge in play order
  const found = ALL_CHALLENGES.find(c=> !STATE.completed[c.id]);
  return found ? {worldId:found.worldId, indexInWorld:found.indexInWorld} : null;
}
function continueLearning(){
  const target = nextIncompleteChallenge();
  if(!target){ showView('view-worldmap'); renderWorldMap(); toast('🏆 Every challenge is already complete!'); return; }
  const w = WORLDS.find(x=>x.id===target.worldId);
  const worldIdx = WORLDS.indexOf(w);
  // A new world starts with its lesson.
  if(!STATE.completed['lesson_'+w.id]){ openLesson(worldIdx); return; }
  openChallenge(target.worldId, target.indexInWorld);
}
function updateContinueUI(){
  const btn = document.getElementById('btn-continue');
  const note = document.getElementById('continue-note');
  if(!btn) return;
  const doneCount = Object.keys(STATE.completed).length;
  if(doneCount===0){
    btn.style.display='none';
    if(note) note.style.display='none';
    return;
  }
  btn.style.display='inline-flex';
  const total = ALL_CHALLENGES.length;
  if(note){
    note.style.display='block';
    if(doneCount>=total){
      note.textContent = '🏆 You\'ve completed every challenge — replay any world from the map, or take the exam again.';
    }else{
      const target = nextIncompleteChallenge();
      const w = target ? WORLDS.find(x=>x.id===target.worldId) : null;
      note.textContent = `Saved locally on this device · ${doneCount}/${total} challenges done` + (w? ` · next up: ${w.name}` : '');
    }
  }
}
function xpForLevel(l){ return 100 + (l-1)*60; }
function addXP(n){
  STATE.xp += n;
  let leveled=false;
  while(STATE.xp >= xpForLevel(STATE.level)){ STATE.xp -= xpForLevel(STATE.level); STATE.level++; leveled=true; }
  if(leveled){ toast('⭐ Level up! You are now Level '+STATE.level, 'xp'); playSound('levelup'); checkMilestoneAchievements(); }
  saveState(); renderHUD();
}
function addCoins(n){ STATE.coins += n; saveState(); renderHUD(); checkMilestoneAchievements(); }
function bumpStreak(){
  const today = new Date().toDateString();
  if(STATE.lastPlayISO === today) return;
  const yesterday = new Date(Date.now()-86400000).toDateString();
  STATE.streak = (STATE.lastPlayISO===yesterday) ? STATE.streak+1 : 1;
  STATE.lastPlayISO = today;
  saveState();
  if(STATE.streak===3) unlockAchievement('streak_3');
  if(STATE.streak===7) unlockAchievement('streak_7');
}
function unlockAchievement(id){
  if(STATE.unlocked[id]) return;
  STATE.unlocked[id]=true; saveState();
  const meta = ACHIEVEMENTS.find(a=>a.id===id);
  toast((meta?meta.icon:'🏅')+' Achievement: '+(meta?meta.name:id), 'ach');
  playSound('achievement');
  renderAchievements();
}
function checkMilestoneAchievements(){
  if(STATE.coins>=200) unlockAchievement('coin_collector');
  if(STATE.coins>=1000) unlockAchievement('rich');
  if(STATE.level>=5) unlockAchievement('level5');
  if(STATE.level>=10) unlockAchievement('level10');
  const doneCount = Object.keys(STATE.completed).length;
  if(doneCount>=10) unlockAchievement('formula_explorer');
  if(doneCount>=ALL_CHALLENGES.length) unlockAchievement('grandmaster');
}

/* ==========================================================
   DASHBOARD — player overview, per-world progress, activity
   heatmap, exam hall of fame, settings, save export/import.
   ========================================================== */
function ensureStats(){
  if(!STATE.stats) STATE.stats = defaultState().stats;
  if(!STATE.stats.activity) STATE.stats.activity = {};
  if(!Array.isArray(STATE.stats.examLog)) STATE.stats.examLog = [];
  if(!STATE.stats.correctEver) STATE.stats.correctEver = 0;
  if(!STATE.stats.wrongEver) STATE.stats.wrongEver = 0;
}
function todayKey(){
  const d=new Date(); const p=n=>String(n).padStart(2,'0');
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
}
function trackActivity(n){
  ensureStats();
  const key=todayKey();
  STATE.stats.activity[key] = (STATE.stats.activity[key]||0) + n;
  STATE.stats.playCount = Object.keys(STATE.stats.activity).length;
  if(!STATE.stats.firstPlay) STATE.stats.firstPlay = new Date().toISOString();
}
function rankForLevel(l){
  const ranks = [
    [1,'Sheet Rookie'],[2,'Cell Cracker'],[3,'Formula Finder'],[4,'Range Ranger'],
    [5,'Function Fanatic'],[6,'Data Drafter'],[7,'Lookup Learner'],[8,'Pivot Pro'],
    [9,'Automation Ace'],[10,'Dashboard Designer'],[12,'Query Commander'],[14,'Regex Rogue'],
    [16,'Grandmaster'],[17,'Dashboard Doyen'],[18,'Pivot Perfectionist']
  ];
  let r=ranks[0][1];
  for(const [min,name] of ranks){ if(l>=min) r=name; }
  return r;
}
function avatarForLevel(l){
  const avs=[['1','🌱'],['2','🌿'],['3','🧭'],['4','🧮'],['5','⭐'],['7','🔥'],['9','🚀'],['11','🏆'],['13','👑'],['16','🌍'],['17','📊'],['18','🔁']];
  let a=avs[0][1]; for(const [min,e] of avs){ if(l>=parseInt(min,10)) a=e; }
  return a;
}
function statBox(big, lab, sub){
  return `<div class="dash-stat"><div class="big">${big}</div><div class="lab">${lab}</div><div class="sub">${sub}</div></div>`;
}
function settingToggle(label, desc, control){
  return `<div class="settings-row"><div><div class="slab">${label}</div><div class="sdesc">${desc}</div></div>${control}</div>`;
}
function toggleHTML(key, on){
  return `<button type="button" class="toggle${on?' on':''}" onclick="toggleSetting('${key}')" title="Toggle ${key}"></button>`;
}
function toggleSetting(key){
  if(key==='dark'){ STATE.settings.dark = !STATE.settings.dark; if(STATE.settings.dark) unlockAchievement('dark_mode'); }
  else if(key==='sound') STATE.settings.sound = !STATE.settings.sound;
  else if(key==='timedMode') STATE.settings.timedMode = !STATE.settings.timedMode;
  else if(key==='bigText') STATE.settings.bigText = !STATE.settings.bigText;
  else if(key==='highContrast') STATE.settings.highContrast = !STATE.settings.highContrast;
  applySettings(); saveState(); renderDashboard();
}
function renderHeatmap(activity){
  const days=35; const today=new Date();
  const weekCount=Math.ceil(days/7);
  const map={}; Object.entries(activity||{}).forEach(([k,v])=> map[k]=v);
  const todayStr=todayKey();
  const p=n=>String(n).padStart(2,'0');
  let html='<div class="heat">';
  for(let w=0; w<weekCount; w++){
    html+='<div class="col">';
    for(let d=0; d<7; d++){
      const daysAgo=(weekCount-1-w)*7 + (6-d);
      const dt=new Date(today.getTime()-daysAgo*86400000);
      const key=dt.getFullYear()+'-'+p(dt.getMonth()+1)+'-'+p(dt.getDate());
      const v=map[key]||0;
      const lvl = v===0 ? '' : (v===1 ? ' l1' : (v<=3 ? ' l2' : ' l3'));
      html+=`<span class="cell${lvl}${key===todayStr?' today':''}" title="${key}: ${v} challenge${v===1?'':'s'}"></span>`;
    }
    html+='</div>';
  }
  html+='</div>';
  return {days, html};
}
function renderDashboard(){
  const root = document.getElementById('dash-root');
  if(!root) return;
  ensureStats();
  const doneCount = Object.keys(STATE.completed).length;
  const total = ALL_CHALLENGES.length;
  const att = STATE.accuracy.attempts || 0;
  const accPct = att ? Math.round((STATE.accuracy.correct/att)*100) : 0;
  const achCount = Object.keys(STATE.unlocked).length;
  const perfectCount = Object.keys(STATE.perfectWorlds).length;
  const need = xpForLevel(STATE.level);
  const xpPct = Math.min(100, Math.round((STATE.xp/need)*100));
  const name = STATE.stats.playerName || 'Player One';

  const hero = `
    <div class="dash-hero">
      <div class="dash-card">
        <div class="player-head">
          <div class="player-avatar"><span>${avatarForLevel(STATE.level)}</span></div>
          <div>
            <div class="name">${escapeHtml(name)}</div>
            <div class="rank">${rankForLevel(STATE.level)} · Level ${STATE.level}</div>
          </div>
        </div>
        <div class="muted">Experience to next level</div>
        <div class="dash-xpbar"><i style="width:${xpPct}%"></i></div>
        <div class="muted" style="margin-top:4px;">${STATE.xp} / ${need} XP</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:12px;">
          <span class="stat-chip">💰 ${STATE.coins} coins</span>
          <span class="stat-chip">🔥 ${STATE.streak}-day streak</span>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" onclick="continueLearning()">▶ Continue</button>
          <button class="btn btn-ghost btn-sm" onclick="showView('view-worldmap'); renderWorldMap();">🗺 World Map</button>
          <button class="btn btn-blue btn-sm" onclick="openSandbox()">🧪 Sandbox</button>
          <button class="btn btn-amber btn-sm" onclick="startExam()">🎓 Exam</button>
        </div>
      </div>
      <div class="dash-card">
        <h3>📈 Statistics</h3>
        <div class="dash-stats">
          ${statBox(doneCount+' / '+total,'Challenges','cleared')}
          ${statBox(accPct+'%','Accuracy','of checks correct')}
          ${statBox(achCount+' / '+ACHIEVEMENTS.length,'Achievements','unlocked')}
          ${statBox(perfectCount,'Perfect Worlds','no wrong answers')}
          ${statBox(STATE.stats.examBest?STATE.stats.examBest+' / 10':'—','Exam Best','best score')}
          ${statBox(STATE.stats.playCount,'Days Practiced','distinct days')}
        </div>
      </div>
    </div>`;

  const worldHtml = WORLDS.map((w,i)=>{
    const done = worldCompletionCount(w);
    const pct = Math.round((done/w.challenges.length)*100);
    const perfect = !!STATE.perfectWorlds[w.id];
    return `<div class="worldbar"><div class="wl">${w.icon}</div><div class="wn">${escapeHtml(w.name)}</div>
      <div class="wtr"><i style="width:${pct}%"></i></div>
      <div class="wp">${done}/${w.challenges.length}</div><div class="wpf">${perfect?'✨':''}</div></div>`;
  }).join('');

  const heat = renderHeatmap(STATE.stats.activity);

  const top = [...STATE.stats.examLog].sort((a,b)=>b.score-a.score).slice(0,5);
  const medals=['🥇','🥈','🥉'];
  const hallHtml = top.length
    ? `<ul class="hall-list">${top.map((e,i)=>`
        <li><span class="medal">${medals[i]||'·'}</span><span>${escapeHtml(e.date)}</span><b>${e.score} / ${e.total}</b></li>`).join('')}</ul>`
    : `<p class="muted">No exam attempts yet — take the certification exam to record your best score.</p>`;

  const settingsHtml = `
    ${settingToggle('Player name', 'Shown on your certificate', `<input id="set-name" value="${escapeHtml(STATE.stats.playerName)}" maxlength="40" style="width:200px; padding:7px 10px; border-radius:10px; border:1px solid var(--grid-line-strong); background:var(--panel); color:var(--ink); font-size:13px;">`)}
    ${settingToggle('Dark mode', 'Easy on the eyes at night', toggleHTML('dark', STATE.settings.dark))}
    ${settingToggle('Sound', 'Play correct / wrong chimes', toggleHTML('sound', STATE.settings.sound))}
    ${settingToggle('Timed mode', 'Countdown timers in worlds 10+', toggleHTML('timedMode', STATE.settings.timedMode))}
    ${settingToggle('Large text', 'Bigger fonts for readability', toggleHTML('bigText', STATE.settings.bigText))}
    ${settingToggle('High contrast', 'Stronger colours for visibility', toggleHTML('highContrast', STATE.settings.highContrast))}
  `;

  root.innerHTML = hero + `
    <div class="dash-hero" style="margin-bottom:0;">
      <div class="dash-card">
        <h3>🗺 World Progress</h3>
        ${worldHtml}
      </div>
      <div class="dash-card">
        <h3>🔥 Activity · last ${heat.days} days</h3>
        <div class="heat-wrap">${heat.html}</div>
        <div class="heat-legend"><span>Less</span><span class="cell"></span><span class="cell l1"></span><span class="cell l2"></span><span class="cell l3"></span><span>More</span></div>
      </div>
    </div>
    <div class="dash-hero" style="margin-bottom:0;">
      <div class="dash-card">
        <h3>🎓 Exam Hall of Fame</h3>
        ${hallHtml}
        <div class="btn-row">
          <button class="btn btn-amber btn-sm" onclick="startExam()">🎓 Take the Exam</button>
          ${STATE.stats.examPass ? `<button class="btn btn-primary btn-sm" onclick="showCertificate()">📜 View Certificate</button>` : ''}
        </div>
      </div>
      <div class="dash-card">
        <h3>⚙ Settings & Data</h3>
        ${settingsHtml}
        <div class="btn-row" style="margin-top:12px;">
          <button class="btn btn-ghost btn-sm" onclick="downloadSave()">💾 Export save</button>
          <button class="btn btn-ghost btn-sm" onclick="document.getElementById('import-file').click()">📥 Import save</button>
          <input type="file" id="import-file" accept=".json,application/json" style="display:none;" onchange="importSaveFromFile(this)">
          <button class="btn btn-red btn-sm" onclick="resetProgress()">🗑 Reset progress</button>
        </div>
      </div>
    </div>`;

  const nameInput = document.getElementById('set-name');
  if(nameInput){
    nameInput.addEventListener('change', ()=>{ STATE.stats.playerName = nameInput.value.trim().slice(0,40); saveState(); });
  }
}

/* ---- Save export / import / reset ---- */
function downloadSave(){
  try{
    const blob = new Blob([JSON.stringify(STATE, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'google-sheets-mastery-save.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url), 1000);
    toast('💾 Save file downloaded');
  }catch(e){ toast('⚠ Export failed — your browser blocked the download.'); }
}
function importSaveFromFile(input){
  const file = input.files && input.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = ()=>{
    try{
      const parsed = JSON.parse(reader.result);
      if(!parsed || typeof parsed.xp !== 'number' || !parsed.settings) throw new Error('bad');
      localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
      toast('📥 Save imported — reloading…');
      setTimeout(()=>location.reload(), 600);
    }catch(e){ toast('⚠ That file is not a valid save file.'); }
  };
  reader.readAsText(file);
  input.value = '';
}
function resetProgress(){
  openModal('🗑 Reset all progress?',
    `<p style="font-size:13px;">This permanently deletes your XP, coins, levels, achievements and streak from this browser. There is <b>no undo</b>.</p>
     <p style="font-size:13px;">Tip: tap <b>Export save</b> first if you might want your progress back later.</p>`,
    ()=>{ try{ localStorage.removeItem(SAVE_KEY); }catch(e){} location.reload(); },
    'Delete everything'
  );
}

/* ---- Certificate ---- */
function recordExamResult(score, total){
  ensureStats();
  STATE.stats.examAttempts++;
  STATE.stats.examLog.push({score, total, date:new Date().toISOString().slice(0,10)});
  STATE.stats.examLog = STATE.stats.examLog.slice(-10);
  if(score > STATE.stats.examBest) STATE.stats.examBest = score;
  if(score >= 7) STATE.stats.examPass = true;
  saveState();
}
function showCertificate(){
  const back = document.getElementById('modalBack');
  back.innerHTML = `
    <div class="modal" style="max-width:560px;">
      <div class="certificate">
        <div class="cert-ribbon">🎓</div>
        <div class="cert-sub">EXCEL &amp; GOOGLE SHEETS</div>
        <div style="font-size:12px; font-weight:800; letter-spacing:.12em; color:var(--accent-green);">CERTIFICATE OF ACHIEVEMENT</div>
        <div class="cert-line">This certifies that</div>
        <div class="cert-name">${escapeHtml(STATE.stats.playerName || 'Your Name Here')}</div>
        <div class="cert-line">has demonstrated spreadsheet mastery by passing the<br><b>Excel and Google Sheets certification exam</b>.</div>
        <div class="cert-seal">🏅 Score ${STATE.stats.examBest} / 10</div>
        <div class="cert-foot">Earned on ${escapeHtml(new Date().toISOString().slice(0,10))} · GethuCode</div>
      </div>
      <div class="modal-actions" style="display:flex; gap:10px; justify-content:center; margin-top:16px; flex-wrap:wrap;">
        <button class="btn btn-primary" onclick="printCertificate()">🖨 Print / Save as PDF</button>
        <button class="btn btn-ghost" onclick="closeModal()">Close</button>
      </div>
    </div>`;
  back.classList.add('show');
}
function printCertificate(){
  window.print();
}

/* ---------------- Navigation ---------------- */
function showView(id){
  if(id!=='view-challenge') clearChallengeTimer();
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo({top:0, behavior:'smooth'});
  if(id==='view-home') updateContinueUI();
  // The ribbon toolbar's "there's more, scroll →" cue is measured against
  // the panel's live scrollWidth/clientWidth. Views are rendered while
  // still display:none (renderSheetStage runs before showView in both
  // openSandbox and openChallenge), so that measurement happens against a
  // hidden, zero-width container and the cue never appears. Re-check once
  // the view is actually visible, on the next frame so layout has settled.
  if(id==='view-sandbox' || id==='view-challenge'){
    requestAnimationFrame(updateRibbonScrollCue);
    requestAnimationFrame(updateSheetsToolbarScrollCue);
  }
}

/* ---------------- Challenge timer (worlds 10+ think-fast mode) ---------------- */
let CHALLENGE_TIMER = null;
function getTimeLimit(ch, worldIdx){
  if(worldIdx < 9) return 0; // Worlds 1-9 stay untimed while the fundamentals sink in
  const base = {mcq:20, value:45, format:30, action:45, formula:60}[ch.type] || 40;
  let secs = base;
  if(worldIdx >= 13 && worldIdx < 17) secs -= 8; // Worlds 14-17 tighten the clock further
  if(ch.boss) secs += 15; // Boss battles get a bit more room, but still run on a clock
  if(ch.type==='action' && ch.target && ch.target.action==='pivot') secs += 15; // Building a pivot is a real task — give it real time
  return Math.max(secs, 15);
}
function clearChallengeTimer(){
  if(CHALLENGE_TIMER){ clearInterval(CHALLENGE_TIMER); CHALLENGE_TIMER=null; }
}
function startChallengeTimer(seconds){
  clearChallengeTimer();
  CTX.timeLimit = seconds;
  CTX.timeLeft = seconds;
  renderTimerUI();
  CHALLENGE_TIMER = setInterval(()=>{
    if(!CTX || CTX.solved){ clearChallengeTimer(); return; }
    CTX.timeLeft--;
    renderTimerUI();
    if(CTX.timeLeft <= 0){ clearChallengeTimer(); handleTimeUp(); }
  }, 1000);
}
function renderTimerUI(){
  const el = document.getElementById('challenge-timer');
  if(!el) return;
  if(!CTX || !CTX.timeLimit){ el.style.display='none'; return; }
  el.style.display='inline-flex';
  el.textContent = '⏱ '+Math.max(CTX.timeLeft,0)+'s';
  el.classList.remove('warn','danger');
  if(CTX.timeLeft<=5) el.classList.add('danger');
  else if(CTX.timeLeft<=10) el.classList.add('warn');
}
function handleTimeUp(){
  if(!CTX || CTX.solved) return;
  STATE.accuracy.attempts++;
  CTX.wrongAttempts++;
  const fb = document.getElementById('feedback-box');
  if(fb){
    fb.className='feedback show bad';
    fb.innerHTML = '<b>⏰ Time\'s up!</b><div class="coach">🎓 Later worlds run on a clock to build real speed — take a breath, maybe peek at a hint, and go again.</div>';
  }
  playSound('wrong');
  saveState();
  startChallengeTimer(CTX.timeLimit); // give a fresh, equally-timed attempt rather than locking the player out
}

/* ---------------- Toasts & confetti ----------------
   Toasts used to all append+animate at once, so a burst of achievements
   (very common right after a boss battle) would stack, overlap the icon
   row above them, and clip long names at the screen edge. Now they queue
   and show one at a time, a beat apart. */
const TOAST_DISPLAY_MS = 2500;
const TOAST_GAP_MS = 260;
let toastQueue = [];
let toastActive = false;
function toast(msg, kind){
  toastQueue.push({msg, kind});
  processToastQueue();
}
function processToastQueue(){
  if(toastActive || !toastQueue.length) return;
  toastActive = true;
  const {msg, kind} = toastQueue.shift();
  const zone = document.getElementById('toast-zone');
  const el = document.createElement('div');
  el.className='toast'+(kind?' '+kind:'');
  el.textContent = msg;
  zone.appendChild(el);
  requestAnimationFrame(()=>{ requestAnimationFrame(()=> el.classList.add('show')); });
  setTimeout(()=>{
    el.classList.remove('show');
    el.classList.add('leaving');
    setTimeout(()=>{
      el.remove();
      toastActive = false;
      setTimeout(processToastQueue, TOAST_GAP_MS);
    }, 320);
  }, TOAST_DISPLAY_MS);
}
function confetti(){
  const colors=['#1c8a5c','#2266d3','#e2a832','#d6483f','#7a4fd6'];
  for(let i=0;i<40;i++){
    const p=document.createElement('div');
    p.className='confetti-piece';
    p.style.left=Math.random()*100+'vw';
    p.style.background=colors[i%colors.length];
    p.style.animationDuration=(2+Math.random()*1.5)+'s';
    p.style.transform=`rotate(${Math.random()*360}deg)`;
    document.getElementById('gsm-root').appendChild(p);
    setTimeout(()=>p.remove(), 3600);
  }
}

/* ---------------- Sound (WebAudio, no external files) ---------------- */
let audioCtx=null;
function ensureAudio(){ if(!audioCtx){ try{ audioCtx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } return audioCtx; }
function beep(freq, dur, type='sine', delay=0, gain=0.18){
  if(!STATE.settings.sound) return;
  const ctx=ensureAudio(); if(!ctx) return;
  const t0=ctx.currentTime+delay;
  const osc=ctx.createOscillator(); const g=ctx.createGain();
  osc.type=type; osc.frequency.value=freq;
  g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(0.001, t0+dur);
  osc.connect(g); g.connect(ctx.destination);
  osc.start(t0); osc.stop(t0+dur);
}
const SOUND_DEFAULTS = {
  correct: ()=>{ beep(660,.12,'sine',0); beep(880,.16,'sine',.1); },
  wrong: ()=>{ beep(180,.22,'sawtooth',0); },
  levelup: ()=>{ beep(523,.1); beep(659,.1,'sine',.1); beep(784,.18,'sine',.2); },
  boss: ()=>{ beep(220,.15,'square',0); beep(330,.15,'square',.15); beep(440,.22,'square',.3); },
  achievement: ()=>{ beep(784,.1); beep(988,.14,'sine',.12); },
  victory: ()=>{ beep(523,.12); beep(659,.12,'sine',.12); beep(784,.12,'sine',.24); beep(1046,.25,'sine',.36); },
};
function playSound(name){
  const fallback = SOUND_DEFAULTS[name];
  if(!fallback) return;
  if(!STATE.settings.sound) return;
  const url = STATE.settings.customSounds && STATE.settings.customSounds[name];
  if(url){
    try{
      const a = new Audio(url);
      a.volume = 0.7;
      const played = a.play();
      if(played && played.catch) played.catch(()=> fallback());
      return;
    }catch(e){ /* fall through to the built-in chime */ }
  }
  fallback();
}

/* ---------------- Sound settings panel ---------------- */
const SOUND_EVENTS = [
  {key:'correct', label:'✅ Correct answer'},
  {key:'wrong', label:'❌ Wrong answer'},
  {key:'levelup', label:'⭐ Level up'},
  {key:'boss', label:'⚔ Boss battle start'},
  {key:'achievement', label:'🏅 Achievement unlocked'},
  {key:'victory', label:'🎉 Challenge complete'},
];
function openSoundSettings(){
  const cs = STATE.settings.customSounds || {};
  const rows = SOUND_EVENTS.map(ev => `
    <div style="margin-bottom:14px;">
      <label style="display:block; font-weight:800; font-size:12.5px; margin-bottom:4px;">${ev.label}</label>
      <div style="display:flex; gap:6px;">
        <input type="url" id="snd-${ev.key}" placeholder="Paste a direct .mp3/.wav link (optional)" value="${escapeHtml(cs[ev.key]||'')}"
          style="flex:1; padding:7px 9px; border-radius:8px; border:1px solid var(--grid-line-strong); background:var(--panel); color:var(--ink); font-size:12.5px;">
        <button type="button" class="btn btn-ghost" style="padding:6px 10px;" onclick="testCustomSound('${ev.key}')">▶ Test</button>
      </div>
    </div>`).join('');
  const body = `
    <p style="font-size:12.5px; margin-top:0; color:color-mix(in srgb, var(--ink) 74%, transparent);">
      Leave any field blank to keep the built-in chime. To use your own, paste a <b>direct link to an audio file</b>
      (.mp3/.wav) that's publicly reachable on the web — a link to a file on your own computer or on
      <code>localhost</code> will only work on your own device, not for other visitors.
    </p>
    <details style="font-size:12.5px; color:var(--ink); background:var(--panel-2); border-radius:10px; padding:10px 12px; margin-bottom:14px;">
      <summary style="cursor:pointer; font-weight:800;">❓ How do I get a link that works? (step-by-step)</summary>
      <div style="margin-top:10px; color:color-mix(in srgb, var(--ink) 75%, transparent);">
        <p style="font-weight:800; margin:10px 0 4px;">Step 1 — Get a sound file</p>
        <p style="margin:0 0 8px;">Download a short .mp3 or .wav from a site that offers free, downloadable sound effects, e.g.
          <b>Pixabay Sound Effects</b> (pixabay.com/sound-effects), <b>Mixkit Free Sound Effects</b> (mixkit.co/free-sound-effects),
          or <b>freesound.org</b> (check each sound's license). Or use one you made/own yourself.</p>
        <p style="font-weight:800; margin:10px 0 4px;">Step 2 — Host it somewhere public</p>
        <p style="margin:0 0 4px;">Pick one:</p>
        <ul style="margin:0 0 8px; padding-left:18px;">
          <li><b>GitHub (free, recommended):</b> create a repo → upload the file → open it in GitHub → click "Raw" →
            copy that URL (it ends in the filename, e.g. <code>.../ding.mp3</code>).</li>
          <li><b>Google Drive:</b> upload → right-click → Share → "Anyone with the link" → copy the share link, then
            turn it into a direct link (replace the file ID into
            <code>https://drive.google.com/uc?export=download&id=FILE_ID</code>).</li>
          <li><b>Dropbox:</b> upload → Share → copy link → change the ending <code>?dl=0</code> to <code>?dl=1</code>.</li>
          <li><b>Your own website/blog host:</b> upload the file there and copy its direct URL if you have that option.</li>
        </ul>
        <p style="font-weight:800; margin:10px 0 4px;">Step 3 — Add it here</p>
        <p style="margin:0;">Paste that link into the event below you want it for (e.g. "Correct answer"), press
          <b>▶ Test</b> to confirm it plays, then <b>Apply</b> to save. Leave it blank any time to go back to the
          built-in chime for that event.</p>
      </div>
    </details>
    ${rows}
    <button type="button" class="btn btn-red" style="margin-top:4px;" onclick="resetCustomSounds()">↺ Reset all to built-in sounds</button>
  `;
  openModal('🔊 Customize Sounds', body, saveSoundSettings);
}
function testCustomSound(key){
  const el = document.getElementById('snd-'+key);
  const url = el ? el.value.trim() : '';
  if(!url){ playSound(key); return; }
  try{
    const a = new Audio(url);
    a.play().catch(()=> toast('⚠ Could not play that link — check the URL and that the host allows direct playback.'));
  }catch(e){ toast('⚠ That link could not be played.'); }
}
function saveSoundSettings(){
  STATE.settings.customSounds = STATE.settings.customSounds || {};
  SOUND_EVENTS.forEach(ev=>{
    const el = document.getElementById('snd-'+ev.key);
    STATE.settings.customSounds[ev.key] = el ? el.value.trim() : '';
  });
  saveState();
  toast('🔊 Sound settings saved');
}
function resetCustomSounds(){
  STATE.settings.customSounds = {correct:'', wrong:'', levelup:'', boss:'', achievement:'', victory:''};
  saveState();
  toast('↺ Reverted to built-in sounds');
}

/* ---------------- Dark mode / accessibility ---------------- */
function applySettings(){
  document.getElementById('gsm-root').classList.toggle('dark', STATE.settings.dark);
  document.getElementById('gsm-root').style.fontSize = STATE.settings.bigText ? '117%' : '100%';
  document.getElementById('gsm-root').style.filter = STATE.settings.highContrast ? 'contrast(1.25) saturate(1.1)' : 'none';
  document.getElementById('gsm-root').classList.toggle('excel-skin', STATE.settings.uiSkin==='excel');
  const timerBtn = document.getElementById('toggle-timer');
  if(timerBtn) timerBtn.style.opacity = STATE.settings.timedMode ? '1' : '.45';
}

/* ---------------- UI skin picker (Google Sheets look vs MS Excel look) ---------------- */
// Called at any entry point that drops the learner into the spreadsheet grid.
// The first time, it asks which UI they'd like; afterwards it just runs `next()`.
function ensureUISkin(next){
  if(STATE.settings.uiSkin){ next(); return; }
  chooseUISkin(next);
}
function chooseUISkin(next){
  const back=document.getElementById('modalBack');
  back.innerHTML = `<div class="modal">
    <h3>Choose your spreadsheet look</h3>
    <p style="margin:8px 0 16px; font-size:13.5px; color:color-mix(in srgb, var(--ink) 74%, transparent);">
      Same lessons and grid engine either way — this only changes the colours and chrome. Switch anytime from the 🔀 button in the top bar.
    </p>
    <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap; margin-bottom:6px;">
      <button class="btn btn-primary" id="pick-skin-sheets" style="min-width:170px;">📗 Google Sheets UI</button>
      <button class="btn btn-blue" id="pick-skin-excel" style="min-width:170px;">📘 Microsoft Excel UI</button>
    </div>
  </div>`;
  back.classList.add('show');
  const pick=(skin)=>{
    STATE.settings.uiSkin = skin;
    applySettings();
    saveState();
    closeModal();
    refreshActiveToolbar();
    if(next) next();
  };
  document.getElementById('pick-skin-sheets').onclick = ()=>pick('sheets');
  document.getElementById('pick-skin-excel').onclick = ()=>pick('excel');
}

/* ---------------- HUD ---------------- */
function renderHUD(){
  document.getElementById('hud-level').textContent = 'Lv '+STATE.level;
  document.getElementById('hud-coins').textContent = STATE.coins;
  document.getElementById('hud-streak').textContent = STATE.streak;
  const need = xpForLevel(STATE.level);
  document.getElementById('hud-xpbar').style.width = Math.min(100, (STATE.xp/need)*100)+'%';
  document.getElementById('hud-xp-text').textContent = STATE.xp+' / '+need+' XP';
}

/* ---------------- World map ---------------- */
function worldCompletionCount(w){
  return w.challenges.filter(c=>STATE.completed[c.id]).length;
}
function renderWorldMap(){
  const grid = document.getElementById('world-grid');
  grid.innerHTML='';
  WORLDS.forEach((w, idx)=>{
    const done = worldCompletionCount(w);
    const pct = Math.round((done/w.challenges.length)*100);
    const card = document.createElement('button');
    card.type='button';
    card.className='world-card';
    card.innerHTML = `
      <div class="wcard-inner">
        <div class="wnum">WORLD ${idx+1}</div>
        <div class="wicon">${w.icon}</div>
        <h3>${w.name}</h3>
        <p>${w.tagline}</p>
        <div class="world-progress"><i style="width:${pct}%"></i></div>
        <div class="world-meta"><span>${done}/${w.challenges.length} cleared</span><span>${pct}%</span></div>
      </div>
    `;
    card.onclick=()=>openWorld(idx);
    grid.appendChild(card);
  });
}

/* ---------------- World detail (lesson + node path) ---------------- */
let CURRENT_WORLD_IDX=0;
function openWorld(idx){
  CURRENT_WORLD_IDX=idx;
  const w=WORLDS[idx];
  document.getElementById('world-crumb').textContent = 'World '+(idx+1)+': '+w.name;
  document.getElementById('world-detail-icon').textContent = w.icon;
  document.getElementById('world-detail-title').textContent = w.name;
  document.getElementById('world-detail-tag').textContent = w.tagline;
  const path = document.getElementById('node-path');
  path.innerHTML='';
  // lesson node first
  const lessonDone = STATE.completed['lesson_'+w.id];
  const lnode = document.createElement('button');
  lnode.type='button';
  lnode.className='node '+(lessonDone?'done': 'current');
  lnode.innerHTML = `<div class="nicon">📖</div><div class="nlabel">Lesson</div><div class="ntype">Read & learn</div>`;
  lnode.onclick=()=>openLesson(idx);
  path.appendChild(lnode);
  w.challenges.forEach((c,ci)=>{
    const done = STATE.completed[c.id];
    const nextOne = lessonDone && !done && w.challenges.slice(0,ci).every(x=>STATE.completed[x.id]);
    const node = document.createElement('button');
    node.type='button';
    node.className='node '+(done?'done':(nextOne?'current':''));
    node.innerHTML = `<div class="nicon">${c.boss?'🛡':iconForType(c.type)}</div><div class="nlabel">${c.title}</div><div class="ntype">${c.boss?'Boss Battle':c.kicker}</div>`;
    node.onclick=()=>openChallenge(w.id, ci);
    path.appendChild(node);
  });
  showView('view-world');
}
function iconForType(t){ return {formula:'🧮', value:'✍', format:'🎨', action:'🖱', mcq:'❓'}[t] || '🎲'; }

/* ---------------- Lesson screen ---------------- */
function openLesson(idx){
  const w=WORLDS[idx];
  const l=w.lesson;
  const card = document.getElementById('lesson-content');
  card.innerHTML = `
    <div class="crumbs"><button onclick="openWorld(${idx})">&larr; ${w.name}</button></div>
    <h2>${w.icon} ${l.title}</h2>
    <div class="prof"><div class="avatar">🎓</div><div class="bubble">${l.prof}</div></div>
    ${l.diagram? `<div class="lesson-diagram">${l.diagram}</div>` : ''}
    <ul class="lesson-points">${l.points.map(p=>`<li>${p}</li>`).join('')}</ul>
    ${l.example? `<div class="example-box">💡 <b>Example:</b> ${l.example}</div>` : ''}
    ${EXCEL_NOTES[w.id]? `<div class="excel-note"><b>📗 In Excel:</b> ${EXCEL_NOTES[w.id]}</div>` : ''}
    <div class="lesson-nav">
      <button class="btn btn-ghost" onclick="openWorld(${idx})">Back to map</button>
      <button class="btn btn-primary" onclick="completeLessonAndStart(${idx})">Start Practicing →</button>
    </div>
  `;
  showView('view-lesson');
}
function completeLessonAndStart(idx){
  const w=WORLDS[idx];
  STATE.completed['lesson_'+w.id]=true; saveState();
  if(w.challenges.length) openChallenge(w.id, 0); else openWorld(idx);
}

/* ---------------- Achievements screen ---------------- */
function renderAchievements(){
  const grid = document.getElementById('ach-grid');
  grid.innerHTML='';
  const unlockedCount = Object.keys(STATE.unlocked).length;
  document.getElementById('ach-count').textContent = unlockedCount+' / '+ACHIEVEMENTS.length+' unlocked';
  ACHIEVEMENTS.forEach(a=>{
    const on = !!STATE.unlocked[a.id];
    const el=document.createElement('div');
    el.className='ach'+(on?' unlocked':'');
    el.innerHTML = `<div class="aicon">${a.icon}</div><h4>${a.name}</h4><p>${a.desc}</p>`;
    grid.appendChild(el);
  });
}

/* ---------------- Challenge runner ---------------- */
let CTX = null; // active challenge context
function openChallenge(worldId, indexInWorld){
  const w = WORLDS.find(w=>w.id===worldId);
  const ch = w.challenges[indexInWorld];
  STATE.lastPlayed = {worldId, indexInWorld};
  saveState();
  CTX = {
    world:w, worldIdx: WORLDS.indexOf(w), indexInWorld, ch,
    wb: buildWorkbookFor(ch),
    hintsUsed:0, wrongAttempts:0, solved:false, hintStep:0,
    sel:null, activeCell:null, clipboard:null, undoStack:[], redoStack:[],
    mcqSelected:null, mcqOrder:null
  };
  document.getElementById('brief-kicker').textContent = (ch.boss?'⚔ BOSS BATTLE — ':'')+ch.kicker;
  document.getElementById('brief-title').textContent = ch.title;
  document.getElementById('brief-story').innerHTML = ch.story;
  document.getElementById('brief-goal').innerHTML = '🎯 <b>Goal:</b> '+(ch.task||'Answer the question.');
  const excelNote = EXCEL_CHALLENGE_NOTES[ch.id];
  document.getElementById('brief-excel').innerHTML = excelNote ? '<b>📗 In Excel:</b> '+excelNote : '';
  document.getElementById('brief-excel').hidden = !excelNote;
  const hintList = document.getElementById('hint-list');
  hintList.innerHTML='';
  (ch.hints||[]).forEach((h,i)=>{
    const el=document.createElement('div');
    el.className='hint-item';
    el.textContent = 'Hint '+(i+1)+' (tap to reveal)';
    el.onclick=()=>revealHint(el,h,i);
    hintList.appendChild(el);
  });
  showHintStep(0);
  document.getElementById('feedback-box').className='feedback';
  document.getElementById('feedback-box').innerHTML='';
  const submitZone = document.getElementById('submit-zone');
  submitZone.innerHTML='';
  const btn=document.createElement('button');
  btn.className='btn btn-primary'; btn.textContent='Check My Work ✅';
  btn.onclick=checkCurrentChallenge;
  submitZone.appendChild(btn);
  if(ch.type!=='mcq' && !ch.boss){
    const revealBtn=document.createElement('button');
    revealBtn.className='btn btn-ghost btn-sm';
    revealBtn.style.marginTop='8px';
    revealBtn.style.display='block';
    revealBtn.textContent='🙈 Just show me (-10 coins, no badge)';
    revealBtn.onclick=()=>revealAnswer(ch);
    submitZone.appendChild(revealBtn);
  }

  const stageZone = document.getElementById('stage-zone');
  clearOtherSheetStages('stage-zone');
  stageZone.innerHTML='';
  if(ch.type==='mcq'){ renderMCQStage(stageZone, ch); }
  else { renderSheetStage(stageZone, CTX.wb); }

  const limit = STATE.settings.timedMode ? getTimeLimit(ch, CTX.worldIdx) : 0;
  if(limit>0) startChallengeTimer(limit);
  else { CTX.timeLimit=0; renderTimerUI(); }

  showView('view-challenge');
}
function revealHint(el, text, i){
  if(CTX.hintsUsed <= i) CTX.hintsUsed = i+1;
  el.textContent = '💡 '+text;
  el.classList.add('revealed');
  updateHintNavUI();
}
/* ---- Hint stepper: one hint visible at a time.
   "Next" only appears once the CURRENT hint has been revealed (tapped) --
   so a person can't skip ahead without looking at the one they're on.
   "Back" only appears when there IS a previous hint (hidden on hint 1). ---- */
function showHintStep(i){
  const hintEls = document.querySelectorAll('#hint-list .hint-item');
  const nav = document.getElementById('hint-nav');
  if(!hintEls.length){ if(nav) nav.style.display='none'; return; }
  if(i<0) i=0;
  if(i>hintEls.length-1) i=hintEls.length-1;
  CTX.hintStep = i;
  hintEls.forEach((el,idx)=>{ el.style.display = idx===i ? 'flex' : 'none'; });
  if(nav) nav.style.display='flex';
  updateHintNavUI();
}
function updateHintNavUI(){
  const hintEls = document.querySelectorAll('#hint-list .hint-item');
  const total = hintEls.length;
  const prevBtn = document.getElementById('hint-prev');
  const nextBtn = document.getElementById('hint-next');
  const counter = document.getElementById('hint-counter');
  if(!total){ if(prevBtn)prevBtn.style.display='none'; if(nextBtn)nextBtn.style.display='none'; if(counter)counter.textContent=''; return; }
  const step = CTX.hintStep||0;
  if(counter) counter.textContent = 'Hint '+(step+1)+' / '+total;
  if(prevBtn) prevBtn.style.display = step>0 ? 'inline-flex' : 'none';
  const currentRevealed = hintEls[step] && hintEls[step].classList.contains('revealed');
  if(nextBtn) nextBtn.style.display = (step<total-1 && currentRevealed) ? 'inline-flex' : 'none';
}
function hintStepPrev(){ if((CTX.hintStep||0)>0) showHintStep(CTX.hintStep-1); }
function hintStepNext(){
  const hintEls = document.querySelectorAll('#hint-list .hint-item');
  const step = CTX.hintStep||0;
  if(step<hintEls.length-1 && hintEls[step].classList.contains('revealed')) showHintStep(step+1);
}
function describeChallengeTarget(ch){
  const t = ch.target;
  if(!t) return '';
  if(t.cells){ return Object.entries(t.cells).map(([ref,v])=>`${ref} = ${JSON.stringify(v)}`).join(', '); }
  if(t.format){ return `${t.cell}: ${Object.keys(t.format).join(', ')} = ${Object.values(t.format).join(', ')}`; }
  const formula = solutionOf(ch);
  if(formula){ return `${t.cell}: ${formula}`; }
  if(t.value!==undefined && t.cell){ return `${t.cell} should equal ${JSON.stringify(t.value)}`; }
  if(t.spill){ return `${t.cell} spills: ${t.spill.join(' → ')}`; }
  if(t.spillRows){ return `${t.cell} spills a table starting there — see the hints for the exact rows.`; }
  if(t.action){ return `Action needed: ${t.action}` + (t.range?` on range ${t.range}`:'') + (t.col?` (column ${t.col})`:''); }
  if(t.mustUse){ return `Formula must use: ${t.mustUse.join(', ')}`; }
  return '';
}
function revealAnswer(ch){
  if(!CTX || CTX.solved) return;
  if(STATE.coins<10){ toast('Need 10 coins to reveal — keep practicing to earn some!'); return; }
  STATE.coins-=10; saveState(); renderHUD();
  const fb=document.getElementById('feedback-box');
  const desc = describeChallengeTarget(ch);
  fb.className='feedback show';
  fb.innerHTML = `<b>👀 Revealed:</b> ${desc ? escapeHtml(desc) : 'See explanation below.'}<div class="coach">🎓 ${ch.explain}</div>`;
}
function buildWorkbookFor(ch){
  const wb = new Workbook();
  const g = ch.grid || {cols:6, rows:8, data:{}};
  const main = wb.add('Sheet1', g.cols||6, g.rows||8);
  Object.entries(g.data||{}).forEach(([ref,val])=> main.setRaw(ref, val));
  if(g.otherSheet){
    const other = wb.add(g.otherSheet.name, 6, 8);
    Object.entries(g.otherSheet.data||{}).forEach(([ref,val])=> other.setRaw(ref, val));
  }
  recalc(wb);
  return wb;
}

/* ---- MCQ stage (answer options shuffled each time — order never memorisable) ---- */
function renderMCQStage(zone, ch){
  const wrap=document.createElement('div');
  wrap.className='lesson-card';
  wrap.style.margin='0';
  wrap.innerHTML = `<h3 style="margin-top:0;">🤔 ${ch.task||'Choose the best answer:'}</h3>`;
  const opts=document.createElement('div');
  opts.style.display='grid'; opts.style.gap='10px'; opts.style.marginTop='14px';
  CTX.mcqSelected = null;
  const order = ch.options.map((_,i)=>i).sort(()=>Math.random()-0.5);
  CTX.mcqOrder = order;
  order.forEach(origIdx=>{
    const b=document.createElement('button');
    // "mcq-option" gives every choice a visible resting border (btn-ghost
    // is a borderless text-link style, wrong fit for a set of choices you
    // need to tell apart at a glance). Selection is tracked via the
    // "selected" class, not an inline style, so it can be reliably cleared.
    b.className='btn mcq-option';
    b.style.textAlign='left'; b.style.justifyContent='flex-start';
    b.textContent=ch.options[origIdx];
    b.dataset.idx=origIdx;
    b.onclick=()=>{
      CTX.mcqSelected=origIdx;
      [...opts.children].forEach(c=>c.classList.remove('selected','wrong'));
      b.classList.add('selected');
    };
    opts.appendChild(b);
  });
  wrap.appendChild(opts);
  zone.appendChild(wrap);
}

/* renderSheetStage()'s template below hardcodes ids — nameBox, formulaInput,
   gridHost, pivotSidebarHost, sheetTabsHost, etc. — and it's called
   independently for the Challenge stage (#stage-zone), Sandbox
   (#sandbox-host), and the Exam (#exam-box). None of those three hosts ever
   got cleared when you navigated to one of the *other* two, so visiting
   more than one of them left duplicate ids sitting in the document at
   once. document.getElementById() (used everywhere: wireToolbar,
   renderGridTable, renderPivotSidebar, selectCell, ...) always resolves to
   whichever copy comes FIRST in source order — not necessarily the one in
   the view you're actually looking at — so every read/update could
   silently land on a stale, hidden instance instead of the visible one.
   This is why, e.g., the pivot customization sidebar (and sometimes the
   grid itself) could appear to just not show up: it was rendering
   correctly into an invisible leftover copy. Clearing the other two hosts
   right before building a fresh stage guarantees only one live copy of
   these ids exists in the document at any time. */
function clearOtherSheetStages(exceptHostId){
  ['stage-zone','sandbox-host','exam-box'].forEach(hostId=>{
    if(hostId===exceptHostId) return;
    const host = document.getElementById(hostId);
    if(host) host.innerHTML='';
  });
}
/* ---- Spreadsheet stage ---- */
function renderSheetStage(zone, wb){
  const wrap=document.createElement('div');
  wrap.className='sheet-wrap';
  wrap.innerHTML = `<div id="toolbarHost">` + buildActiveToolbarHTML() + `</div>
    <div class="formula-bar">
      <input class="name-box" id="nameBox" readonly value="A1">
      <span class="fx">fx</span>
      <div class="fx-wrap">
        <input id="formulaInput" placeholder="Type a value or =FORMULA and press Enter">
        <div id="fxSuggest" class="fx-suggest"></div>
      </div>
    </div>
    <div class="sheet-body-row" style="display:flex; flex-direction:row; height:480px; align-items:stretch;">
      <div style="flex:1; display:flex; flex-direction:column; min-width:0; overflow:hidden;">
        <div id="filterChipHost" style="padding:0 14px;"></div>
        <div class="grid-scroll" id="gridScrollWrap" style="flex:1; height:100%; max-height:none; overflow:auto;"><div id="gridHost"></div></div>
      </div>
      <div id="pivotSidebarHost" style="width:320px; max-width:44vw; display:none; flex-direction:column; background:var(--panel-2); border-left:1px solid var(--grid-line-strong); padding:14px; overflow-y:auto; height:100%; font-size:13px; flex-shrink:0;">
      </div>
    </div>
    <div id="sheetTabsHost"></div>
    <div id="extraResults" style="padding:10px 14px; display:none;"></div>
  `;
  zone.appendChild(wrap);
  wireToolbar();
  wireFormulaBar();
  updateRibbonScrollCue();
  updateSheetsToolbarScrollCue();
  renderGridTable(wb.active);
  renderSheetTabs();
  if(!CTX.activeCell) selectCell('A1');
  // If we're opening straight into a pivot sheet (e.g. resuming sandbox/a
  // challenge whose active sheet is already a pivot table), show the
  // config sidebar immediately instead of waiting for switchActiveSheet().
  const activeSheetObj = wb.sheets[wb.active];
  const sideHost = document.getElementById('pivotSidebarHost');
  if(sideHost){
    if(activeSheetObj && activeSheetObj.isPivot){
      sideHost.style.display = 'flex';
      renderPivotSidebar(activeSheetObj);
    } else {
      sideHost.style.display = 'none';
    }
  }
}
/* ---- Sheet tabs (multi-sheet workbook, like real Excel tabs) ---- */
function renderSheetTabs(){
  const host = document.getElementById('sheetTabsHost');
  if(!host || !CTX) return;
  const wb = CTX.wb;
  const canManage = CTX.ch && CTX.ch.type==='sandbox';
  let html = '<div class="sheet-tabs">';
  wb.order.forEach(name=>{
    const active = name===wb.active ? ' active' : '';
    html += `<button type="button" class="sheet-tab${active}" onclick="switchActiveSheet(${jsAttrStr(name)})" title="${canManage?'Double-click to rename':escapeHtml(name)}"${canManage?` ondblclick="renameSheet(${jsAttrStr(name)})"`:''}>${escapeHtml(name)}</button>`;
  });
  if(canManage){
    html += `<button type="button" class="sheet-tab add-tab" title="Add sheet" onclick="addSheetTab()">＋</button>`;
  }
  html += '</div>';
  host.innerHTML = html;
}
function switchActiveSheet(name){
  if(!CTX || !CTX.wb.sheets[name] || name===CTX.wb.active){ if(CTX && CTX.wb.sheets[name]) renderSheetTabs(); return; }
  CTX.wb.active = name;
  CTX.activeCell = null; CTX.sel = null;
  recalc(CTX.wb);
  renderGridTable(name);
  renderSheetTabs();
  selectCell('A1');
  const sheet = CTX.wb.sheets[name];
  const side = document.getElementById('pivotSidebarHost');
  if(side){
    if(sheet.isPivot){
      side.style.display = 'flex';
      renderPivotSidebar(sheet);
    } else {
      side.style.display = 'none';
    }
  }
}
function addSheetTab(){
  if(!CTX) return;
  let n = CTX.wb.order.length+1, name = 'Sheet'+n;
  while(CTX.wb.sheets[name]){ n++; name = 'Sheet'+n; }
  CTX.wb.add(name, 10, 16);
  recalc(CTX.wb);
  switchActiveSheet(name);
  toast('📄 Added '+name);
}
function renameSheet(oldName){
  if(!CTX) return;
  const name = (prompt('Rename sheet', oldName)||'').trim();
  if(!name || name===oldName) return;
  if(CTX.wb.sheets[name]){ toast('⚠ A sheet named "'+name+'" already exists.'); return; }
  const sheet = CTX.wb.sheets[oldName];
  sheet.name = name;
  CTX.wb.sheets[name] = sheet;
  delete CTX.wb.sheets[oldName];
  const idx = CTX.wb.order.indexOf(oldName);
  if(idx>-1) CTX.wb.order[idx] = name;
  if(CTX.wb.active===oldName) CTX.wb.active = name;
  toast('✏ Note: formulas that referenced "'+oldName+'" won\'t auto-update.');
  renderSheetTabs();
}
function wireToolbar(){
  // Toolbar buttons already wire themselves via inline onclick attributes.
  // This hook exists so future toolbar state syncing (e.g. highlighting
  // "Bold" when the active cell is already bold) has a single place to live.
  const sheet = CTX && CTX.wb ? CTX.wb.activeSheet() : null;
  const filterBtn = document.getElementById('tb-filter');
  if(filterBtn) filterBtn.classList.toggle('active', !!(sheet && sheet.filterActive));
}
/* ---- Ribbon tab switcher ---- */
function ribbonTab(btn){
  const ribbon = btn.closest('.ribbon');
  if(!ribbon) return;
  // deactivate all tabs and panels
  ribbon.querySelectorAll('.ribbon-tab').forEach(t=>t.classList.remove('active'));
  ribbon.querySelectorAll('.ribbon-panel').forEach(p=>p.classList.remove('active'));
  // activate clicked tab + matching panel
  btn.classList.add('active');
  const panelId = btn.dataset.tab;
  const panel = ribbon.querySelector('#'+panelId);
  if(panel) panel.classList.add('active');
  updateRibbonScrollCue();
}
/* ---- Toolbar dispatcher: picks the real UI for the active skin ---- */
function buildActiveToolbarHTML(){
  const legacy = '<div class="toolbar" style="display:none;"></div>';
  return legacy + (STATE.settings.uiSkin==='sheets' ? buildSheetsToolbarHTML() : buildExcelToolbarHTML());
}
// Re-renders just the toolbar in place (used when the user switches skin
// mid-session via the 🔀 button, so the buttons swap live instead of only
// their colours) — keeps grid/selection state untouched.
function refreshActiveToolbar(){
  const host = document.getElementById('toolbarHost');
  if(!host) return;
  host.innerHTML = buildActiveToolbarHTML();
  wireToolbar();
  updateRibbonScrollCue();
  updateSheetsToolbarScrollCue();
}
function buildExcelToolbarHTML(){
  return `
  <!-- ============================================================
       MS Excel-Style Ribbon
       ============================================================ -->
  <div class="ribbon" id="ribbon">

    <!-- Tab row -->
    <div class="ribbon-tabs" role="tablist">
      <button class="ribbon-tab active" data-tab="tab-home"   role="tab" onclick="ribbonTab(this)">Home</button>
      <button class="ribbon-tab"         data-tab="tab-insert" role="tab" onclick="ribbonTab(this)">Insert</button>
      <button class="ribbon-tab"         data-tab="tab-data"   role="tab" onclick="ribbonTab(this)">Data</button>
      <button class="ribbon-tab"         data-tab="tab-format" role="tab" onclick="ribbonTab(this)">Format</button>
      <div style="flex:1;"></div>
      <button class="ribbon-tab" title="Switch Sheets / Excel view" onclick="chooseUISkin()">🔀 UI</button>
    </div>

    <div class="ribbon-panel-wrap" id="ribbonPanelWrap">
    <!-- ===== TAB: HOME ===== -->
    <div class="ribbon-panel active" id="tab-home" role="tabpanel">

      <!-- Clipboard group -->
      <div class="rb-group">
        <div class="rb-btns">
          <button class="rb-btn" title="Paste (Ctrl+V)" onclick="doCtrlV()">
            <span class="rbi">📋</span>
            <span class="rbt">Paste</span>
          </button>
          <div class="rb-divider"></div>
          <div class="rb-col">
            <button class="rb-sm" title="Cut (Ctrl+X)" onclick="doCtrlX()">
              <span class="rbi">✂</span><span class="rbt">Cut</span>
            </button>
            <button class="rb-sm" title="Copy (Ctrl+C)" onclick="doCtrlC()">
              <span class="rbi">⧈</span><span class="rbt">Copy</span>
            </button>
            <button class="rb-sm" id="rb-format-painter" title="Format Painter" onclick="toolbarFormatPainter()">
              <span class="rbi">🖌</span><span class="rbt">Format Painter</span>
            </button>
          </div>
        </div>
        <div class="rb-label">Clipboard</div>
      </div>

      <!-- Font group -->
      <div class="rb-group">
        <div class="rb-btns" style="flex-wrap:wrap; max-width:280px; align-content:flex-start;">
          <!-- Row 1: font-family + font-size selects -->
          <div style="display:flex; gap:2px; width:100%; align-items:center; margin-bottom:2px;">
            <select title="Font Family" style="flex:1; min-width:0;" onchange="toolbarFontFamily(this.value)">
              <option value="Calibri">Calibri</option>
              <option value="Arial">Arial</option>
              <option value="Roboto">Roboto</option>
              <option value="Consolas">Consolas</option>
              <option value="Georgia">Georgia</option>
              <option value="Verdana">Verdana</option>
              <option value="Times New Roman">Times New Roman</option>
            </select>
            <select title="Font Size" style="width:46px;" onchange="toolbarFontSize(this.value)">
              <option>8</option><option>9</option><option>10</option><option>11</option>
              <option selected>12</option><option>14</option><option>16</option>
              <option>18</option><option>20</option><option>24</option><option>28</option><option>36</option>
            </select>
          </div>
          <!-- Row 2: B I S + color pickers -->
          <div style="display:flex; align-items:center; gap:1px;">
            <button class="rb-sm" title="Bold (Ctrl+B)" id="tb-bold" onclick="toolbarFormat('bold')" style="font-weight:800; font-size:13px; min-width:24px;">B</button>
            <button class="rb-sm" title="Italic (Ctrl+I)" id="tb-italic" onclick="toolbarFormat('italic')" style="font-style:italic; font-size:13px; min-width:24px;">I</button>
            <button class="rb-sm" title="Underline" id="tb-under" onclick="toolbarFormat('underline')" style="text-decoration:underline; font-size:13px; min-width:24px;">U</button>
            <button class="rb-sm" title="Strikethrough" id="tb-strike" onclick="toolbarFormat('strike')" style="text-decoration:line-through; font-size:13px; min-width:24px;">S</button>
            <div class="rb-divider" style="margin:2px 3px;"></div>
            <button class="rb-color-btn" title="Font Color" onclick="document.getElementById('rbFontColor').click()" style="height:46px;">
              <span style="font-size:16px; font-weight:800; line-height:1; font-family:Georgia,serif;">A</span>
              <span id="rbFontColorBar" class="rb-color-swatch" style="background:#000;"></span>
            </button>
            <input type="color" id="rbFontColor" value="#000000" onchange="toolbarFontColor(this.value); document.getElementById('rbFontColorBar').style.background=this.value;">
            <button class="rb-color-btn" title="Fill Color" onclick="document.getElementById('rbFillColor').click()" style="height:46px;">
              <span style="font-size:16px; line-height:1;">🖊</span>
              <span id="rbFillColorBar" class="rb-color-swatch" style="background:#ffff00;"></span>
            </button>
            <input type="color" id="rbFillColor" value="#ffff00" onchange="toolbarFillColor(this.value); document.getElementById('rbFillColorBar').style.background=this.value;">
          </div>
        </div>
        <div class="rb-label">Font</div>
      </div>

      <!-- Alignment group -->
      <div class="rb-group">
        <div class="rb-btns">
          <div class="rb-col">
            <button class="rb-sm" title="Align Top" onclick="showVAlignInfo('Top')">
              <span class="rbi" style="font-size:13px;">⬆</span><span class="rbt">Top</span>
            </button>
            <button class="rb-sm" title="Align Middle" onclick="showVAlignInfo('Middle')">
              <span class="rbi" style="font-size:13px;">⬛</span><span class="rbt">Mid</span>
            </button>
            <button class="rb-sm" title="Align Bottom" onclick="showVAlignInfo('Bottom')">
              <span class="rbi" style="font-size:13px;">⬇</span><span class="rbt">Bot</span>
            </button>
          </div>
          <div class="rb-divider"></div>
          <div class="rb-col">
            <button class="rb-sm" title="Align Left" onclick="toolbarAlign('left')">
              <span class="rbi" style="font-size:13px;">≡←</span><span class="rbt">Left</span>
            </button>
            <button class="rb-sm" title="Align Center" onclick="toolbarAlign('center')">
              <span class="rbi" style="font-size:13px;">≡</span><span class="rbt">Center</span>
            </button>
            <button class="rb-sm" title="Align Right" onclick="toolbarAlign('right')">
              <span class="rbi" style="font-size:13px;">≡→</span><span class="rbt">Right</span>
            </button>
          </div>
          <div class="rb-divider"></div>
          <div class="rb-col">
            <button class="rb-sm" title="Wrap Text" onclick="toolbarWrap()">
              <span class="rbi" style="font-size:13px;">↵</span><span class="rbt">Wrap</span>
            </button>
            <button class="rb-sm" title="Merge &amp; Center" onclick="toolbarMerge()">
              <span class="rbi" style="font-size:13px;">☐↔</span><span class="rbt">Merge</span>
            </button>
          </div>
        </div>
        <div class="rb-label">Alignment</div>
      </div>

      <!-- Borders group -->
      <div class="rb-group">
        <div class="rb-btns">
          <div class="rb-col">
            <button class="rb-sm" title="All Borders" onclick="toolbarBorder('all')">
              <span class="rbi" style="font-size:13px;">⊞</span><span class="rbt">All</span>
            </button>
            <button class="rb-sm" title="Outer Borders" onclick="toolbarBorder('outer')">
              <span class="rbi" style="font-size:13px;">▢</span><span class="rbt">Outer</span>
            </button>
            <button class="rb-sm" title="No Borders" onclick="toolbarBorder('none')">
              <span class="rbi" style="font-size:13px;">☒</span><span class="rbt">None</span>
            </button>
          </div>
          <div class="rb-divider"></div>
          <div class="rb-col">
            <button class="rb-sm" title="Top Border" onclick="toolbarBorder('top')">
              <span class="rbi" style="font-size:13px;">▔</span><span class="rbt">Top</span>
            </button>
            <button class="rb-sm" title="Bottom Border" onclick="toolbarBorder('bottom')">
              <span class="rbi" style="font-size:13px;">▁</span><span class="rbt">Bottom</span>
            </button>
          </div>
          <div class="rb-col">
            <button class="rb-sm" title="Left Border" onclick="toolbarBorder('left')">
              <span class="rbi" style="font-size:13px;">▌</span><span class="rbt">Left</span>
            </button>
            <button class="rb-sm" title="Right Border" onclick="toolbarBorder('right')">
              <span class="rbi" style="font-size:13px;">▐</span><span class="rbt">Right</span>
            </button>
          </div>
        </div>
        <div class="rb-label">Borders</div>
      </div>

      <!-- Number group -->
      <div class="rb-group">
        <div class="rb-btns">
          <div class="rb-col">
            <button class="rb-sm" title="Format as Currency" onclick="toolbarCurrency()">
              <span class="rbi">$</span><span class="rbt">Currency</span>
            </button>
            <button class="rb-sm" title="Format as Percent" onclick="toolbarPercent()">
              <span class="rbi">%</span><span class="rbt">Percent</span>
            </button>
            <button class="rb-sm" title="Comma Style" onclick="toolbarComma()">
              <span class="rbi">,</span><span class="rbt">Comma</span>
            </button>
          </div>
          <div class="rb-divider"></div>
          <div class="rb-col">
            <button class="rb-sm" title="Scientific Notation" onclick="toolbarScientific()">
              <span class="rbi" style="font-size:12px;">10ˣ</span><span class="rbt">Scientific</span>
            </button>
            <button class="rb-sm" title="Clear Number Format (Automatic)" onclick="toolbarClearNumberFormat()">
              <span class="rbi" style="font-size:12px;">123</span><span class="rbt">Automatic</span>
            </button>
          </div>
          <div class="rb-divider"></div>
          <div class="rb-col">
            <button class="rb-sm" title="Increase Decimal" onclick="toolbarDecimal(1)">
              <span class="rbi" style="font-size:12px;">.0→</span><span class="rbt">↑ Dec</span>
            </button>
            <button class="rb-sm" title="Decrease Decimal" onclick="toolbarDecimal(-1)">
              <span class="rbi" style="font-size:12px;">←.0</span><span class="rbt">↓ Dec</span>
            </button>
          </div>
        </div>
        <div class="rb-label">Number</div>
      </div>

      <!-- Styles group -->
      <div class="rb-group">
        <div class="rb-btns">
          <button class="rb-btn" title="Conditional Formatting" onclick="toolbarCondFormat()">
            <span class="rbi">🎨</span>
            <span class="rbt">Conditional<br>Formatting</span>
          </button>
          <button class="rb-btn" title="Format as Table" onclick="showFeatureInfo('📋 Format as Table', 'In a real spreadsheet: <b>Home &gt; Format as Table</b> turns a plain range into a structured, self-formatting table — banded rows, a styled header, and a filter arrow on every column, all in one click from a gallery of colour presets.<br><br>This sandbox teaches the underlying skills — <b>Fill Color</b>/<b>Bold</b> for banding and headers, and <b>Filter</b> (Data tab) for the dropdown arrows — rather than the one-click gallery.')">
            <span class="rbi">📋</span>
            <span class="rbt">Format as<br>Table</span>
          </button>
          <button class="rb-btn" title="Cell Styles" onclick="showFeatureInfo('🏷 Cell Styles', 'In a real spreadsheet: <b>Home &gt; Cell Styles</b> opens a gallery of ready-made looks (Heading, Total, Good/Bad/Neutral, accent colours) that apply a matched font, fill, and border combo in one click.<br><br>This sandbox doesn\\'t include the style gallery, but every ingredient is here individually: <b>Bold</b>, <b>Font Color</b>, and <b>Fill Color</b> in the Font group build the same looks by hand.')">
            <span class="rbi">🏷</span>
            <span class="rbt">Cell<br>Styles</span>
          </button>
        </div>
        <div class="rb-label">Styles</div>
      </div>

      <!-- Editing group -->
      <div class="rb-group">
        <div class="rb-btns">
          <div class="rb-col">
            <button class="rb-sm" title="Undo (Ctrl+Z)" onclick="doUndo()">
              <span class="rbi">↺</span><span class="rbt">Undo</span>
            </button>
            <button class="rb-sm" title="Redo (Ctrl+Y)" onclick="doRedo()">
              <span class="rbi">↻</span><span class="rbt">Redo</span>
            </button>
          </div>
          <div class="rb-divider"></div>
          <div class="rb-col">
            <button class="rb-sm" title="Fill Down" onclick="toolbarFillDown()">
              <span class="rbi" style="font-size:12px;">⬇⃝</span><span class="rbt">Fill Down</span>
            </button>
            <button class="rb-sm" title="Fill Right" onclick="toolbarFillRight()">
              <span class="rbi" style="font-size:12px;">⬆⃝</span><span class="rbt">Fill Right</span>
            </button>
            <button class="rb-sm" title="Find &amp; Replace" onclick="toolbarFindReplace()">
              <span class="rbi">🔍</span><span class="rbt">Find &amp; Replace</span>
            </button>
          </div>
        </div>
        <div class="rb-label">Editing</div>
      </div>

    </div><!-- /tab-home -->

    <!-- ===== TAB: INSERT ===== -->
    <div class="ribbon-panel" id="tab-insert" role="tabpanel">

      <!-- Tables group -->
      <div class="rb-group">
        <div class="rb-btns">
          <button class="rb-btn" title="Insert Pivot Table" onclick="toolbarPivot()">
            <span class="rbi">▦</span>
            <span class="rbt">Pivot<br>Table</span>
          </button>
          <button class="rb-btn" title="Toggle Filter / Table" onclick="toolbarFilterToggle()" id="tb-filter">
            <span class="rbi">▽</span>
            <span class="rbt">Filter<br>Table</span>
          </button>
        </div>
        <div class="rb-label">Tables</div>
      </div>

      <!-- Charts group -->
      <div class="rb-group">
        <div class="rb-btns">
          <button class="rb-btn" title="Insert Chart" onclick="toolbarChart()">
            <span class="rbi">📊</span>
            <span class="rbt">Chart</span>
          </button>
          <button class="rb-btn" title="Insert Bar Chart" onclick="toolbarChartQuick('bar')">
            <span class="rbi" style="font-size:20px;">📊</span>
            <span class="rbt">Bar</span>
          </button>
          <button class="rb-btn" title="Insert Pie Chart" onclick="toolbarChartQuick('pie')">
            <span class="rbi" style="font-size:20px;">🥧</span>
            <span class="rbt">Pie</span>
          </button>
          <button class="rb-btn" title="Insert Line Chart" onclick="toolbarChartQuick('line')">
            <span class="rbi" style="font-size:20px;">📈</span>
            <span class="rbt">Line</span>
          </button>
        </div>
        <div class="rb-label">Charts</div>
      </div>

      <!-- Cells group -->
      <div class="rb-group">
        <div class="rb-btns">
          <div class="rb-col">
            <button class="rb-sm" title="Insert Row" onclick="toolbarInsertRow()">
              <span class="rbi" style="font-size:13px;">⬇🟩</span><span class="rbt">Insert Row</span>
            </button>
            <button class="rb-sm" title="Delete Row" onclick="toolbarDeleteRow()">
              <span class="rbi" style="font-size:13px;">❌🟩</span><span class="rbt">Delete Row</span>
            </button>
          </div>
          <div class="rb-divider"></div>
          <div class="rb-col">
            <button class="rb-sm" title="Insert Column" onclick="toolbarInsertCol()">
              <span class="rbi" style="font-size:13px;">➡🟦</span><span class="rbt">Insert Column</span>
            </button>
            <button class="rb-sm" title="Delete Column" onclick="toolbarDeleteCol()">
              <span class="rbi" style="font-size:13px;">❌🟦</span><span class="rbt">Delete Column</span>
            </button>
          </div>
        </div>
        <div class="rb-label">Cells</div>
      </div>

      <!-- Comments group -->
      <div class="rb-group">
        <div class="rb-btns">
          <button class="rb-btn" title="Add Comment to active cell" onclick="toolbarComment()">
            <span class="rbi">💬</span>
            <span class="rbt">Comment</span>
          </button>
        </div>
        <div class="rb-label">Comments</div>
      </div>

      <!-- Controls group -->
      <div class="rb-group">
        <div class="rb-btns">
          <button class="rb-btn" title="Insert Checkbox" onclick="toolbarInsertCheckbox()">
            <span class="rbi">☑</span>
            <span class="rbt">Checkbox</span>
          </button>
        </div>
        <div class="rb-label">Controls</div>
      </div>

    </div><!-- /tab-insert -->

    <!-- ===== TAB: DATA ===== -->
    <div class="ribbon-panel" id="tab-data" role="tabpanel">

      <!-- Sort & Filter group -->
      <div class="rb-group">
        <div class="rb-btns">
          <button class="rb-btn" title="Sort A to Z" onclick="toolbarSort('asc')">
            <span class="rbi" style="font-size:20px;">A↓Z</span>
            <span class="rbt">Sort<br>A→Z</span>
          </button>
          <button class="rb-btn" title="Sort Z to A" onclick="toolbarSort('desc')">
            <span class="rbi" style="font-size:20px;">Z↓A</span>
            <span class="rbt">Sort<br>Z→A</span>
          </button>
          <div class="rb-divider"></div>
          <button class="rb-btn" title="Toggle Filter" id="rb-filter" onclick="toolbarFilterToggle()">
            <span class="rbi">▽</span>
            <span class="rbt">Filter</span>
          </button>
          <button class="rb-btn" title="Clear Filter" onclick="clearFilter()">
            <span class="rbi" style="font-size:20px;">✕</span>
            <span class="rbt">Clear</span>
          </button>
        </div>
        <div class="rb-label">Sort &amp; Filter</div>
      </div>

      <!-- Tools group -->
      <div class="rb-group">
        <div class="rb-btns">
          <button class="rb-btn" title="Find &amp; Replace" onclick="toolbarFindReplace()">
            <span class="rbi">🔍</span>
            <span class="rbt">Find &amp;<br>Replace</span>
          </button>
          <button class="rb-btn" title="Remove Duplicates" onclick="toolbarRemoveDuplicates()">
            <span class="rbi">♻</span>
            <span class="rbt">Remove<br>Dupes</span>
          </button>
          <button class="rb-btn" title="Protect Range" onclick="toolbarProtect()">
            <span class="rbi">🔒</span>
            <span class="rbt">Protect<br>Range</span>
          </button>
        </div>
        <div class="rb-label">Data Tools</div>
      </div>

    </div><!-- /tab-data -->

    <!-- ===== TAB: FORMAT ===== -->
    <div class="ribbon-panel" id="tab-format" role="tabpanel">

      <!-- Number Format group -->
      <div class="rb-group">
        <div class="rb-btns">
          <div class="rb-col">
            <button class="rb-sm" onclick="toolbarCurrency()"><span class="rbi">$</span><span class="rbt">Currency ($)</span></button>
            <button class="rb-sm" onclick="toolbarPercent()"><span class="rbi">%</span><span class="rbt">Percentage (%)</span></button>
            <button class="rb-sm" onclick="toolbarComma()"><span class="rbi">,</span><span class="rbt">Comma (,)</span></button>
          </div>
          <div class="rb-divider"></div>
          <div class="rb-col">
            <button class="rb-sm" onclick="toolbarScientific()"><span class="rbi" style="font-size:11px;">10ˣ</span><span class="rbt">Scientific</span></button>
            <button class="rb-sm" onclick="toolbarClearNumberFormat()"><span class="rbi" style="font-size:11px;">123</span><span class="rbt">Automatic</span></button>
          </div>
          <div class="rb-divider"></div>
          <div class="rb-col">
            <button class="rb-sm" onclick="toolbarDecimal(1)"><span class="rbi" style="font-size:11px;">.0→</span><span class="rbt">More Decimals</span></button>
            <button class="rb-sm" onclick="toolbarDecimal(-1)"><span class="rbi" style="font-size:11px;">←.0</span><span class="rbt">Less Decimals</span></button>
          </div>
        </div>
        <div class="rb-label">Number</div>
      </div>

      <!-- Borders group -->
      <div class="rb-group">
        <div class="rb-btns">
          <div class="rb-col">
            <button class="rb-sm" onclick="toolbarBorder('all')"><span class="rbi" style="font-size:11px;">⊞</span><span class="rbt">All Borders</span></button>
            <button class="rb-sm" onclick="toolbarBorder('outer')"><span class="rbi" style="font-size:11px;">▢</span><span class="rbt">Outer Borders</span></button>
            <button class="rb-sm" onclick="toolbarBorder('none')"><span class="rbi" style="font-size:11px;">☒</span><span class="rbt">No Borders</span></button>
          </div>
          <div class="rb-divider"></div>
          <div class="rb-col">
            <button class="rb-sm" onclick="toolbarBorder('top')"><span class="rbi" style="font-size:11px;">▔</span><span class="rbt">Top Border</span></button>
            <button class="rb-sm" onclick="toolbarBorder('bottom')"><span class="rbi" style="font-size:11px;">▁</span><span class="rbt">Bottom Border</span></button>
          </div>
          <div class="rb-col">
            <button class="rb-sm" onclick="toolbarBorder('left')"><span class="rbi" style="font-size:11px;">▌</span><span class="rbt">Left Border</span></button>
            <button class="rb-sm" onclick="toolbarBorder('right')"><span class="rbi" style="font-size:11px;">▐</span><span class="rbt">Right Border</span></button>
          </div>
        </div>
        <div class="rb-label">Borders</div>
      </div>

      <!-- Cell Format group -->
      <div class="rb-group">
        <div class="rb-btns">
          <div class="rb-col">
            <button class="rb-sm" onclick="toolbarFormat('bold')" id="fmt-bold" style="font-weight:800;"><span class="rbi">B</span><span class="rbt">Bold</span></button>
            <button class="rb-sm" onclick="toolbarFormat('italic')" id="fmt-italic" style="font-style:italic;"><span class="rbi">I</span><span class="rbt">Italic</span></button>
            <button class="rb-sm" onclick="toolbarFormat('strike')" style="text-decoration:line-through;"><span class="rbi">S</span><span class="rbt">Strikethrough</span></button>
          </div>
          <div class="rb-divider"></div>
          <div class="rb-col">
            <button class="rb-sm" onclick="toolbarAlign('left')"><span class="rbi">≡←</span><span class="rbt">Left</span></button>
            <button class="rb-sm" onclick="toolbarAlign('center')"><span class="rbi">≡</span><span class="rbt">Center</span></button>
            <button class="rb-sm" onclick="toolbarAlign('right')"><span class="rbi">≡→</span><span class="rbt">Right</span></button>
          </div>
        </div>
        <div class="rb-label">Format Cells</div>
      </div>

      <!-- Color group -->
      <div class="rb-group">
        <div class="rb-btns">
          <button class="rb-color-btn" title="Font Color" onclick="document.getElementById('fmtFontColor').click()" style="height:60px;">
            <span style="font-size:22px; font-weight:800; line-height:1; font-family:Georgia,serif;">A</span>
            <span id="fmtFontColorBar" class="rb-color-swatch" style="background:#000; margin-top:2px;"></span>
            <span class="rbt" style="margin-top:2px;">Font Color</span>
          </button>
          <input type="color" id="fmtFontColor" value="#000000" onchange="toolbarFontColor(this.value); document.getElementById('fmtFontColorBar').style.background=this.value; document.getElementById('rbFontColorBar').style.background=this.value;">
          <button class="rb-color-btn" title="Fill Color" onclick="document.getElementById('fmtFillColor').click()" style="height:60px;">
            <span style="font-size:22px; line-height:1;">🟨</span>
            <span id="fmtFillColorBar" class="rb-color-swatch" style="background:#ffff00; margin-top:2px;"></span>
            <span class="rbt" style="margin-top:2px;">Fill Color</span>
          </button>
          <input type="color" id="fmtFillColor" value="#ffff00" onchange="toolbarFillColor(this.value); document.getElementById('fmtFillColorBar').style.background=this.value; document.getElementById('rbFillColorBar').style.background=this.value;">
        </div>
        <div class="rb-label">Color</div>
      </div>

    </div><!-- /tab-format -->

    <div class="rb-scroll-cue" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></div>
    </div><!-- /ribbon-panel-wrap -->

  </div><!-- /ribbon -->
  `;
}
/* Shows the edge fade+chevron only while the active ribbon panel actually
   has more content off to the right, and hides it once scrolled to the end. */
function updateRibbonScrollCue(){
  const wrap = document.getElementById('ribbonPanelWrap');
  if(!wrap) return;
  const panel = wrap.querySelector('.ribbon-panel.active');
  if(!panel){ wrap.classList.remove('has-overflow'); return; }
  const atEnd = panel.scrollWidth - panel.clientWidth - panel.scrollLeft < 4;
  wrap.classList.toggle('has-overflow', panel.scrollWidth > panel.clientWidth + 2 && !atEnd);
  panel.onscroll = ()=> updateRibbonScrollCue();
}
window.addEventListener('resize', ()=>{ if(document.getElementById('ribbonPanelWrap')) updateRibbonScrollCue(); });

/* ============================================================
   Google Sheets-Style Toolbar (menu bar + single icon row)
   Wired to the SAME underlying functions as the Excel ribbon —
   only the presentation differs, and the couple of ids other
   code reads back (e.g. #tb-filter for the active-filter state)
   are kept identical across both skins so switching never breaks
   sync logic.
   ============================================================ */
function gsMenuToggle(btn){
  const item = btn.closest('.gs-menu-item');
  const dd = item ? item.querySelector('.gs-menu-dd') : null;
  if(!dd) return;
  const wasOpen = dd.classList.contains('open');
  document.querySelectorAll('#gsm-root .gs-menu-dd.open').forEach(d=>{ d.classList.remove('open'); d.closest('.gs-menu-item').classList.remove('open'); });
  if(!wasOpen){ dd.classList.add('open'); item.classList.add('open'); }
}
if(!window.__gsMenuOutsideClickWired){
  window.__gsMenuOutsideClickWired = true;
  document.addEventListener('click', (e)=>{
    if(e.target.closest && e.target.closest('.gs-menu-item')) return;
    document.querySelectorAll('#gsm-root .gs-menu-dd.open').forEach(d=>{ d.classList.remove('open'); d.closest('.gs-menu-item').classList.remove('open'); });
  });
}
function buildSheetsToolbarHTML(){
  return `
  <div class="gs-toolbar-wrap">

    <!-- Menu bar -->
    <div class="gs-menubar">
      <div class="gs-menu-item">
        <button class="gs-menu-btn" onclick="gsMenuToggle(this)">File</button>
        <div class="gs-menu-dd">
          <button onclick="showFeatureInfo('📄 New spreadsheet', 'In a real spreadsheet: <b>File &gt; New &gt; Spreadsheet</b> (or just visiting <code>sheets.new</code>) creates a blank spreadsheet in your Drive.<br><br>This app is a fixed set of guided lessons rather than a full Drive, so there\\'s no blank sheet to create here — head to <b>Sandbox Mode</b> from the home screen instead for a free-play blank grid to practice in.')">New</button>
          <button onclick="showFeatureInfo('📋 Make a copy', 'In a real spreadsheet: <b>File &gt; Make a copy</b> duplicates the whole file — every sheet/tab included — into your own Drive so you can edit it freely without touching the original.<br><br>This lesson content is fixed, but your progress and any sandbox work already autosave in your browser automatically, so there\\'s nothing extra to copy.')">Make a copy</button>
          <div class="gs-menu-sep"></div>
          <button onclick="window.print()">🖨 Print</button>
        </div>
      </div>
      <div class="gs-menu-item">
        <button class="gs-menu-btn" onclick="gsMenuToggle(this)">Edit</button>
        <div class="gs-menu-dd">
          <button onclick="doUndo()">↺ Undo</button>
          <button onclick="doRedo()">↻ Redo</button>
          <div class="gs-menu-sep"></div>
          <button onclick="doCtrlX()">✂ Cut</button>
          <button onclick="doCtrlC()">⧈ Copy</button>
          <button onclick="doCtrlV()">📋 Paste</button>
          <div class="gs-menu-sep"></div>
          <button onclick="toolbarFindReplace()">🔍 Find &amp; replace</button>
        </div>
      </div>
      <div class="gs-menu-item">
        <button class="gs-menu-btn" onclick="gsMenuToggle(this)">View</button>
        <div class="gs-menu-dd">
          <button onclick="document.getElementById('toggle-dark').click()">🌙 Toggle dark theme</button>
          <button onclick="toolbarFreeze()">🧊 Freeze</button>
          <button onclick="toolbarToggleShowFormulas()">Σ Show formulas</button>
        </div>
      </div>
      <div class="gs-menu-item">
        <button class="gs-menu-btn" onclick="gsMenuToggle(this)">Insert</button>
        <div class="gs-menu-dd" style="min-width:230px;">
          <button onclick="showFeatureInfo('✥ Cells', 'In a real spreadsheet: <b>Insert &gt; Cells</b> opens a choice — <b>Insert cells and shift right</b> or <b>Insert cells and shift down</b> — which nudges just the selected cells over/down instead of a whole row or column.<br><br>This sandbox supports the more common whole-row/whole-column insert (see <b>Rows</b> and <b>Columns</b> just below) rather than this finer-grained shift.')">✥ Cells</button>
          <button onclick="toolbarInsertRow()">➕ Rows</button>
          <button onclick="toolbarInsertCol()">➕ Columns</button>
          <div class="gs-menu-sep"></div>
          <button onclick="toolbarChart()">📊 Chart</button>
          <button onclick="showFeatureInfo('🖼\ufe0f Image', 'In a real spreadsheet: <b>Insert &gt; Image</b> lets you drop a picture <b>in a cell</b> (it scales to fit and moves/sorts with that cell) or <b>over cells</b> (it floats freely on top of the grid) — handy for logos, product photos, or a signature.<br><br>This lesson sandbox is text/formula-focused, so image embedding isn\\'t wired up here.')">🖼\ufe0f Image</button>
          <button onclick="showFeatureInfo('▦ Table', 'In a real spreadsheet: <b>Insert &gt; Table</b> turns a plain range into a structured, self-formatting “smart table” — automatic banded rows, a built-in filter on every header, and formulas that can reference columns by name instead of A1-style ranges.<br><br>This sandbox teaches the classic range-and-formula workflow that underlies it, so smart tables specifically aren\\'t built here yet.')">▦ Table</button>
          <button onclick="toolbarPivot()"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px; margin-right:2px;"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg> Pivot table</button>
          <div class="gs-menu-sep"></div>
          <button onclick="toolbarValidation()">📋 Dropdown</button>
          <button onclick="toolbarInsertCheckbox()">☑ Checkbox</button>
          <button onclick="toolbarFunctionsList()">🛈ƒ Function</button>
          <div class="gs-menu-sep"></div>
          <button onclick="showFeatureInfo('🔗 Link', 'In a real spreadsheet: select a cell or some text, then <b>Insert &gt; Link</b> (or <code>Ctrl+K</code>). Paste any URL, or search for one of your own Docs/Sheets/Slides, and the text becomes clickable.<br><br>This lesson sandbox doesn\\'t support live hyperlinks since there\\'s nowhere real for them to open — but the menu path and shortcut above are exactly what you\\'d use in your own spreadsheet.')">🔗 Link</button>
          <button onclick="toolbarComment()">💬 Comment</button>
          <button onclick="showFeatureInfo('📝 Note', '<b>Insert &gt; Note</b> pins a small yellow sticky-note to a cell — visible only as a little corner triangle until you hover. Unlike a Comment, a note is a private annotation with no reply thread or @mention notifications; it\\'s just a reminder for whoever opens the sheet.<br><br>This sandbox implements Comments (see just above) rather than this simpler cousin.')">📝 Note</button>
          <button onclick="showFeatureInfo('😊 Emoji', '<b>Insert &gt; Emoji</b> opens a picker so you can drop an emoji straight into a cell\\'s text — useful for status flags like ✅ Done or ⚠\ufe0f At risk without a full conditional-formatting rule.<br><br>Not wired up in this sandbox, but you can always type an emoji directly from your OS emoji picker (<code>Win+.</code> or <code>Ctrl+Cmd+Space</code>) into any cell here — that part works today.')">😊 Emoji</button>
          <div class="gs-menu-sep"></div>
          <button onclick="showFeatureInfo('✏\ufe0f Drawing', '<b>Insert &gt; Drawing</b> opens a small canvas where you can sketch shapes, arrows, and text boxes, then drop the result onto the sheet as an image — handy for quick diagrams or callouts.<br><br>This sandbox doesn\\'t include a drawing canvas.')">✏\ufe0f Drawing</button>
          <div class="gs-menu-sep"></div>
          <button onclick="addSheetTab()">📄 New sheet</button>
          <button onclick="showFeatureInfo('📂 Sheet from file', '<b>Insert &gt; Sheet from file</b> imports another spreadsheet file (or one sheet from it) as a new tab in the current file.<br><br>This sandbox\\'s worksheets are all lesson-defined, so there\\'s no file picker here — but <b>New sheet</b> just above gives you a blank tab to build in.')">📂 Sheet from file</button>
          <div class="gs-menu-sep"></div>
          <button onclick="showFeatureInfo('Ω Special characters', '<b>Insert &gt; Special characters</b> opens a symbol browser (arrows, bullets, accented letters, currency symbols, etc.) that you can search by name or draw by hand, then insert into a cell.<br><br>Not wired up here — your OS\\'s own character map/emoji picker will insert the same characters into any cell in this sandbox.')">Ω Special characters</button>
        </div>
      </div>
      <div class="gs-menu-item">

        <button class="gs-menu-btn" onclick="gsMenuToggle(this)">Format</button>
        <div class="gs-menu-dd">
          <button onclick="toolbarFormat('bold')"><b>B</b> Bold</button>
          <button onclick="toolbarFormat('italic')"><i>I</i> Italic</button>
          <button onclick="toolbarFormat('underline')"><u>U</u> Underline</button>
          <div class="gs-menu-sep"></div>
          <button onclick="toolbarMerge()">⛶ Merge cells</button>
          <button onclick="toolbarWrap()">↵ Wrap text</button>
          <button onclick="toolbarCondFormat()">🎨 Conditional formatting</button>
        </div>
      </div>
      <div class="gs-menu-item">
        <button class="gs-menu-btn" onclick="gsMenuToggle(this)">Data</button>
        <div class="gs-menu-dd">
          <button onclick="toolbarSort('asc')">A→Z Sort sheet</button>
          <button onclick="toolbarSort('desc')">Z→A Sort sheet</button>
          <div class="gs-menu-sep"></div>
          <button onclick="toolbarFilterToggle()">▽ Create a filter</button>
          <button onclick="clearFilter()">✕ Remove filter</button>
          <div class="gs-menu-sep"></div>
          <button onclick="toolbarProtect()">🔒 Protect range</button>
        </div>
      </div>
      <div class="gs-menu-item">
        <button class="gs-menu-btn" onclick="gsMenuToggle(this)">Tools</button>
        <div class="gs-menu-dd">
          <button onclick="toolbarFindReplace()">🔍 Find &amp; replace</button>
          <button onclick="showFeatureInfo('🔔 Notification rules', 'In a real spreadsheet: <b>Tools &gt; Notification rules</b> lets you get emailed whenever someone edits the sheet or submits a linked form — either the instant it happens, or as a once-a-day digest.<br><br>This practice sandbox is single-player with nothing to collaborate on, so there\\'s nothing to notify you about here. Try it in one of your own real Google Sheets: <b>Tools &gt; Notification rules</b>.')">Notification rules</button>
        </div>
      </div>
      <div class="gs-menu-item">
        <button class="gs-menu-btn" onclick="gsMenuToggle(this)">Help</button>
        <div class="gs-menu-dd">
          <button onclick="showView('view-home')">🏠 Back to home</button>
          <button onclick="showFeatureInfo('ℹ\ufe0f About this course', 'This is a guided, hands-on course that teaches real spreadsheet skills through <b>'+WORLDS.length+' worlds</b> of lessons and challenges, plus a timed <b>certification exam</b>.<br><br>Everything you practice here — formulas, formatting, charts, pivot tables — works the same way in an actual Google Sheet or Excel workbook. Ready to test yourself? Try <b>Exam mode</b> from the home screen once you\\'ve cleared a few worlds.')">About</button>
        </div>
      </div>
      <div style="flex:1;"></div>
      <button class="gs-menu-btn" title="Switch Sheets / Excel view" onclick="chooseUISkin()">🔀 UI</button>
    </div>

    <!-- Icon toolbar row -->
    <div class="gs-toolbar-scroll-wrap" id="gsToolbarScrollWrap">
    <div class="gs-toolbar" id="gsToolbarRow" role="toolbar" aria-label="Sheets toolbar">
      <button class="gs-tbtn" title="Search the sheet (Ctrl+F)" onclick="toolbarFindReplace()">🔍</button>
      <button class="gs-tbtn" title="Undo (Ctrl+Z)" onclick="doUndo()">↺</button>
      <button class="gs-tbtn" title="Redo (Ctrl+Y)" onclick="doRedo()">↻</button>
      <button class="gs-tbtn" id="gs-format-painter" title="Paint format" onclick="toolbarFormatPainter()">🖌</button>
      <select class="gs-tb-select gs-tb-zoom" title="Zoom" onchange="toolbarZoom(this.value)">
        <option value="50">50%</option>
        <option value="75">75%</option>
        <option value="90">90%</option>
        <option value="100" selected>100%</option>
        <option value="125">125%</option>
        <option value="150">150%</option>
        <option value="200">200%</option>
      </select>
      <div class="gs-tb-div"></div>
      <button class="gs-tbtn" title="Format as currency" onclick="toolbarCurrency()">₹</button>
      <button class="gs-tbtn" title="Format as percent" onclick="toolbarPercent()">%</button>
      <button class="gs-tbtn" title="Comma style" onclick="toolbarComma()">,</button>
      <button class="gs-tbtn" title="Scientific notation" style="font-size:11px;" onclick="toolbarScientific()">10ˣ</button>
      <button class="gs-tbtn" title="Automatic (clear number format)" style="font-size:11px;" onclick="toolbarClearNumberFormat()">123</button>
      <button class="gs-tbtn" title="Decrease decimal places" style="font-size:11px;" onclick="toolbarDecimal(-1)">←.0</button>
      <button class="gs-tbtn" title="Increase decimal places" style="font-size:11px;" onclick="toolbarDecimal(1)">.0→</button>
      <div class="gs-tb-div"></div>
      <select class="gs-tb-select" title="Font family" onchange="toolbarFontFamily(this.value)">
        <option value="Arial">Arial</option>
        <option value="Roboto" selected>Roboto</option>
        <option value="Calibri">Calibri</option>
        <option value="Consolas">Consolas</option>
        <option value="Georgia">Georgia</option>
        <option value="Verdana">Verdana</option>
        <option value="Times New Roman">Times New Roman</option>
      </select>
      <select class="gs-tb-select" title="Font size" style="max-width:52px;" onchange="toolbarFontSize(this.value)">
        <option>8</option><option>9</option><option>10</option><option>11</option>
        <option selected>12</option><option>14</option><option>16</option>
        <option>18</option><option>20</option><option>24</option><option>28</option><option>36</option>
      </select>
      <div class="gs-tb-div"></div>
      <button class="gs-tbtn" title="Bold (Ctrl+B)" style="font-weight:800;" onclick="toolbarFormat('bold')">B</button>
      <button class="gs-tbtn" title="Italic (Ctrl+I)" style="font-style:italic;" onclick="toolbarFormat('italic')">I</button>
      <button class="gs-tbtn" title="Strikethrough" style="text-decoration:line-through;" onclick="toolbarFormat('strike')">S</button>
      <div class="gs-tb-color-wrap" title="Text color">
        <button class="gs-tbtn" style="font-weight:800; font-family:Georgia,serif;" onclick="document.getElementById('gsFontColor').click()">A</button>
        <span id="gsFontColorBar" class="gs-tb-color-bar" style="background:#000;"></span>
        <input type="color" id="gsFontColor" value="#000000" onchange="toolbarFontColor(this.value); document.getElementById('gsFontColorBar').style.background=this.value;">
      </div>
      <div class="gs-tb-color-wrap" title="Fill color">
        <button class="gs-tbtn" onclick="document.getElementById('gsFillColor').click()">🖊</button>
        <span id="gsFillColorBar" class="gs-tb-color-bar" style="background:#ffff00;"></span>
        <input type="color" id="gsFillColor" value="#ffff00" onchange="toolbarFillColor(this.value); document.getElementById('gsFillColorBar').style.background=this.value;">
      </div>
      <div class="gs-tb-div"></div>
      <div class="gs-tb-border-wrap" id="gsBorderWrap">
        <button class="gs-tbtn" title="Borders" onclick="toggleBorderMenu(event)">${borderIconSVG('all')}</button>
        <div class="gs-border-menu" id="gsBorderMenu" onclick="event.stopPropagation()">
          <div class="gs-border-grid">
            <button title="All borders" onclick="applyBorderFromMenu('all')">${borderIconSVG('all')}</button>
            <button title="Inner borders" onclick="applyBorderFromMenu('inner')">${borderIconSVG('inner')}</button>
            <button title="Horizontal borders" onclick="applyBorderFromMenu('horizontal')">${borderIconSVG('horizontal')}</button>
            <button title="Vertical borders" onclick="applyBorderFromMenu('vertical')">${borderIconSVG('vertical')}</button>
            <button title="Outer borders" onclick="applyBorderFromMenu('outer')">${borderIconSVG('outer')}</button>
            <button title="Left border" onclick="applyBorderFromMenu('left')">${borderIconSVG('left')}</button>
            <button title="Top border" onclick="applyBorderFromMenu('top')">${borderIconSVG('top')}</button>
            <button title="Right border" onclick="applyBorderFromMenu('right')">${borderIconSVG('right')}</button>
            <button title="Bottom border" onclick="applyBorderFromMenu('bottom')">${borderIconSVG('bottom')}</button>
            <button title="No borders / clear" onclick="applyBorderFromMenu('none')">${borderIconSVG('none')}</button>
          </div>
          <div class="gs-border-side">
            <div class="gs-border-style-wrap">
              <button class="gs-border-style-btn" title="Border style" onclick="toggleBorderStyleMenu(event)">
                <svg viewBox="0 0 40 10" width="34" height="10"><line id="gsBorderStylePreview" x1="1" y1="5" x2="39" y2="5" stroke="currentColor" stroke-width="2"/></svg>
                <span class="gs-dd-caret">▾</span>
              </button>
              <div class="gs-border-style-dd" id="gsBorderStyleMenu">
                <button title="Thin" onclick="setBorderStyle(1,'solid')"><svg viewBox="0 0 60 8" width="50" height="8"><line x1="2" y1="4" x2="58" y2="4" stroke="currentColor" stroke-width="1"/></svg></button>
                <button title="Medium" onclick="setBorderStyle(2,'solid')"><svg viewBox="0 0 60 8" width="50" height="8"><line x1="2" y1="4" x2="58" y2="4" stroke="currentColor" stroke-width="2"/></svg></button>
                <button title="Thick" onclick="setBorderStyle(3,'solid')"><svg viewBox="0 0 60 8" width="50" height="8"><line x1="2" y1="4" x2="58" y2="4" stroke="currentColor" stroke-width="3"/></svg></button>
                <button title="Dashed" onclick="setBorderStyle(2,'dashed')"><svg viewBox="0 0 60 8" width="50" height="8"><line x1="2" y1="4" x2="58" y2="4" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4"/></svg></button>
                <button title="Dotted" onclick="setBorderStyle(2,'dotted')"><svg viewBox="0 0 60 8" width="50" height="8"><line x1="2" y1="4" x2="58" y2="4" stroke="currentColor" stroke-width="2" stroke-dasharray="1 4" stroke-linecap="round"/></svg></button>
              </div>
            </div>
            <div class="gs-tb-color-wrap" title="Border color">
              <button class="gs-tbtn" onclick="event.stopPropagation(); document.getElementById('gsBorderColor').click()">
                <svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 2 L14 9 A5 5 0 1 1 4 9 Z"/></svg>
              </button>
              <span id="gsBorderColorBar" class="gs-tb-color-bar" style="background:#000;"></span>
              <input type="color" id="gsBorderColor" value="#000000" onchange="setBorderColor(this.value)">
            </div>
          </div>
        </div>
      </div>
      <button class="gs-tbtn" title="Merge cells" onclick="toolbarMerge()">⛶</button>
      <div class="gs-tb-div"></div>
      <button class="gs-tbtn" title="Align left" onclick="toolbarAlign('left')">≡←</button>
      <button class="gs-tbtn" title="Align center" onclick="toolbarAlign('center')">≡</button>
      <button class="gs-tbtn" title="Align right" onclick="toolbarAlign('right')">≡→</button>
      <button class="gs-tbtn" title="Align top" onclick="showVAlignInfo('Top')">↑≡</button>
      <button class="gs-tbtn" title="Align middle" onclick="showVAlignInfo('Middle')">↕≡</button>
      <button class="gs-tbtn" title="Align bottom" onclick="showVAlignInfo('Bottom')">↓≡</button>
      <button class="gs-tbtn" title="Wrap text" onclick="toolbarWrap()">↵</button>
      <div class="gs-tb-div"></div>
      <button class="gs-tbtn" title="Insert link" onclick="showFeatureInfo('🔗 Insert link', 'In a real spreadsheet: select a cell or some text, then <b>Insert &gt; Link</b> (or the shortcut <code>Ctrl+K</code>). Paste any URL, or search for one of your own Docs/Sheets/Slides, and the text becomes clickable.<br><br>This lesson sandbox doesn\\'t support live hyperlinks since there\\'s nowhere real for them to open — but the menu path and shortcut above are exactly what you\\'d use in your own spreadsheet.')">🔗</button>
      <button class="gs-tbtn" title="Insert comment" onclick="toolbarComment()">💬</button>
      <button class="gs-tbtn" title="Insert chart" onclick="toolbarChart()">📊</button>
      <button class="gs-tbtn" title="Insert checkbox" onclick="toolbarInsertCheckbox()">☑</button>
      <button class="gs-tbtn" title="Insert pivot table" onclick="toolbarPivot()"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg></button>
      <div class="gs-tb-div"></div>
      <button class="gs-tbtn" title="Functions" onclick="toolbarFunctionsList()">Σ</button>
      <button class="gs-tbtn" id="tb-filter" title="Create a filter" onclick="toolbarFilterToggle()">▽</button>
    </div>
    <div class="gs-scroll-cue" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></div>
    </div>
  </div>
  `;
}
/* Mirrors updateRibbonScrollCue() below, for the Sheets-skin icon row —
   shows the right-edge fade+chevron only while there's more of the
   toolbar scrolled off to the right, and hides it once you reach the end. */
function updateSheetsToolbarScrollCue(){
  const wrap = document.getElementById('gsToolbarScrollWrap');
  const row = document.getElementById('gsToolbarRow');
  if(!wrap || !row) return;
  const atEnd = row.scrollWidth - row.clientWidth - row.scrollLeft < 4;
  wrap.classList.toggle('has-overflow', row.scrollWidth > row.clientWidth + 2 && !atEnd);
  row.onscroll = ()=> updateSheetsToolbarScrollCue();
}
window.addEventListener('resize', ()=>{ if(document.getElementById('gsToolbarScrollWrap')) updateSheetsToolbarScrollCue(); });

function doCtrlC(){
  const range = getSelectionRange();
  if(range){ INTERNAL_CLIPBOARD = {type:'copy', range, sheet:CTX.wb.active}; toast('Copied'); }
}
function doCtrlX(){
  const range = getSelectionRange();
  if(range){ INTERNAL_CLIPBOARD = {type:'cut', range, sheet:CTX.wb.active}; toast('Cut'); }
}
function doCtrlV(){
  if(INTERNAL_CLIPBOARD && CTX.activeCell) doPaste(false);
}
function toolbarComma(){
  pushUndo();
  forEachSelected(cell=>{ cell.fmt.numFmt = cell.fmt.numFmt==='comma' ? null : 'comma'; });
  renderGridTable(CTX.wb.active);
}

function toolbarInsertRow(){
  const range = getSelectionRange(); if(!range) return;
  const sheet = CTX.wb.activeSheet(); pushUndo();
  for(let r=sheet.rows-1; r>=range.r0; r--){
    for(let c=0; c<sheet.cols; c++){
      const oldRef = makeRef(c,r); const newRef = makeRef(c,r+1);
      if(sheet.cells[oldRef]){ sheet.cells[newRef] = sheet.cells[oldRef]; delete sheet.cells[oldRef]; }
      else { delete sheet.cells[newRef]; }
    }
  }
  sheet.rows++; recalc(CTX.wb); renderGridTable(CTX.wb.active);
}
function toolbarInsertCol(){
  const range = getSelectionRange(); if(!range) return;
  const sheet = CTX.wb.activeSheet(); pushUndo();
  for(let c=sheet.cols-1; c>=range.c0; c--){
    for(let r=0; r<sheet.rows; r++){
      const oldRef = makeRef(c,r); const newRef = makeRef(c+1,r);
      if(sheet.cells[oldRef]){ sheet.cells[newRef] = sheet.cells[oldRef]; delete sheet.cells[oldRef]; }
      else { delete sheet.cells[newRef]; }
    }
  }
  sheet.cols++; recalc(CTX.wb); renderGridTable(CTX.wb.active);
}
function toolbarDeleteRow(){
  const range = getSelectionRange(); if(!range) return;
  const sheet = CTX.wb.activeSheet(); pushUndo();
  const count = range.r1 - range.r0 + 1;
  for(let r=range.r1+1; r<sheet.rows; r++){
    for(let c=0; c<sheet.cols; c++){
      const oldRef = makeRef(c,r); const newRef = makeRef(c,r-count);
      if(sheet.cells[oldRef]){ sheet.cells[newRef] = sheet.cells[oldRef]; delete sheet.cells[oldRef]; }
      else { delete sheet.cells[newRef]; }
    }
  }
  sheet.rows -= count; recalc(CTX.wb); renderGridTable(CTX.wb.active);
}
function toolbarDeleteCol(){
  const range = getSelectionRange(); if(!range) return;
  const sheet = CTX.wb.activeSheet(); pushUndo();
  const count = range.c1 - range.c0 + 1;
  for(let c=range.c1+1; c<sheet.cols; c++){
    for(let r=0; r<sheet.rows; r++){
      const oldRef = makeRef(c,r); const newRef = makeRef(c-count,r);
      if(sheet.cells[oldRef]){ sheet.cells[newRef] = sheet.cells[oldRef]; delete sheet.cells[oldRef]; }
      else { delete sheet.cells[newRef]; }
    }
  }
  sheet.cols -= count; recalc(CTX.wb); renderGridTable(CTX.wb.active);
}

/* ---- Grid rendering ---- */
function renderGridTable(sheetName){
  const wb = CTX.wb;
  const sheet = wb.get(sheetName);
  wb.active = sheetName;
  recalc(wb);
  const host = document.getElementById('gridHost');
  const filterableCols = sheet.filterActive ? filterableColSet(sheet) : null;
  const freezeRows = sheet.freezeRows||0, freezeCols = sheet.freezeCols||0;
  const HEAD_H=26, ROW_H=24, ROWHEAD_W=34, COL_W=88;
  let html = '<table class="grid"><thead><tr><th class="corner"></th>';
  for(let c=0;c<sheet.cols;c++){
    const colL = colToLetter(c);
    const frozenColStyle = c<freezeCols ? ` style="position:sticky; left:${ROWHEAD_W+c*COL_W}px; z-index:3;"` : '';
    const frozenColCls = c<freezeCols ? ' frozen-col' : '';
    const edgeCls = (c===freezeCols-1) ? ' freeze-edge-col' : '';
    if(filterableCols && filterableCols.has(colL)){
      const isNarrowed = !!(sheet.filters && sheet.filters[colL]);
      html += `<th class="filterable${frozenColCls}${edgeCls}"${frozenColStyle}><div class="th-inner"><span class="th-label">${colL}</span><span class="filter-icon${isNarrowed?' active':''}" title="Filter ${colL}" onclick="event.stopPropagation(); openFilterDropdown('${colL}', this)">▾</span></div></th>`;
    } else {
      html += `<th class="${frozenColCls}${edgeCls}"${frozenColStyle}>${colL}</th>`;
    }
  }
  html += '</tr></thead><tbody>';
  for(let r=0;r<sheet.rows;r++){
    const rowHidden = sheet.filterActive && isRowFilteredOut(sheet, r) ? ' style="display:none"' : '';
    const rowFrozen = r<freezeRows;
    const rowEdgeCls = (r===freezeRows-1) ? ' freeze-edge-row' : '';
    const rowHeadStyle = rowFrozen ? ` style="top:${HEAD_H+r*ROW_H}px; z-index:4;"` : '';
    html += `<tr${rowHidden}><td class="rowhead${rowFrozen?' frozen-row':''}${rowEdgeCls}"${rowHeadStyle}>${r+1}</td>`;
    for(let c=0;c<sheet.cols;c++){
      const ref = makeRef(c,r);
      const cell = sheet.cells[ref];
      const value = cell ? (cell._cache!==undefined?cell._cache:cell.v) : '';
      const disp = value instanceof Date || typeof value==='boolean' ? toText(value) : value;
      const isErr = cell && cell._isErr;
      const fmt = cell?cell.fmt||{}:{};
      const strikeCss = fmt.strike ? 'text-decoration:line-through;' : '';
      const wrapCss = fmt.wrap ? 'white-space:normal; word-break:break-word;' : '';
      const fontFamilyCss = fmt.fontFamily ? `font-family:${fmt.fontFamily};` : '';
      const fontSizeCss = fmt.fontSize ? `font-size:${fmt.fontSize}px;` : '';
      const bd = fmt.border;
      const bdW = (bd && bd.width) || 2;
      const bdDash = (bd && bd.dash) || 'solid';
      const bdColor = (bd && bd.color) || 'var(--ink)';
      const borderCss = bd ? [
        bd.top    ? `border-top:${bdW}px ${bdDash} ${bdColor};`    : '',
        bd.right  ? `border-right:${bdW}px ${bdDash} ${bdColor};`  : '',
        bd.bottom ? `border-bottom:${bdW}px ${bdDash} ${bdColor};` : '',
        bd.left   ? `border-left:${bdW}px ${bdDash} ${bdColor};`   : ''
      ].join(' ') : '';
      // Freeze offsets stack on top of any format-driven styling below.
      const colFrozen = c<freezeCols;
      let freezeCss = '';
      if(colFrozen && rowFrozen) freezeCss = `position:sticky; left:${ROWHEAD_W+c*COL_W}px; top:${HEAD_H+r*ROW_H}px; z-index:3;`;
      else if(colFrozen) freezeCss = `position:sticky; left:${ROWHEAD_W+c*COL_W}px; z-index:2;`;
      else if(rowFrozen) freezeCss = `position:sticky; top:${HEAD_H+r*ROW_H}px; z-index:1;`;
      const style = `${freezeCss} font-weight:${fmt.bold?'800':'400'}; font-style:${fmt.italic?'italic':'normal'}; text-align:${fmt.align||'left'}; color:${fmt.color||'inherit'}; background:${(sheet.condRules.length && conditionalColor(sheet, r, c, value)) || fmt.bg || ''}; ${strikeCss} ${wrapCss} ${fontFamilyCss} ${fontSizeCss} ${borderCss}`;
      const commentDot = cell && cell.comment ? '<span class="comment-dot" title="'+escapeHtml(cell.comment)+'"></span>' : '';
      const lockedCls = cell && cell.locked ? ' locked' : '';
      const freezeCls = (colFrozen?' frozen-col':'') + (rowFrozen?' frozen-row':'') + (c===freezeCols-1?' freeze-edge-col':'') + rowEdgeCls;
      // View > Show formulas (Ctrl+`) — display the raw formula text
      // instead of its computed value, exactly like real Sheets/Excel.
      let showVal = disp;
      if(sheet.showFormulas && cell && cell.f){
        showVal = cell.f;
      } else
      if(typeof disp==='number'){
        const decimals = fmt.decimals !== undefined ? fmt.decimals : null;
        if(fmt.numFmt==='currency'){
          const places = decimals!==null ? decimals : 2;
          showVal = '₹' + disp.toLocaleString('en-IN', {minimumFractionDigits:places, maximumFractionDigits:places});
        } else if(fmt.numFmt==='percent'){
          showVal = (decimals!==null ? (disp*100).toFixed(decimals) : Math.round(disp*100)) + '%';
        } else if(fmt.numFmt==='comma'){
          showVal = (decimals!==null ? disp.toFixed(decimals) : Math.round(disp*1e6)/1e6).toLocaleString();
        } else if(fmt.numFmt==='scientific'){
          showVal = disp.toExponential(decimals!==null ? decimals : 2);
        } else if(decimals!==null){
          showVal = disp.toFixed(decimals);
        } else {
          showVal = Math.round(disp*1e6)/1e6;
        }
      }
      // Error cells get their full message as a title tooltip — the cell
      // itself still shows the short #CODE! (real Sheets/Excel behaviour),
      // but hovering reveals the longer teaching explanation (e.g. the
      // IMPORTRANGE demo-link hint) without needing extra on-screen space.
      const errTip = isErr ? ` title="${escapeHtml(showVal)}"` : '';
      const shortErr = isErr && !(sheet.showFormulas && cell && cell.f) ? String(showVal).split(' — ')[0] : showVal;
      const formulaViewCls = (sheet.showFormulas && cell && cell.f) ? ' formula-view' : '';
      // Checkbox and dropdown (data-validation list) cells render an actual
      // interactive widget instead of plain text -- real Sheets/Excel both
      // do this, and previously this simulator had neither: a "list"
      // validation only rejected bad typed text on commit, with no visible
      // control to pick from, and there was no checkbox cell type at all.
      const validation = sheet.validations && sheet.validations[ref];
      const isCheckbox = !!fmt.checkbox;
      const isDropdown = validation && validation.type==='list' && !isCheckbox;
      let cellContentHtml;
      if(isCheckbox){
        const checked = disp===true || disp==='TRUE' || disp===1;
        cellContentHtml = `<input type="checkbox" class="cell-checkbox" ${checked?'checked':''} onmousedown="event.stopPropagation();" ondblclick="event.stopPropagation();" onclick="toggleCheckboxCell('${ref}', event)">`;
      } else if(isDropdown){
        const curVal = (disp===undefined||disp===null) ? '' : String(disp);
        const optsHtml = ['<option value=""></option>'].concat(
          validation.options.map(o=>`<option value="${escapeHtml(o)}" ${o===curVal?'selected':''}>${escapeHtml(o)}</option>`)
        ).join('');
        cellContentHtml = `<select class="cell-dropdown" onmousedown="event.stopPropagation();" ondblclick="event.stopPropagation();" onchange="commitDropdownCell('${ref}', this.value)">${optsHtml}</select>`;
      } else {
        cellContentHtml = `<div class="cellval">${escapeHtml(String(shortErr===undefined?'':shortErr))}</div>`;
      }
      html += `<td data-ref="${ref}" class="${isErr?'err':''}${lockedCls}${freezeCls}${formulaViewCls}" style="${style}"${errTip} onmousedown="if(!CTX||CTX.editingRef!=='${ref}') handleCellMouseDown('${ref}', event)" onmouseover="handleCellMouseOver('${ref}')" ondblclick="beginCellEdit('${ref}')">
        ${cellContentHtml}${commentDot}
      </td>`;
    }
    html += '</tr>';
  }
  html += '</tbody></table>';
  host.innerHTML = html;
  if(CTX.activeCell) highlightSelection();
  renderFilterChips(sheet);
  const fBtn=document.getElementById('tb-filter'); if(fBtn) fBtn.classList.toggle('active', !!sheet.filterActive);
  const rBtn=document.getElementById('rb-filter'); if(rBtn) rBtn.classList.toggle('active', !!sheet.filterActive);
  attachFillHandle();
  redrawChartIfAny(sheet); // keep the chart live as data changes (or hide the panel on sheets with none), like real Sheets/Excel
}
function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
// Safely embed a JS string literal argument inside a double-quoted inline
// HTML event-handler attribute (onclick="fn(...)"), so values containing
// quotes, angle brackets, or ampersands (e.g. `12" Pipe`, `R&D`, `<Beta>`)
// don't break the attribute or get mis-parsed as JS. The browser HTML-decodes
// the attribute value before handing it to the JS parser, so encoding the
// quotes as &quot; here round-trips correctly back into a valid string literal.
function jsAttrStr(v){ return escapeHtml(JSON.stringify(v)); }
function isRowFilteredOut(sheet, r){
  if(!sheet.filterActive || !sheet.filters) return false;
  for(const col in sheet.filters){
    const f = sheet.filters[col];
    if(!f || !f.selected) continue;
    const ci = letterToCol(col);
    const cell = sheet.cells[makeRef(ci, r)];
    const v = cell ? (cell._cache!==undefined?cell._cache:cell.v) : '';
    const shown = f.selected.some(sv => String(sv).toLowerCase() === String(v).toLowerCase());
    if(!shown) return true;
  }
  return false;
}

function filterableColSet(sheet){
  // Mirrors real Sheets: "Create a filter" auto-detects the surrounding table
  // and only puts funnel icons on the header row's used columns.
  let maxCol = -1;
  for(let c=0;c<sheet.cols;c++){
    for(let r=0;r<sheet.rows;r++){
      const cell = sheet.cells[makeRef(c,r)];
      const v = cell ? (cell._cache!==undefined?cell._cache:cell.v) : '';
      if(v!=='' && v!=null){ maxCol=c; break; }
    }
  }
  const set = new Set();
  for(let c=0;c<=maxCol;c++) set.add(colToLetter(c));
  return set;
}

/* ---- Selection & editing ---- */
/* ---- Cell-reference picking, shared by mouse AND arrow keys, and by BOTH
   the top formula bar AND direct in-cell editing ----
   Previously this only checked whether the top formula bar (#formulaInput)
   was focused. But typing "=XLOOKUP(" straight into a cell uses a
   *different* input (the in-cell <input class="cell-input">), so clicking
   or arrow-keying to another cell never matched the picking condition —
   it fell through to plain cell selection, leaving the in-cell editor box
   stuck open/orphaned on screen with nothing inserted into the formula.
   getFormulaEditingInput() now recognizes either input. */
function getFormulaEditingInput(){
  if(!CTX) return null;
  const cellInp = document.querySelector('input.cell-input');
  if(CTX.editingRef && cellInp && cellInp.value.startsWith('=')) return cellInp;
  const fxInput = document.getElementById('formulaInput');
  if(CTX._fxBarFocused && fxInput && fxInput.value.startsWith('=')) return fxInput;
  return null;
}
/* Toggles a crosshair cursor over the grid while a formula ref can be
   picked, so hovering cells visibly indicates pick mode. */
function refreshPickingCursor(){
  const root = document.getElementById('gsm-root');
  if(root) root.classList.toggle('picking-ref', !!getFormulaEditingInput());
}
function insertRefIntoFormula(ref, opts){
  opts = opts || {};
  const input = getFormulaEditingInput();
  if(!input) return false;
  const pos = input.selectionStart===null ? input.value.length : input.selectionStart;
  const val = input.value;
  const before = val.slice(0, pos);
  const after  = val.slice(pos);
  // Replace the ref-like token immediately before the cursor — either a
  // single ref (A1) or a range already picked this walk (A1:C3) — with the
  // new ref/range, so dragging or shift-arrowing further just keeps
  // updating the same token instead of appending duplicates.
  const stripped = before.replace(/\$?[A-Za-z]{1,3}\$?[0-9]*(:\$?[A-Za-z]{1,3}\$?[0-9]*)?$/, '');
  const rangeStart = opts.rangeStart;
  const insertText = (rangeStart && rangeStart!==ref) ? (rangeStart+':'+ref) : ref;
  const newVal = stripped + insertText + after;
  input.value = newVal;
  const newPos = stripped.length + insertText.length;
  input.setSelectionRange(newPos, newPos);
  // Keep the formula bar and the in-cell editor in sync with each other,
  // whichever one the user is actually typing/picking into.
  const fxInput = document.getElementById('formulaInput');
  const cellInp = document.querySelector('input.cell-input');
  if(input===cellInp && fxInput) fxInput.value = cellInp.value;
  if(input===fxInput && cellInp) cellInp.value = fxInput.value;
  input.focus();
  CTX._pickRef = ref;
  if(rangeStart){
    // Extending an existing anchor into a range — the anchor stays put.
    CTX._pickAnchor = rangeStart;
    highlightPickRange(rangeStart, ref);
  } else {
    // Fresh pick: this cell becomes the anchor for any later drag/shift-extend.
    CTX._pickAnchor = ref;
    highlightPickRange(ref, ref);
  }
  refreshPickingCursor();
  return true;
}
/* Highlights every cell in the rectangle between refA and refB (inclusive),
   like the live blue range preview Excel/Sheets show while picking a
   formula reference. refA is drawn as the anchor cell. */
function highlightPickRange(refA, refB){
  document.querySelectorAll('table.grid td[data-ref]').forEach(td=>td.classList.remove('selected','anchor'));
  const a = parseRef(stripDollars(refA)), b = parseRef(stripDollars(refB));
  if(!a || !b) return;
  const r0=Math.min(a.row,b.row), r1=Math.max(a.row,b.row), c0=Math.min(a.col,b.col), c1=Math.max(a.col,b.col);
  for(let r=r0;r<=r1;r++) for(let c=c0;c<=c1;c++){
    const td = document.querySelector(`table.grid td[data-ref="${makeRef(c,r)}"]`);
    if(td) td.classList.add('selected');
  }
  const anchorTd = document.querySelector(`table.grid td[data-ref="${refA}"]`);
  if(anchorTd) anchorTd.classList.add('anchor');
}
/* Arrow-key equivalent of clicking a cell while picking a ref: walks the
   pick position one cell in the given direction from the last-picked cell
   (or the cell being edited / the active cell as a starting point). */
function tryArrowRefPick(e){
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) return false;
  if(!getFormulaEditingInput()) return false;
  const base = CTX._pickRef || CTX.editingRef || CTX.activeCell || 'A1';
  const pos = parseRef(stripDollars(base));
  if(!pos) return false;
  const map = {ArrowUp:[-1,0], ArrowDown:[1,0], ArrowLeft:[0,-1], ArrowRight:[0,1]};
  const [dr,dc] = map[e.key];
  const nr = Math.max(0, pos.row+dr), nc = Math.max(0, pos.col+dc);
  e.preventDefault();
  const newRef = makeRef(nc, nr);
  if(e.shiftKey){
    // Shift+Arrow extends the current pick into a range (A1:C3), anchored
    // at the cell where the pick started — exactly like Excel/Sheets.
    const anchor = CTX._pickAnchor || base;
    insertRefIntoFormula(newRef, {rangeStart: anchor});
  } else {
    insertRefIntoFormula(newRef);
  }
  return true;
}
/* ---- Click-and-drag range selection, like real Sheets/Excel ----
   mousedown sets the anchor cell (reusing selectCell so shift-click, the
   name box, and formula-bar ref-picking all keep working exactly as before).
   While the mouse button stays down, mouseover on other cells extends the
   selection live. mouseup (anywhere) ends the drag. */
let GRID_DRAGGING = false;
function handleCellMouseDown(ref, ev){
  if(ev && ev.button !== undefined && ev.button !== 0) return; // left click only
  if(FORMAT_PAINTER){
    if(ev && ev.preventDefault) ev.preventDefault();
    const sheet = CTX.wb.activeSheet();
    if(sheet.isPivot || sheet.cell(ref).locked){ cancelFormatPainter(); toast('🔒 Can’t paint formatting there.'); return; }
    pushUndo();
    sheet.cell(ref).fmt = {...FORMAT_PAINTER};
    cancelFormatPainter();
    recalc(CTX.wb); renderGridTable(CTX.wb.active);
    toast('✅ Formatting applied.');
    return;
  }
  // If we're mid-formula and about to pick a cell reference, stop the
  // browser's default mousedown behavior (which would blur whichever input
  // is being edited) so focus — and the in-progress formula — isn't lost.
  if(getFormulaEditingInput() && ev && ev.preventDefault) ev.preventDefault();
  // Clicking a different cell while another one is mid-edit (and we're not
  // actively picking a formula ref) commits that edit first, same as real
  // Sheets/Excel: clicking away finalizes whatever you were typing instead
  // of leaving it stuck in edit mode.
  if(CTX && CTX.editingRef && CTX.editingRef!==ref && !getFormulaEditingInput()){
    finishCellEdit(true);
  }
  GRID_DRAGGING = true;
  selectCell(ref, ev);
}
function handleCellMouseOver(ref){
  if(!GRID_DRAGGING || !CTX) return;
  if(getFormulaEditingInput()){
    // Dragging while picking a cell reference for a formula extends the
    // pick into a range (e.g. A1:C5), just like Excel/Sheets — instead of
    // only ever inserting whatever single cell the mouse happens to be over.
    if(CTX._pickAnchor) insertRefIntoFormula(ref, {rangeStart: CTX._pickAnchor});
    return;
  }
  if(!CTX.sel) return;
  CTX.sel.end = ref;
  const nameBox = document.getElementById('nameBox');
  if(nameBox) nameBox.value = (CTX.sel.start===ref) ? ref : (CTX.sel.start+':'+ref);
  highlightSelection();
}
document.addEventListener('mouseup', ()=>{ GRID_DRAGGING = false; });

function selectCell(ref, ev){
  /* ---- Cell-reference picking mode ----
     If a formula is being typed (in the top bar OR directly in a cell) and
     it starts with '=', clicking a cell inserts / replaces the cell
     reference at the cursor position inside the formula (like Excel /
     Google Sheets), instead of changing the actual selection. */
  if(insertRefIntoFormula(ref)) return; // do NOT change activeCell or move focus away
  const fxInput = document.getElementById('formulaInput');
  CTX.activeCell = ref;
  if(ev && ev.shiftKey && CTX.sel){ CTX.sel.end = ref; } else { CTX.sel = {start:ref, end:ref}; }
  document.getElementById('nameBox').value = ref;
  const sheet = CTX.wb.activeSheet();
  const cell = sheet.cell(ref);
  if(fxInput) fxInput.value = cell.f || (cell.v===undefined?'':cell.v);
  highlightSelection();
}
function highlightSelection(){
  document.querySelectorAll('table.grid td[data-ref]').forEach(td=>td.classList.remove('selected','anchor'));
  const range = getSelectionRange();
  if(!range) return;
  for(let r=range.r0;r<=range.r1;r++) for(let c=range.c0;c<=range.c1;c++){
    const td = document.querySelector(`table.grid td[data-ref="${makeRef(c,r)}"]`);
    if(td) td.classList.add('selected');
  }
  const a = document.querySelector(`table.grid td[data-ref="${CTX.activeCell}"]`);
  if(a) a.classList.add('anchor');
}
function getSelectionRange(){
  if(!CTX.sel) return null;
  const a=parseRef(stripDollars(CTX.sel.start)), b=parseRef(stripDollars(CTX.sel.end));
  if(!a||!b) return null;
  return { r0:Math.min(a.row,b.row), r1:Math.max(a.row,b.row), c0:Math.min(a.col,b.col), c1:Math.max(a.col,b.col) };
}
/* ---- Fill handle: drag the little green square to autofill, like real Sheets ----
   - Single-cell drag copies the value, or translates a formula's relative refs.
   - Dragging down from a numeric cell that follows a numeric step (e.g. 1, 2) extends the series. */
function attachFillHandle(){
  if(!CTX || !CTX.activeCell) return;
  const sheet = CTX.wb.activeSheet();
  if(sheet && sheet.isPivot) return; // pivot output isn't fillable — it's computed
  const td = document.querySelector(`table.grid td[data-ref="${CTX.activeCell}"]`);
  if(!td || td.classList.contains('locked')) return;
  let h = td.querySelector('.fillhandle');
  if(!h){
    h = document.createElement('div');
    h.className='fillhandle';
    h.title='Drag to autofill';
    td.appendChild(h);
  }
  h.addEventListener('pointerdown', startFillDrag);
}
function startFillDrag(e){
  e.preventDefault(); e.stopPropagation();
  if(!CTX || !CTX.activeCell) return;
  const origin = CTX.activeCell;
  let endRef = origin;
  const move = (ev)=>{
    const el = document.elementFromPoint(ev.clientX, ev.clientY);
    const td = el && el.closest ? el.closest('table.grid td[data-ref]') : null;
    if(td && td.getAttribute('data-ref')!==origin){ endRef = td.getAttribute('data-ref'); highlightFillRange(origin, endRef); }
  };
  const up = ()=>{
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerup', up);
    clearFillHighlight();
    if(endRef!==origin) doFill(origin, endRef);
  };
  document.addEventListener('pointermove', move);
  document.addEventListener('pointerup', up);
}
function highlightFillRange(origin, endRef){
  clearFillHighlight();
  const o=parseRef(origin), e=parseRef(endRef);
  if(!o||!e) return;
  const r0=Math.min(o.row,e.row), r1=Math.max(o.row,e.row), c0=Math.min(o.col,e.col), c1=Math.max(o.col,e.col);
  for(let r=r0;r<=r1;r++) for(let c=c0;c<=c1;c++){
    const td=document.querySelector(`table.grid td[data-ref="${makeRef(c,r)}"]`);
    if(td) td.classList.add('fillrange');
  }
}
function clearFillHighlight(){
  document.querySelectorAll('table.grid td.fillrange').forEach(td=>td.classList.remove('fillrange'));
}
function translateFormulaRefs(f, dr, dc){
  return f.replace(/\$?[A-Z]{1,3}\$?[0-9]+/g, (tok)=>{
    const m=/^(\$?)([A-Z]{1,3})(\$?)([0-9]+)$/.exec(tok);
    if(!m) return tok;
    const [, cDollar, col, rDollar, rowNum] = m;
    let newCol=col, newRow=parseInt(rowNum,10);
    if(!cDollar){ const ci=letterToCol(col)+dc; if(ci<0) return tok; newCol=colToLetter(ci); }
    if(!rDollar){ const ri=newRow-1+dr; if(ri<0) return tok; newRow=ri+1; }
    return cDollar+newCol+rDollar+newRow;
  });
}
function doFill(origin, endRef){
  const o=parseRef(origin), e=parseRef(endRef);
  if(!o||!e) return;
  const r0=Math.min(o.row,e.row), r1=Math.max(o.row,e.row), c0=Math.min(o.col,e.col), c1=Math.max(o.col,e.col);
  const sheet=CTX.wb.activeSheet();
  const src=sheet.cells[origin];
  if(!src) return;
  pushUndo();
  // Series detection: dragging down from a numeric cell that continues a linear step above it.
  let step=null;
  if(c0===c1 && r1>o.row && typeof src.v==='number'){
    const above=sheet.cells[makeRef(o.col,o.row-1)];
    if(above && typeof above.v==='number') step = src.v - above.v;
  }
  for(let r=r0;r<=r1;r++) for(let c=c0;c<=c1;c++){
    if(r===o.row && c===o.col) continue;
    const dr=r-o.row, dc=c-o.col;
    if(src.f){ sheet.setRaw(makeRef(c,r), translateFormulaRefs(src.f, dr, dc)); }
    else if(step!==null){ sheet.setRaw(makeRef(c,r), src.v + step*dr); }
    else { sheet.setRaw(makeRef(c,r), src.v); }
  }
  recalc(CTX.wb);
  renderGridTable(CTX.wb.active);
  selectCell(origin);
  const filled = (Math.abs(r1-r0)+1)*(Math.abs(c1-c0)+1)-1;
  toast('↘ Autofilled '+filled+' cell'+(filled>1?'s':''));
}
/* ---- F4: cycle a cell reference through relative/absolute forms (A1 → $A$1 → A$1 → $A1 → A1),
   same as real Excel/Sheets. This is different from "protecting" a cell (see the 🔒 toolbar button). ---- */
function cycleRefToken(ref){
  const m = /^(\$?)([A-Za-z]{1,3})(\$?)([0-9]+)$/.exec(ref);
  if(!m) return ref;
  const [, cDollar, col, rDollar, row] = m;
  if(!cDollar && !rDollar) return '$'+col+'$'+row;
  if(cDollar && rDollar) return col+'$'+row;
  if(!cDollar && rDollar) return '$'+col+row;
  return col+row;
}
function toggleAbsoluteRefAtCursor(input){
  const val = input.value;
  const pos = input.selectionStart===null ? val.length : input.selectionStart;
  const re = /\$?[A-Za-z]{1,3}\$?[0-9]+/g;
  let m, hit=null, last=null;
  while((m=re.exec(val))){
    const start=m.index, end=start+m[0].length;
    if(pos>=start && pos<=end){ hit={start,end,text:m[0]}; break; }
    if(end<=pos) last={start,end,text:m[0]};
  }
  const target = hit || last;
  if(!target) return false;
  const cycled = cycleRefToken(target.text);
  input.value = val.slice(0,target.start) + cycled + val.slice(target.end);
  const newPos = target.start + cycled.length;
  input.setSelectionRange(newPos, newPos);
  return true;
}

/* ---- Direct in-cell editing (type straight into a cell, like real Sheets) ----
   - Click selects a cell.
   - Typing a character while a cell is selected starts editing that cell right
     there in the grid, replacing its contents (matches Sheets behavior).
   - Double-click, F2, or Enter starts editing while keeping the existing value.
   - Escape while editing cancels and reverts — this is the "go back" option
     that was missing: you can back out of an edit before it's saved.
   - Enter/Tab while editing commits and moves to the next cell.
   - Backspace/Delete on a selected (non-editing) cell clears it immediately. */
function beginCellEdit(ref, opts){
  opts = opts || {};
  if(!CTX) return;
  const sheet = CTX.wb.activeSheet();
  // Pivot table output is computed, not typed — real Sheets/Excel refuse to
  // let you edit pivot cells directly. This app never enforced that, so you
  // could type over a pivot's output and it would just look "broken" the
  // next time the pivot recalculated and silently wiped your edit.
  if(sheet.isPivot){ toast('🔁 This is a pivot table — edit it from the sidebar, not the grid.'); return; }
  const cell = sheet.cell(ref);
  if(cell.locked){ toast('🔒 This range is protected from editing.'); return; }
  CTX.activeCell = ref;
  CTX.sel = {start:ref, end:ref};
  const existing = cell.f || (cell.v===undefined?'':cell.v);
  CTX.editingRef = ref;
  CTX.editingOriginal = existing;
  CTX._pickRef = null; CTX._pickAnchor = null; // fresh ref-picking walk for this edit session
  const startValue = opts.replace ? String(opts.char||'') : String(existing===undefined?'':existing);
  const td = document.querySelector(`table.grid td[data-ref="${ref}"]`);
  if(!td) return;
  td.classList.add('editing');
  td.innerHTML = `<input class="cell-input" type="text">`;
  const inp = td.querySelector('input.cell-input');
  inp.value = startValue;
  document.getElementById('formulaInput').value = startValue;
  inp.focus();
  inp.setSelectionRange(inp.value.length, inp.value.length);
  refreshPickingCursor();
  // Sync cell-input → formula bar, and refresh autocomplete on every keystroke
  inp.oninput = ()=>{
    document.getElementById('formulaInput').value = inp.value;
    refreshSuggest();
    refreshPickingCursor();
  };
  inp.onkeydown = (e)=>{
    // Let Arrow keys navigate the suggestion dropdown first
    if(fxSuggestOpen()){
      e.stopPropagation();
      if(e.key==='ArrowDown'){ e.preventDefault(); fxHighlightNext(1); return; }
      if(e.key==='ArrowUp'){ e.preventDefault(); fxHighlightNext(-1); return; }
      if(e.key==='Tab' || e.key==='Enter'){
        const fn = fxAcceptHighlighted();
        if(fn){ e.preventDefault(); applyFxSuggestion(fn); return; }
      }
      if(e.key==='Escape'){ e.preventDefault(); hideFxSuggest(); return; }
    }
    // While typing a formula ("=..."), arrow keys pick/walk a cell reference
    // instead of doing nothing — this is what was missing: previously every
    // keydown here called stopPropagation() unconditionally, so arrow keys
    // never reached anything that could act on them.
    if(tryArrowRefPick(e)){ e.stopPropagation(); return; }
    e.stopPropagation();
    if(e.key==='Enter'){ e.preventDefault(); finishCellEdit(true); hideFxSuggest(); moveActive(1,0); }
    else if(e.key==='Tab'){ e.preventDefault(); finishCellEdit(true); hideFxSuggest(); moveActive(0, e.shiftKey?-1:1); }
    else if(e.key==='Escape'){ e.preventDefault(); hideFxSuggest(); finishCellEdit(false); }
    else if(e.key==='F4'){ e.preventDefault(); if(toggleAbsoluteRefAtCursor(inp)) document.getElementById('formulaInput').value = inp.value; }
  };
}
const FX_HINTS = {
  ARRAYFORMULA: ['(array_formula)',                       'Applies one formula to a whole range'],
  REGEXTEST:    ['(text, pattern)',                       'Excel: TRUE if text matches regex'],
  SEARCH:       ['(search_for, text, [start])',           'Position of text, capital letters do not matter'],
  TEXTSPLIT:    ['(text, delimiter)',                     'Excel: splits text into cells'],
  ABS:          ['(value)',                               'Absolute value of a number'],
  ADDRESS:      ['(row, col, [abs_mode], [use_a1])',      'Returns a cell address as text'],
  AND:          ['(logical1, [logical2, …])',             'TRUE if all arguments are true'],
  AVERAGE:      ['(value1, [value2, …])',                 'Arithmetic mean of values'],
  AVERAGEIF:    ['(range, criterion, [avg_range])',       'Average of cells matching criterion'],
  AVERAGEIFS:   ['(avg_range, range1, crit1, …)',         'Average with multiple criteria'],
  CHOOSE:       ['(index, choice1, [choice2, …])',        'Selects a value from a list by index'],
  CONCAT:       ['(value1, [value2, …])',                 'Concatenates values without separator'],
  CONCATENATE:  ['(string1, [string2, …])',               'Joins text strings together'],
  COUNT:        ['(value1, [value2, …])',                 'Count of numeric values'],
  COUNTA:       ['(value1, [value2, …])',                 'Count of non-empty values'],
  COUNTIF:      ['(range, criterion)',                    'Count cells matching one criterion'],
  COUNTIFS:     ['(range1, crit1, [range2, crit2, …])',  'Count cells matching multiple criteria'],
  COUNTUNIQUE:  ['(value1, [value2, …])',                 'Count of distinct values'],
  DATE:         ['(year, month, day)',                    'Creates a date from year/month/day'],
  DATEDIF:      ['(start_date, end_date, unit)',          'Difference between two dates'],
  DAY:          ['(date)',                                'Day of the month (1–31)'],
  FILTER:       ['(range, condition, [if_empty])',        'Filters a range by a condition'],
  FIND:         ['(search_for, text, [start])',           'Case-sensitive position of text'],
  HLOOKUP:      ['(key, range, index, [is_sorted])',      'Horizontal lookup in first row'],
  IF:           ['(condition, if_true, [if_false])',      'Returns one value or another'],
  IFERROR:      ['(value, value_if_error)',               'Returns value unless it errors'],
  IFNA:         ['(value, value_if_na)',                  'Returns value unless it is #N/A'],
  IMPORTHTML:   ['(url, query, index)',                   'Import data from HTML table/list'],
  IMPORTRANGE:  ['(url, range)',                          'Import cells from another spreadsheet — use the lesson\'s demo link'],
  IMPORTXML:    ['(url, xpath)',                          'Import data from XML using XPath'],
  INDEX:        ['(reference, row, [col])',               'Returns cell at given row/column'],
  INDIRECT:     ['(ref_text, [use_a1])',                  'Returns a reference from text'],
  ISERROR:      ['(value)',                               'TRUE if value is any error'],
  ISNA:         ['(value)',                               'TRUE if value is #N/A'],
  ISNUMBER:     ['(value)',                               'TRUE if value is a number'],
  LEFT:         ['(text, [num_chars])',                   'Left N characters of a string'],
  LEN:          ['(text)',                                'Length of a string'],
  LOWER:        ['(text)',                                'Converts text to lowercase'],
  MATCH:        ['(key, range, [type])',                  'Position of a value in a range'],
  MAX:          ['(value1, [value2, …])',                 'Largest value'],
  MAXIFS:       ['(max_range, range1, crit1, …)',         'Max value with multiple criteria'],
  MID:          ['(text, start, num_chars)',              'Substring from middle of text'],
  MIN:          ['(value1, [value2, …])',                 'Smallest value'],
  MINIFS:       ['(min_range, range1, crit1, …)',         'Min value with multiple criteria'],
  MONTH:        ['(date)',                                'Month of a date (1–12)'],
  NOT:          ['(logical)',                             'Reverses TRUE/FALSE'],
  NOW:          ['()',                                    'Current date and time'],
  OR:           ['(logical1, [logical2, …])',             'TRUE if any argument is true'],
  PROPER:       ['(text)',                                'Capitalises first letter of each word'],
  QUERY:        ['(data, query, [headers])',              'SQL-style query on a range'],
  REGEXEXTRACT: ['(text, pattern)',                       'Extract first regex match'],
  REGEXMATCH:   ['(text, pattern)',                       'TRUE if text matches regex'],
  REGEXREPLACE: ['(text, pattern, replacement)',          'Replace regex match in text'],
  RIGHT:        ['(text, [num_chars])',                   'Right N characters of a string'],
  ROUND:        ['(value, places)',                       'Round to N decimal places'],
  ROUNDDOWN:    ['(value, places)',                       'Round toward zero'],
  ROUNDUP:      ['(value, places)',                       'Round away from zero'],
  SORT:         ['(range, [col], [asc], …)',              'Sort a range by column(s)'],
  SPLIT:        ['(text, delimiter, [split_each])',       'Split text into columns'],
  SUM:          ['(value1, [value2, …])',                 'Sum of values'],
  SUMIF:        ['(range, criterion, [sum_range])',       'Sum cells matching one criterion'],
  SUMIFS:       ['(sum_range, range1, crit1, …)',         'Sum with multiple criteria'],
  SWITCH:       ['(expr, case1, val1, [case2, val2, …])', 'Match against a list of cases'],
  TEXT:         ['(number, format)',                      'Format a number as text'],
  TEXTJOIN:     ['(delimiter, ignore_empty, text1, …)',   'Join text with a delimiter'],
  TODAY:        ['()',                                    'Today\'s date'],
  TRIM:         ['(text)',                                'Remove extra whitespace'],
  UNIQUE:       ['(range, [by_col], [once])',             'Unique rows/values from a range'],
  UPPER:        ['(text)',                                'Converts text to UPPERCASE'],
  VLOOKUP:      ['(key, range, index, [is_sorted])',      'Vertical lookup in first column'],
  XLOOKUP:      ['(key, lookup_range, result_range, …)', 'Flexible lookup (replaces VLOOKUP)'],
  YEAR:         ['(date)',                                'Year of a date'],
  /* ---- Added: math & engineering ---- */
  POWER:        ['(base, exponent)',                      'Raises a number to a power'],
  SQRT:         ['(value)',                                'Square root of a number'],
  MOD:          ['(value, divisor)',                       'Remainder after division'],
  INT:          ['(value)',                                'Rounds down to the nearest integer'],
  TRUNC:        ['(value, [places])',                      'Truncates a number toward zero'],
  CEILING:      ['(value, [factor])',                      'Rounds up to the nearest multiple'],
  FLOOR:        ['(value, [factor])',                      'Rounds down to the nearest multiple'],
  SIGN:         ['(value)',                                'Returns -1, 0, or 1 for the sign'],
  PRODUCT:      ['(value1, [value2, …])',                 'Multiplies all given values'],
  SUMPRODUCT:   ['(range1, range2, …)',                   'Sums the products of matching entries'],
  PI:           ['()',                                     'The value of π'],
  EXP:          ['(value)',                                'e raised to a power'],
  LN:           ['(value)',                                'Natural logarithm'],
  LOG:          ['(value, [base])',                        'Logarithm to a given base'],
  RAND:         ['()',                                     'Random number between 0 and 1'],
  RANDBETWEEN:  ['(low, high)',                             'Random integer between two values'],
  GCD:          ['(value1, [value2, …])',                 'Greatest common divisor'],
  LCM:          ['(value1, [value2, …])',                 'Least common multiple'],
  /* ---- Added: statistics ---- */
  MEDIAN:       ['(value1, [value2, …])',                 'Median of values'],
  MODE:         ['(value1, [value2, …])',                 'Most frequently occurring value'],
  STDEV:        ['(value1, [value2, …])',                 'Sample standard deviation'],
  VAR:          ['(value1, [value2, …])',                 'Sample variance'],
  LARGE:        ['(range, n)',                              'Nth largest value in a range'],
  SMALL:        ['(range, n)',                              'Nth smallest value in a range'],
  RANK:         ['(value, range, [is_ascending])',         'Rank of a value within a range'],
  COUNTBLANK:   ['(range)',                                'Count of empty cells'],
  /* ---- Added: text ---- */
  SUBSTITUTE:   ['(text, search, replace, [occurrence])', 'Replaces text matches'],
  REPLACE:      ['(text, start, length, new_text)',       'Replaces text by position'],
  EXACT:        ['(text1, text2)',                        'TRUE if two strings match exactly'],
  REPT:         ['(text, count)',                          'Repeats text a number of times'],
  CLEAN:        ['(text)',                                 'Removes non-printable characters'],
  CODE:         ['(text)',                                 'Numeric code of the first character'],
  CHAR:         ['(number)',                                'Character for a given code'],
  VALUE:        ['(text)',                                  'Converts text that looks like a number'],
  T:            ['(value)',                                 'Returns text unchanged, else blank'],
  N:            ['(value)',                                 'Converts a value to a number'],
  DOLLAR:       ['(number, [decimals])',                    'Formats a number as currency text'],
  FIXED:        ['(number, [decimals], [no_commas])',       'Formats a number as text with fixed decimals'],
  /* ---- Added: date & time ---- */
  WEEKDAY:      ['(date, [type])',                          'Day of the week as a number'],
  EDATE:        ['(date, months)',                          'Date N months before/after a date'],
  EOMONTH:      ['(date, months)',                          'Last day of the month N months away'],
  NETWORKDAYS:  ['(start_date, end_date)',                  'Working days between two dates'],
  DAYS:         ['(end_date, start_date)',                  'Number of days between two dates'],
  HOUR:         ['(time)',                                  'Hour component of a time'],
  MINUTE:       ['(time)',                                  'Minute component of a time'],
  SECOND:       ['(time)',                                  'Second component of a time'],
  ISOWEEKNUM:   ['(date)',                                  'ISO week number of a date'],
  /* ---- Added: logical ---- */
  XOR:          ['(logical1, [logical2, …])',             'TRUE if an odd number of arguments are true'],
  IFS:          ['(cond1, val1, [cond2, val2, …])',       'Returns the value for the first true condition'],
  /* ---- Added: info ---- */
  ISBLANK:      ['(value)',                                 'TRUE if the cell is empty'],
  ISTEXT:       ['(value)',                                 'TRUE if value is text'],
  ISNONTEXT:    ['(value)',                                 'TRUE if value is not text'],
  ISLOGICAL:    ['(value)',                                 'TRUE if value is TRUE/FALSE'],
  ISEVEN:       ['(value)',                                 'TRUE if value is even'],
  ISODD:        ['(value)',                                 'TRUE if value is odd'],
  /* ---- Added: lookup & array ---- */
  ROW:          ['([reference])',                           'Row number of a reference'],
  COLUMN:       ['([reference])',                           'Column number of a reference'],
  ROWS:         ['(range)',                                 'Number of rows in a range'],
  COLUMNS:      ['(range)',                                 'Number of columns in a range'],
  TRANSPOSE:    ['(range)',                                 'Flips rows and columns'],
  SEQUENCE:     ['(rows, [cols], [start], [step])',         'Generates a sequence of numbers'],
};
const FX_SUGGEST_LIST = Object.keys(FX_HINTS);
/* ---- Toolbar Σ "Functions" button: a real Sheets function-picker,
   backed by the same FX_HINTS registry the autocomplete already uses.
   Was previously mis-wired to open Find & Replace — fixed. ---- */
function toolbarFunctionsList(){
  const back=document.getElementById('modalBack');
  const names = FX_SUGGEST_LIST.slice().sort();
  const rows = names.map(fn=>{
    const sig = FX_HINTS[fn][0], desc = FX_HINTS[fn][1];
    return `<button type="button" class="fn-list-item" onclick="pickFunctionFromList('${fn}')">
      <span class="fn-name">${fn}</span><span class="fn-sig">${sig}</span><span class="fn-desc">${desc}</span>
    </button>`;
  }).join('');
  back.innerHTML = `<div class="gs-info-card" style="max-width:480px;">
    <div class="gs-info-head">
      <h3>Σ Functions</h3>
      <button class="gs-info-close" onclick="closeModal()" aria-label="Close" title="Close">✕</button>
    </div>
    <div class="gs-info-body" style="padding-top:6px;">
      <input id="fnListSearch" placeholder="Search functions…" oninput="filterFunctionsList(this.value)" style="width:100%;padding:8px;border-radius:6px;border:1px solid var(--grid-line-strong); margin-bottom:10px; font-family:var(--font-mono); background:var(--paper); color:var(--ink);">
      <div id="fnListBody" class="fn-list-body">${rows}</div>
    </div>
  </div>`;
  back.classList.add('show');
  setTimeout(()=>{ const s=document.getElementById('fnListSearch'); if(s) s.focus(); }, 30);
}
function filterFunctionsList(q){
  const query=(q||'').trim().toUpperCase();
  document.querySelectorAll('#fnListBody .fn-list-item').forEach(el=>{
    const nameEl = el.querySelector('.fn-name');
    const name = nameEl ? nameEl.textContent : '';
    el.style.display = name.indexOf(query)!==-1 ? 'flex' : 'none';
  });
}
/* Inserts "FNNAME(" at the cursor of whichever formula input is currently
   being edited (top formula bar OR the in-cell editor) — mirrors how
   insertRefIntoFormula() keeps both inputs in sync. If nothing is being
   edited, nudges the person on how to start a formula first instead of
   silently doing nothing. */
function pickFunctionFromList(fn){
  const input = getFormulaEditingInput();
  if(input){
    const pos = input.selectionStart===null ? input.value.length : input.selectionStart;
    const val = input.value;
    const before = val.slice(0, pos), after = val.slice(pos);
    input.value = before + fn + '(' + after;
    const newPos = before.length + fn.length + 1;
    input.setSelectionRange(newPos, newPos);
    const fxInput = document.getElementById('formulaInput');
    const cellInp = document.querySelector('input.cell-input');
    if(input===cellInp && fxInput) fxInput.value = cellInp.value;
    if(input===fxInput && cellInp) cellInp.value = fxInput.value;
    input.focus();
    refreshSuggest();
  } else {
    toast('ℹ\ufe0f Click a cell and type = to start a formula, then use Σ to insert a function.');
  }
  closeModal();
}
let fxActiveIdx = -1;

/* Global refreshSuggest — called from both formula bar AND in-cell input */
function refreshSuggest(){
  // Read from whichever input is currently active
  const fxInput  = document.getElementById('formulaInput');
  const cellInp  = document.querySelector('input.cell-input');
  const source   = (document.activeElement === fxInput) ? fxInput
                 : (document.activeElement === cellInp)  ? cellInp
                 : fxInput; // fallback
  const val = source ? source.value : '';
  if(!val.startsWith('=')){ hideFxSuggest(); return; }
  const pos    = source.selectionStart===null ? val.length : source.selectionStart;
  const before = val.slice(1, pos); // strip leading '='
  // Find the last run of 1+ letters immediately before the cursor
  // (but not preceded by another letter so we skip ref tokens like A1)
  const m = /(?:^|[^A-Za-z$])([A-Za-z_][A-Za-z_]*)$/.exec(before)
         || /^([A-Za-z_]+)$/.exec(before);
  showFxSuggest(m ? m[1] : '');
}

function showFxSuggest(prefix){
  const box = document.getElementById('fxSuggest');
  if(!box) return;
  const p = (prefix||'').toUpperCase();
  const matches = p ? FX_SUGGEST_LIST.filter(f=> f.startsWith(p)).slice(0,9) : [];
  if(!matches.length){ box.classList.remove('open'); box.innerHTML=''; return; }
  box.innerHTML = matches.map(f=>{
    const [sig, desc] = FX_HINTS[f] || ['()', ''];
    return `<div class="fx-item" data-fx="${f}">
      <span class="fx-name">${f}</span>
      <span class="fx-sig">${f}${sig}</span>
      <span class="fx-desc">${desc}</span>
    </div>`;
  }).join('');
  fxActiveIdx = -1;
  box.classList.add('open');
  box.querySelectorAll('.fx-item').forEach(el=>{
    el.addEventListener('mousedown', (e)=>{ e.preventDefault(); }); // keep input focus
    el.addEventListener('click', ()=>{ applyFxSuggestion(el.getAttribute('data-fx')); });
  });
}
function hideFxSuggest(){ const box=document.getElementById('fxSuggest'); if(box){ box.classList.remove('open'); box.innerHTML=''; } fxActiveIdx=-1; }
function applyFxSuggestion(fn){
  /* Write into both the formula bar AND the in-cell input (whichever is active) */
  const fxInput = document.getElementById('formulaInput');
  const cellInp = document.querySelector('input.cell-input');
  function applyToInput(input){
    if(!input) return;
    const val = input.value;
    const pos = input.selectionStart===null ? val.length : input.selectionStart;
    const before = val.slice(0, pos);
    const m = /[A-Za-z_]+$/.exec(before);
    if(m){
      const start = pos - m[0].length;
      input.value = val.slice(0, start) + fn + '(' + val.slice(pos);
      const np = start + fn.length + 1;
      input.setSelectionRange(np, np);
    }
  }
  applyToInput(fxInput);
  if(cellInp) applyToInput(cellInp);
  hideFxSuggest();
  // Return focus to whichever was active
  if(cellInp && document.activeElement !== fxInput) cellInp.focus();
  else if(fxInput) fxInput.focus();
}
function fxHighlightNext(dir){
  const box=document.getElementById('fxSuggest');
  const items = box ? box.querySelectorAll('.fx-item') : [];
  if(!items.length) return;
  fxActiveIdx = (fxActiveIdx + dir + items.length) % items.length;
  items.forEach((el,i)=> el.classList.toggle('active', i===fxActiveIdx));
  const active = items[fxActiveIdx];
  if(active) active.scrollIntoView({block:'nearest'});
  return items[fxActiveIdx] ? items[fxActiveIdx].getAttribute('data-fx') : null;
}
function fxAcceptHighlighted(){
  const box=document.getElementById('fxSuggest');
  const items = box ? box.querySelectorAll('.fx-item') : [];
  if(!items.length) return null;
  const idx = fxActiveIdx>=0 ? fxActiveIdx : 0;
  const el = items[idx];
  if(el) el.classList.add('active');
  return el ? el.getAttribute('data-fx') : null;
}
function fxSuggestOpen(){ const box=document.getElementById('fxSuggest'); return !!(box && box.classList.contains('open')); }
function wireFormulaBar(){
  const input = document.getElementById('formulaInput');

  input.addEventListener('input', ()=>{ refreshSuggest(); refreshPickingCursor(); });
  input.addEventListener('keyup', (e)=>{
    if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) refreshSuggest();
  });
  input.addEventListener('blur', ()=>{ setTimeout(hideFxSuggest, 160); CTX._fxBarFocused = false; refreshPickingCursor(); });
  input.addEventListener('focus', ()=>{ CTX._fxBarFocused = true; CTX._pickRef = null; CTX._pickAnchor = null; refreshPickingCursor(); });

  input.onkeydown = (e)=>{
    if(fxSuggestOpen()){
      if(e.key==='ArrowDown'){ e.preventDefault(); fxHighlightNext(1); return; }
      if(e.key==='ArrowUp'){ e.preventDefault(); fxHighlightNext(-1); return; }
      if(e.key==='Enter' || e.key==='Tab'){
        const fn = fxAcceptHighlighted();
        if(fn){ e.preventDefault(); applyFxSuggestion(fn); return; }
      }
      if(e.key==='Escape'){ hideFxSuggest(); return; }
    }
    // While typing a formula, arrow keys pick/walk a cell reference (like
    // clicking a cell would) instead of just moving the text caret.
    if(tryArrowRefPick(e)) return;
    if(e.key==='Enter'){
      e.preventDefault();
      CTX._fxBarFocused = false;
      CTX._pickRef = null; CTX._pickAnchor = null;
      hideFxSuggest();
      commitActiveCellValue(input.value);
      moveActive(1,0);
      input.blur();
      refreshPickingCursor();
    } else if(e.key==='Escape'){
      CTX._fxBarFocused = false;
      CTX._pickRef = null; CTX._pickAnchor = null;
      hideFxSuggest();
      if(CTX && CTX.activeCell){
        const sheet = CTX.wb.activeSheet();
        const cell = sheet.cell(CTX.activeCell);
        input.value = cell.f || (cell.v===undefined?'':cell.v);
      }
      input.blur();
      refreshPickingCursor();
    } else if(e.key==='F4'){
      e.preventDefault();
      toggleAbsoluteRefAtCursor(input);
    }
  };
}
function finishCellEdit(commit){
  // Commits (or cancels) whatever is currently being typed into an in-cell
  // <input> — the counterpart to beginCellEdit(). Mirrors real Sheets/Excel:
  // Enter/Tab commit, Escape reverts to the value the cell had before editing.
  if(!CTX || !CTX.editingRef) return;
  const ref = CTX.editingRef;
  const td = document.querySelector(`table.grid td[data-ref="${ref}"]`);
  const inp = td ? td.querySelector('input.cell-input') : null;
  const raw = inp ? inp.value : CTX.editingOriginal;
  CTX.activeCell = ref;
  CTX.editingRef = null;
  CTX._pickRef = null; CTX._pickAnchor = null;
  refreshPickingCursor();
  if(commit){
    commitActiveCellValue(raw);
  } else {
    // Cancel: nothing changed in the model, just drop out of edit mode and
    // repaint so the <input> is replaced by the cell's real (unchanged) value.
    renderGridTable(CTX.wb.active);
    selectCell(ref);
  }
  const fxInput = document.getElementById('formulaInput');
  if(fxInput) fxInput.blur();
}
function commitActiveCellValue(raw){
  if(!CTX.activeCell) return;
  const sheet = CTX.wb.activeSheet();
  const cell = sheet.cell(CTX.activeCell);
  if(cell.locked){ toast('🔒 This range is protected from editing.'); return; }
  const val = sheet.validations[CTX.activeCell];
  if(val && val.type==='range'){
    const n=String(raw).startsWith('=') ? NaN : textToNumber(String(raw));
    if(n===null || isNaN(n) || n<val.min || n>val.max){ toast('⛔ Validation rule: only numbers '+val.min+'–'+val.max+' allowed here.'); return; }
  }
  if(val && val.type==='list'){
    if(raw!=='' && !val.options.map(o=>o.toLowerCase()).includes(String(raw).toLowerCase())){ toast('⛔ Please pick one of: '+val.options.join(', ')); return; }
  }
  pushUndo();
  // 15000, 15,000, ₹500 and 18% are numbers; a date such as 2026-01-31 stays readable text.
  let coerced = raw;
  if(typeof raw==='string' && !raw.startsWith('=') && !isoToDate(raw)){ const n=textToNumber(raw); if(n!==null) coerced=n; else if(/^(true|false)$/i.test(raw.trim())) coerced=/^true$/i.test(raw.trim()); }
  sheet.setRaw(CTX.activeCell, coerced);
  recalc(CTX.wb);
  renderGridTable(CTX.wb.active);
}
function moveActive(dr,dc,extend){
  if(!CTX.activeCell) return;
  const p = parseRef(CTX.activeCell);
  const nr = Math.min(CTX.wb.activeSheet().rows-1, Math.max(0,p.row+dr));
  const nc = Math.min(CTX.wb.activeSheet().cols-1, Math.max(0,p.col+dc));
  const target = makeRef(nc,nr);
  if(extend && CTX.sel){
    CTX.activeCell = target;
    CTX.sel.end = target;
    highlightSelection();
  } else {
    selectCell(target);
  }
}
let INTERNAL_CLIPBOARD = null;
document.addEventListener('keydown', (e)=>{
  if(!CTX) return;
  const activeEl = document.activeElement;
  if(activeEl===document.getElementById('formulaInput')) return;
  if(activeEl && activeEl.classList && activeEl.classList.contains('cell-input')) return; // handled by beginCellEdit's own listener
  
  const inChallenge = document.getElementById('view-challenge').classList.contains('active');
  const inSandbox = document.getElementById('view-sandbox').classList.contains('active');
  if(!inChallenge && !inSandbox) return;

  // Escape with no cell/formula-bar focused (those cases already returned
  // above) means the person wants OUT of the sheet entirely -- mirrors the
  // breadcrumb "← World Map" button so Escape always has somewhere to go.
  if(e.key==='Escape'){
    e.preventDefault();
    if(inChallenge){ showView('view-worldmap'); renderWorldMap(); }
    else { showView('view-home'); }
    return;
  }

  if(e.ctrlKey && e.key==='z'){ e.preventDefault(); doUndo(); return; }
  if(e.ctrlKey && e.key==='y'){ e.preventDefault(); doRedo(); return; }
  if(e.ctrlKey && e.key.toLowerCase()==='b'){ e.preventDefault(); toolbarFormat('bold'); return; }
  if(e.ctrlKey && e.key.toLowerCase()==='i'){ e.preventDefault(); toolbarFormat('italic'); return; }
  if(e.ctrlKey && e.key.toLowerCase()==='d'){ e.preventDefault(); toolbarFillDown(); return; }
  if(e.ctrlKey && e.key.toLowerCase()==='r'){ e.preventDefault(); toolbarFillRight(); return; }
  if(e.ctrlKey && e.shiftKey && e.key.toLowerCase()==='l'){ e.preventDefault(); toolbarFilterToggle(); return; } // real Sheets shortcut: Create/remove a filter
  
  if(e.ctrlKey && e.key.toLowerCase()==='c'){
    const range = getSelectionRange();
    if(range) {
      INTERNAL_CLIPBOARD = { type: 'copy', range, sheet: CTX.wb.active };
      toast('Copied range to internal clipboard');
    }
    return;
  }
  if(e.ctrlKey && e.key.toLowerCase()==='x'){
    const range = getSelectionRange();
    if(range) {
      INTERNAL_CLIPBOARD = { type: 'cut', range, sheet: CTX.wb.active };
      toast('Cut range to internal clipboard');
    }
    return;
  }
  if(e.ctrlKey && e.key.toLowerCase()==='v'){
    if(INTERNAL_CLIPBOARD && CTX.activeCell) doPaste(e.shiftKey);
    return;
  }
  if(e.ctrlKey && e.key.toLowerCase()==='a'){
    e.preventDefault();
    window.getSelection().removeAllRanges();
    CTX.sel = {start: makeRef(0,0), end: makeRef(CTX.wb.activeSheet().cols-1, CTX.wb.activeSheet().rows-1)};
    highlightSelection();
    return;
  }
  if(e.shiftKey && e.code==='Space'){
    e.preventDefault();
    const range = getSelectionRange();
    if(range){
      CTX.sel = {start: makeRef(0, range.r0), end: makeRef(CTX.wb.activeSheet().cols-1, range.r1)};
      highlightSelection();
    }
    return;
  }
  if(e.ctrlKey && e.code==='Space'){
    e.preventDefault();
    const range = getSelectionRange();
    if(range){
      CTX.sel = {start: makeRef(range.c0, 0), end: makeRef(range.c1, CTX.wb.activeSheet().rows-1)};
      highlightSelection();
    }
    return;
  }

  if(e.key==='ArrowDown' || e.key==='ArrowUp' || e.key==='ArrowLeft' || e.key==='ArrowRight'){
    e.preventDefault();
    const isDown  = e.key==='ArrowDown';
    const isUp    = e.key==='ArrowUp';
    const isLeft  = e.key==='ArrowLeft';
    const isRight = e.key==='ArrowRight';
    const dr = isDown?1:isUp?-1:0;
    const dc = isRight?1:isLeft?-1:0;
    if(e.ctrlKey){
      /* Ctrl+Arrow: jump to the edge of the current data block, like Excel.
         If the current cell has data, move until we find the last non-empty cell
         in that direction; if empty, move until we find the first non-empty cell. */
      const sheet = CTX.wb.activeSheet();
      const p = parseRef(CTX.activeCell);
      let r = p.row, c = p.col;
      const curEmpty = !sheet.cells[makeRef(c,r)] || (sheet.cells[makeRef(c,r)].v==='' && !sheet.cells[makeRef(c,r)].f);
      let nr = r+dr, nc = c+dc;
      if(curEmpty){
        // Jump forward to first non-empty
        while(nr>=0 && nr<sheet.rows && nc>=0 && nc<sheet.cols){
          if(sheet.cells[makeRef(nc,nr)] && (sheet.cells[makeRef(nc,nr)].v!=='' || sheet.cells[makeRef(nc,nr)].f)) break;
          nr+=dr; nc+=dc;
        }
      } else {
        // Jump to last non-empty in run, then step back if we overshot into empty
        while(nr>=0 && nr<sheet.rows && nc>=0 && nc<sheet.cols){
          if(!sheet.cells[makeRef(nc,nr)] || (sheet.cells[makeRef(nc,nr)].v==='' && !sheet.cells[makeRef(nc,nr)].f)) break;
          nr+=dr; nc+=dc;
        }
        // Step back one — we landed on the first empty after the block
        nr-=dr; nc-=dc;
      }
      nr = Math.max(0, Math.min(sheet.rows-1, nr));
      nc = Math.max(0, Math.min(sheet.cols-1, nc));
      const target = makeRef(nc, nr);
      if(e.shiftKey){
        CTX.activeCell = target;
        if(!CTX.sel) CTX.sel = {start:CTX.activeCell, end:CTX.activeCell};
        CTX.sel.end = target;
        highlightSelection();
      } else {
        selectCell(target);
      }
    } else {
      moveActive(dr, dc, e.shiftKey);
    }
    return;
  }
  if(!CTX.activeCell) return;
  if(e.key==='Enter' || e.key==='F2'){ e.preventDefault(); beginCellEdit(CTX.activeCell); return; }
  if(e.key==='Backspace' || e.key==='Delete'){
    e.preventDefault();
    const sheet = CTX.wb.activeSheet();
    if(sheet.isPivot){ toast('🔁 This is a pivot table — edit it from the sidebar, not the grid.'); return; }
    const range = getSelectionRange();
    if(range){
      pushUndo();
      for(let r=range.r0;r<=range.r1;r++) for(let c=range.c0;c<=range.c1;c++){
         const cell = sheet.cell(makeRef(c,r));
         if(!cell.locked){ cell.v=''; cell.f=null; }
      }
      recalc(CTX.wb); renderGridTable(CTX.wb.active);
    }
    return;
  }
  // Any other single printable character: start editing this cell and type
  // straight into it, replacing its current value — just like Google Sheets.
  if(e.key.length===1 && !e.ctrlKey && !e.metaKey && !e.altKey){
    e.preventDefault();
    beginCellEdit(CTX.activeCell, {replace:true, char:e.key});
  }
});

function doPaste(valuesOnly){
  const src = INTERNAL_CLIPBOARD;
  if(!src || !src.range) return;
  const sheet = CTX.wb.activeSheet();
  if(sheet.isPivot){ toast('🔁 This is a pivot table — edit it from the sidebar, not the grid.'); return; }
  const destPos = parseRef(CTX.activeCell);
  pushUndo();
  const srcSheet = CTX.wb.sheets[src.sheet];
  for(let r=src.range.r0; r<=src.range.r1; r++){
    for(let c=src.range.c0; c<=src.range.c1; c++){
      const srcCell = srcSheet.cells[makeRef(c,r)];
      const dr = r - src.range.r0;
      const dc = c - src.range.c0;
      const targetPos = {col:destPos.col+dc, row:destPos.row+dr};
      const targetCell = sheet.cell(makeRef(targetPos.col, targetPos.row));
      if(targetCell.locked) continue;
      targetCell.spillFrom=null;
      if(!srcCell) { targetCell.v=''; targetCell.f=null; continue; }
      if(valuesOnly){
         targetCell.v = srcCell._cache!==undefined ? srcCell._cache : srcCell.v; targetCell.f = null;
      } else {
         // A copied formula slides its relative references along; a cut formula keeps them.
         targetCell.v = srcCell.v;
         targetCell.f = srcCell.f && src.type!=='cut' ? translateFormulaRefs(srcCell.f, targetPos.row-r, targetPos.col-c) : srcCell.f;
         targetCell.fmt = JSON.parse(JSON.stringify(srcCell.fmt||{}));
      }
    }
  }
  if(src.type==='cut'){
    for(let r=src.range.r0; r<=src.range.r1; r++){
      for(let c=src.range.c0; c<=src.range.c1; c++){
        const cell = srcSheet.cell(makeRef(c,r));
        if(!cell.locked){ cell.v=''; cell.f=null; }
      }
    }
    INTERNAL_CLIPBOARD = null;
  }
  recalc(CTX.wb); renderGridTable(CTX.wb.active);
}

/* ---- Undo / redo (snapshot based, fine for small grids) ---- */
function snapshotWB(){
  const snap={};
  Object.entries(CTX.wb.sheets).forEach(([name,sheet])=>{
    snap[name] = JSON.parse(JSON.stringify(sheet.cells, (k,v)=> (k.startsWith('_')? undefined : v)));
  });
  return snap;
}
function pushUndo(){ CTX.undoStack.push(snapshotWB()); if(CTX.undoStack.length>40) CTX.undoStack.shift(); CTX.redoStack=[]; }
function doUndo(){
  if(!CTX || !CTX.undoStack.length) return;
  CTX.redoStack.push(snapshotWB());
  const snap = CTX.undoStack.pop();
  Object.entries(snap).forEach(([name,cells])=>{ CTX.wb.sheets[name].cells = cells; });
  recalc(CTX.wb); renderGridTable(CTX.wb.active);
}
function doRedo(){
  if(!CTX || !CTX.redoStack.length) return;
  CTX.undoStack.push(snapshotWB());
  const snap = CTX.redoStack.pop();
  Object.entries(snap).forEach(([name,cells])=>{ CTX.wb.sheets[name].cells = cells; });
  recalc(CTX.wb); renderGridTable(CTX.wb.active);
}

/* ---- Toolbar: formatting ---- */
function forEachSelected(fn){
  const range = getSelectionRange(); if(!range) return;
  const sheet = CTX.wb.activeSheet();
  for(let r=range.r0;r<=range.r1;r++) for(let c=range.c0;c<=range.c1;c++){ fn(sheet.cell(makeRef(c,r))); }
}
function toolbarFormat(kind){
  pushUndo();
  forEachSelected(cell=>{ cell.fmt[kind] = !cell.fmt[kind]; });
  renderGridTable(CTX.wb.active);
}
/* ---- Format Painter: real click-to-copy-formatting workflow, like
   Sheets/Excel — click the icon to “arm” it with the active cell's
   formatting, then click any cell to apply it (or press Escape to cancel). ---- */
let FORMAT_PAINTER = null;
function toolbarFormatPainter(){
  if(!CTX || !CTX.activeCell){ toast('Select a cell to copy formatting from first.'); return; }
  const sheet = CTX.wb.activeSheet();
  const cell = sheet.cells[CTX.activeCell];
  FORMAT_PAINTER = cell ? {...cell.fmt} : {};
  document.getElementById('gsm-root').classList.add('paint-mode');
  ['rb-format-painter','gs-format-painter'].forEach(id=>{ const el=document.getElementById(id); if(el) el.classList.add('active'); });
  toast('🖌 Format Painter armed — click a cell to apply the copied formatting (Esc to cancel).');
}
function cancelFormatPainter(){
  if(!FORMAT_PAINTER) return;
  FORMAT_PAINTER = null;
  const root = document.getElementById('gsm-root');
  if(root) root.classList.remove('paint-mode');
  ['rb-format-painter','gs-format-painter'].forEach(id=>{ const el=document.getElementById(id); if(el) el.classList.remove('active'); });
}
document.addEventListener('keydown', (e)=>{ if(e.key==='Escape' && FORMAT_PAINTER) cancelFormatPainter(); });

/* ---- Remove Duplicates: compares full rows across the selected range and
   deletes every repeat after the first occurrence, shifting rows up —
   the same outcome as Data > Remove duplicates in a real spreadsheet. ---- */
function toolbarRemoveDuplicates(){
  const range = getSelectionRange(); if(!range){ toast('♻ Select a range first.'); return; }
  const sheet = CTX.wb.activeSheet();
  if(sheet.isPivot){ toast('🔁 This is a pivot table — edit it from the sidebar, not the grid.'); return; }
  const seen = new Set(); const dupeRows = [];
  for(let r=range.r0; r<=range.r1; r++){
    const key = [];
    for(let c=range.c0; c<=range.c1; c++){
      const cell = sheet.cells[makeRef(c,r)];
      key.push(String(cell ? (cell._cache!==undefined?cell._cache:cell.v) : ''));
    }
    const k = key.join('\u0001');
    if(seen.has(k)) dupeRows.push(r); else seen.add(k);
  }
  if(!dupeRows.length){ toast('✅ No duplicate rows found in that range.'); return; }
  pushUndo();
  dupeRows.sort((a,b)=>b-a); // delete bottom-up so earlier row indices stay valid
  dupeRows.forEach(r=>{
    for(let rr=r+1; rr<sheet.rows; rr++){
      for(let c=0; c<sheet.cols; c++){
        const oldRef=makeRef(c,rr), newRef=makeRef(c,rr-1);
        if(sheet.cells[oldRef]){ sheet.cells[newRef]=sheet.cells[oldRef]; delete sheet.cells[oldRef]; }
        else delete sheet.cells[newRef];
      }
    }
    sheet.rows -= 1;
  });
  recalc(CTX.wb); renderGridTable(CTX.wb.active);
  toast('♻ Removed '+dupeRows.length+' duplicate row'+(dupeRows.length>1?'s':'')+'.');
}
function toolbarAlign(dir){ pushUndo(); forEachSelected(cell=>{ cell.fmt.align=dir; }); renderGridTable(CTX.wb.active); }
function toolbarFontColor(hex){ pushUndo(); forEachSelected(cell=>{ cell.fmt.color=hex; }); renderGridTable(CTX.wb.active); }
function toolbarFillColor(hex){ pushUndo(); forEachSelected(cell=>{ cell.fmt.bg=hex; }); renderGridTable(CTX.wb.active); }
function toolbarCurrency(){
  pushUndo();
  forEachSelected(cell=>{ cell.fmt.numFmt = cell.fmt.numFmt==='currency' ? null : 'currency'; });
  renderGridTable(CTX.wb.active);
}
function toolbarPercent(){
  pushUndo();
  forEachSelected(cell=>{ cell.fmt.numFmt = cell.fmt.numFmt==='percent' ? null : 'percent'; });
  renderGridTable(CTX.wb.active);
}
function toolbarScientific(){
  pushUndo();
  forEachSelected(cell=>{ cell.fmt.numFmt = cell.fmt.numFmt==='scientific' ? null : 'scientific'; });
  renderGridTable(CTX.wb.active);
}
function toolbarClearNumberFormat(){
  pushUndo();
  forEachSelected(cell=>{ cell.fmt.numFmt = null; delete cell.fmt.decimals; });
  renderGridTable(CTX.wb.active);
  toast('Number format cleared — back to Automatic.');
}
function toolbarInsertCheckbox(){
  pushUndo();
  forEachSelected(cell=>{
    cell.fmt.checkbox = true;
    if(cell.v!==true && cell.v!==false) cell.v = false;
    cell.f = null;
  });
  recalc(CTX.wb);
  renderGridTable(CTX.wb.active);
}
function toggleCheckboxCell(ref, event){
  if(event) event.stopPropagation();
  const sheet = CTX.wb.activeSheet();
  const cell = sheet.cell(ref);
  if(cell.locked){ toast('🔒 This range is protected from editing.'); return; }
  pushUndo();
  sheet.setRaw(ref, cell.v!==true);
  recalc(CTX.wb);
  renderGridTable(CTX.wb.active);
  selectCell(ref);
}
function commitDropdownCell(ref, value){
  const sheet = CTX.wb.activeSheet();
  const cell = sheet.cell(ref);
  if(cell.locked){ toast('🔒 This range is protected from editing.'); return; }
  pushUndo();
  sheet.setRaw(ref, value);
  recalc(CTX.wb);
  renderGridTable(CTX.wb.active);
  selectCell(ref);
}
/* ---- Borders: mirrors the real Sheets/Excel border-button behavior.
   'all'        -> every side of every cell in the selection.
   'inner'      -> only the shared lines between cells inside the selection (no outer edge).
   'horizontal' -> only the inner lines between rows.
   'vertical'   -> only the inner lines between columns.
   'outer'      -> only the sides that sit on the selection's perimeter.
   'top'/'bottom'/'left'/'right' -> that one side, only on the row/column
     that forms the selection's edge on that side (e.g. "bottom border"
     draws one line under the whole selection, not under every row).
   'none'       -> clears all borders in the selection.
   Line weight/dash/color come from BORDER_STYLE, set via the border-style
   and border-color pickers in the Borders dropdown (defaults: 2px solid black). ---- */
let BORDER_STYLE = {width:2, dash:'solid', color:'#000000'};
function toolbarBorder(mode){
  const range = getSelectionRange(); if(!range){ toast('⊞ Select a range first.'); return; }
  pushUndo();
  const sheet = CTX.wb.activeSheet();
  for(let r=range.r0; r<=range.r1; r++){
    for(let c=range.c0; c<=range.c1; c++){
      const cell = sheet.cell(makeRef(c,r));
      if(mode==='none'){ delete cell.fmt.border; continue; }
      const b = Object.assign({top:false,right:false,bottom:false,left:false}, cell.fmt.border||{});
      if(mode==='all'){ b.top=b.right=b.bottom=b.left=true; }
      else if(mode==='outer'){
        if(r===range.r0) b.top=true;
        if(r===range.r1) b.bottom=true;
        if(c===range.c0) b.left=true;
        if(c===range.c1) b.right=true;
      }
      else if(mode==='inner'){
        if(r>range.r0) b.top=true;
        if(c>range.c0) b.left=true;
      }
      else if(mode==='horizontal'){ if(r>range.r0) b.top=true; }
      else if(mode==='vertical'){ if(c>range.c0) b.left=true; }
      else if(mode==='top'    && r===range.r0) b.top=true;
      else if(mode==='bottom' && r===range.r1) b.bottom=true;
      else if(mode==='left'   && c===range.c0) b.left=true;
      else if(mode==='right'  && c===range.c1) b.right=true;
      b.width = BORDER_STYLE.width; b.dash = BORDER_STYLE.dash; b.color = BORDER_STYLE.color;
      cell.fmt.border = b;
    }
  }
  renderGridTable(CTX.wb.active);
}
/* ---- Borders dropdown: builds the little 18x18 line-icons used both on
   the toolbar button itself and inside the 2x5 grid of the open menu, so
   there's one source of truth for what each border type looks like. ---- */
function borderIconSVG(kind){
  const outerFaint = '<rect x="2" y="2" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2" opacity=".35"/>';
  const outerSolid = '<rect x="2" y="2" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"/>';
  const hLine = '<line x1="2" y1="9" x2="16" y2="9" stroke="currentColor" stroke-width="1.4"/>';
  const vLine = '<line x1="9" y1="2" x2="9" y2="16" stroke="currentColor" stroke-width="1.4"/>';
  const top = '<line x1="2" y1="2" x2="16" y2="2" stroke="currentColor" stroke-width="2"/>';
  const bottom = '<line x1="2" y1="16" x2="16" y2="16" stroke="currentColor" stroke-width="2"/>';
  const left = '<line x1="2" y1="2" x2="2" y2="16" stroke="currentColor" stroke-width="2"/>';
  const right = '<line x1="16" y1="2" x2="16" y2="16" stroke="currentColor" stroke-width="2"/>';
  let inner='';
  switch(kind){
    case 'all': inner = outerSolid+hLine+vLine; break;
    case 'inner': inner = outerFaint+hLine+vLine; break;
    case 'horizontal': inner = outerFaint+hLine; break;
    case 'vertical': inner = outerFaint+vLine; break;
    case 'outer': inner = outerSolid; break;
    case 'left': inner = outerFaint+left; break;
    case 'top': inner = outerFaint+top; break;
    case 'right': inner = outerFaint+right; break;
    case 'bottom': inner = outerFaint+bottom; break;
    default: inner = outerFaint; break; // 'none'
  }
  return `<svg viewBox="0 0 18 18" width="16" height="16" fill="none">${inner}</svg>`;
}
function toggleBorderMenu(e){
  if(e) e.stopPropagation();
  const menu = document.getElementById('gsBorderMenu'); if(!menu) return;
  const wasOpen = menu.classList.contains('open');
  document.querySelectorAll('#gsm-root .gs-border-menu.open, #gsm-root .gs-border-style-dd.open').forEach(m=>m.classList.remove('open'));
  if(!wasOpen) menu.classList.add('open');
}
function toggleBorderStyleMenu(e){
  if(e) e.stopPropagation();
  const dd = document.getElementById('gsBorderStyleMenu'); if(dd) dd.classList.toggle('open');
}
function setBorderStyle(width, dash){
  BORDER_STYLE.width = width; BORDER_STYLE.dash = dash;
  const dd = document.getElementById('gsBorderStyleMenu'); if(dd) dd.classList.remove('open');
  const prev = document.getElementById('gsBorderStylePreview');
  if(prev){
    prev.setAttribute('stroke-width', width);
    if(dash==='dashed') prev.setAttribute('stroke-dasharray','6 4');
    else if(dash==='dotted') prev.setAttribute('stroke-dasharray','1 4');
    else prev.removeAttribute('stroke-dasharray');
  }
}
function setBorderColor(hex){
  BORDER_STYLE.color = hex;
  const bar = document.getElementById('gsBorderColorBar'); if(bar) bar.style.background = hex;
}
function applyBorderFromMenu(mode){
  toolbarBorder(mode);
  const menu = document.getElementById('gsBorderMenu'); if(menu) menu.classList.remove('open');
}
if(!window.__gsBorderMenuOutsideClickWired){
  window.__gsBorderMenuOutsideClickWired = true;
  document.addEventListener('click', ()=>{
    document.querySelectorAll('#gsm-root .gs-border-menu.open, #gsm-root .gs-border-style-dd.open').forEach(m=>m.classList.remove('open'));
  });
}
/* ---- Zoom: real Sheets/Excel-style zoom, scaling just the grid so
   headers/formula bar/toolbar stay full size while the working area
   shrinks or grows. Uses the CSS `zoom` property (Chrome/Edge/Safari);
   browsers without support simply keep the grid at 100%. ---- */
function toolbarZoom(pct){
  const wrap = document.getElementById('gridScrollWrap');
  if(wrap) wrap.style.zoom = (parseInt(pct,10)/100);
}
function toolbarDecimal(delta){
  pushUndo();
  forEachSelected(cell=>{
    const cur = cell.fmt.decimals || 0;
    cell.fmt.decimals = Math.max(0, Math.min(10, cur + delta));
  });
  renderGridTable(CTX.wb.active);
}
function toolbarWrap(){
  pushUndo();
  forEachSelected(cell=>{ cell.fmt.wrap = !cell.fmt.wrap; });
  renderGridTable(CTX.wb.active);
}

function toolbarFontFamily(family){
  pushUndo();
  forEachSelected(cell=>{ cell.fmt.fontFamily=family; });
  renderGridTable(CTX.wb.active);
}
function toolbarFontSize(size){
  pushUndo();
  forEachSelected(cell=>{ cell.fmt.fontSize=parseInt(size); });
  renderGridTable(CTX.wb.active);
}
function toolbarMerge(){
  const range = getSelectionRange();
  if(!range){ toast('Select a range to merge.'); return; }
  if(range.r0===range.r1 && range.c0===range.c1){ toast('Select more than one cell to merge.'); return; }
  pushUndo();
  const sheet = CTX.wb.activeSheet();
  const anchorRef = makeRef(range.c0, range.r0);
  const anchorCell = sheet.cell(anchorRef);
  anchorCell.fmt.mergeSpan = {rows: range.r1-range.r0+1, cols: range.c1-range.c0+1};
  // Clear the other cells in the range
  for(let r=range.r0; r<=range.r1; r++){
    for(let c=range.c0; c<=range.c1; c++){
      if(r===range.r0 && c===range.c0) continue;
      delete sheet.cells[makeRef(c,r)];
    }
  }
  renderGridTable(CTX.wb.active);
  toast('Cells merged.');
}
function toolbarFillDown(){
  const sheet = CTX.wb.activeSheet();
  if(sheet.isPivot){ toast('🔁 This is a pivot table — edit it from the sidebar, not the grid.'); return; }
  const range = getSelectionRange();
  if(!range || range.r0===range.r1){ toast('Select multiple rows to fill down.'); return; }
  pushUndo();
  for(let c=range.c0; c<=range.c1; c++){
    const srcCell = sheet.cells[makeRef(c, range.r0)];
    for(let r=range.r0+1; r<=range.r1; r++){
      const dstRef = makeRef(c, r);
      if(srcCell){
        const dr = r - range.r0, dc = 0;
        const newF = srcCell.f ? translateFormulaRefs(srcCell.f, dr, dc) : null;
        sheet.cells[dstRef] = {v: srcCell.v, f: newF, fmt: Object.assign({}, srcCell.fmt||{})};
      } else {
        delete sheet.cells[dstRef];
      }
    }
  }
  recalc(CTX.wb); renderGridTable(CTX.wb.active);
  toast('Filled down.');
}
function toolbarFillRight(){
  const sheet = CTX.wb.activeSheet();
  if(sheet.isPivot){ toast('🔁 This is a pivot table — edit it from the sidebar, not the grid.'); return; }
  const range = getSelectionRange();
  if(!range || range.c0===range.c1){ toast('Select multiple columns to fill right.'); return; }
  pushUndo();
  for(let r=range.r0; r<=range.r1; r++){
    const srcCell = sheet.cells[makeRef(range.c0, r)];
    for(let c=range.c0+1; c<=range.c1; c++){
      const dstRef = makeRef(c, r);
      if(srcCell){
        const dr = 0, dc = c - range.c0;
        const newF = srcCell.f ? translateFormulaRefs(srcCell.f, dr, dc) : null;
        sheet.cells[dstRef] = {v: srcCell.v, f: newF, fmt: Object.assign({}, srcCell.fmt||{})};
      } else {
        delete sheet.cells[dstRef];
      }
    }
  }
  recalc(CTX.wb); renderGridTable(CTX.wb.active);
  toast('Filled right.');
}
function toolbarSort(dir){
  const sheet=CTX.wb.activeSheet();
  if(sheet.isPivot){ toast('🔁 This is a pivot table — sort it from the sidebar, not the grid.'); return; }
  const range=getSelectionRange(); if(!range){ toast('Select the range to sort first.'); return; }
  pushUndo();
  const rows=[];
  for(let r=range.r0;r<=range.r1;r++){
    const row=[]; for(let c=range.c0;c<=range.c1;c++){ const cell=sheet.cells[makeRef(c,r)]; row.push(cell?{v:cell.v,f:cell.f}:{v:'',f:null}); }
    rows.push(row);
  }
  const sortColRel = range.c1-range.c0; // sort by last column in selection by default
  // A heading above numbers stays at the top.
  const header = rows.length>2 && typeof rows[0][sortColRel].v==='string' && typeof rows[1][sortColRel].v==='number' ? rows.shift() : null;
  rows.sort((a,b)=>{
    const av=a[sortColRel].v, bv=b[sortColRel].v;
    const an=parseFloat(av), bn=parseFloat(bv);
    let cmp;
    if(!isNaN(an) && !isNaN(bn)) cmp = an-bn; else cmp = String(av).localeCompare(String(bv));
    return dir==='asc' ? cmp : -cmp;
  });
  if(header) rows.unshift(header);
  rows.forEach((row,ri)=>{ row.forEach((val,ci)=>{ const ref=makeRef(range.c0+ci, range.r0+ri); sheet.setRaw(ref, val.f || val.v); }); });
  recalc(CTX.wb); renderGridTable(CTX.wb.active);
  CTX.actionLog = CTX.actionLog||[]; CTX.actionLog.push({type:'sort', col:colToLetter(range.c0+sortColRel), dir});
  toast('Sorted '+ (dir==='asc'?'A→Z':'Z→A'));
}

/* ---- Toolbar: filter (matches real Sheets "Create a filter" + per-column dropdown) ---- */
function toolbarFilterToggle(){
  const sheet=CTX.wb.activeSheet();
  if(sheet.filterActive){
    // Turning the filter view off removes all column filters too, same as
    // real Sheets removing a filter view.
    sheet.filterActive=false;
    sheet.filters={};
    closeFilterDropdown();
    toast('Filter turned off.');
  } else {
    if(!filterableColSet(sheet).size){ toast('No data to filter yet.'); return; }
    sheet.filterActive=true;
    toast('Filter on — click a column’s ▾ icon to narrow it down.');
  }
  renderGridTable(CTX.wb.active);
}
function distinctColumnValues(sheet, colLetter){
  // Row 0 is treated as the header everywhere in this app (pivot source
  // rows, etc.), so it's excluded from the list of filterable values.
  const ci=letterToCol(colLetter);
  const set={}; const order=[];
  for(let r=1;r<sheet.rows;r++){
    const c=sheet.cells[makeRef(ci,r)];
    const v=c ? (c._cache!==undefined?c._cache:c.v) : '';
    if(v===''||v==null) continue;
    const s=String(v);
    if(!(s in set)){ set[s]=1; order.push(s); }
  }
  return order;
}

/* -- Per-column filter dropdown: sort shortcuts + search + checkbox list -- */
let FX_FILTER_STATE = null; // {col, all:[...], checked:Set, search:''}
function openFilterDropdown(colLetter, anchorEl){
  const sheet = CTX.wb.activeSheet();
  closeFilterDropdown();
  const all = distinctColumnValues(sheet, colLetter);
  if(!all.length){ toast('No values found in column '+colLetter+'.'); return; }
  const existing = sheet.filters[colLetter];
  const checked = new Set(existing ? existing.selected : all);
  FX_FILTER_STATE = { col: colLetter, all, checked, search: '' };
  const panel = getOrCreateFilterDropdownEl();
  panel.innerHTML = filterDropdownHTML();
  positionFilterDropdown(panel, anchorEl);
  panel.classList.add('open');
  const searchInput = panel.querySelector('.filter-search-input');
  if(searchInput) searchInput.focus();
  setTimeout(()=>{ document.addEventListener('mousedown', onFilterDropdownOutsideClick); }, 0);
}
function getOrCreateFilterDropdownEl(){
  let el = document.getElementById('filterDropdownPanel');
  if(!el){
    el = document.createElement('div');
    el.id = 'filterDropdownPanel';
    el.className = 'filter-dropdown';
    (document.getElementById('gsm-root') || document.body).appendChild(el);
  }
  return el;
}
function positionFilterDropdown(panel, anchorEl){
  if(!anchorEl){ panel.style.top='120px'; panel.style.left='120px'; return; }
  const r = anchorEl.getBoundingClientRect();
  panel.style.top = Math.round(r.bottom + 4) + 'px';
  let left = Math.round(r.left);
  const maxLeft = window.innerWidth - 260;
  if(left > maxLeft) left = Math.max(8, maxLeft);
  panel.style.left = left + 'px';
}
function filterDropdownHTML(){
  const st = FX_FILTER_STATE;
  const term = st.search.toLowerCase();
  const visible = st.all.filter(v => v.toLowerCase().includes(term));
  const rows = visible.map(v => `
    <label class="filter-check-row">
      <input type="checkbox" onchange="toggleFilterValue(${jsAttrStr(v)}, this.checked)" ${st.checked.has(v)?'checked':''}>
      <span>${escapeHtml(v)}</span>
    </label>`).join('') || `<div style="padding:10px; font-size:12px; color:color-mix(in srgb, var(--ink) 74%, transparent);">No matches.</div>`;
  return `
    <div class="filter-dropdown-sec">
      <button class="btn btn-ghost btn-sm" style="width:100%; justify-content:flex-start;" onclick="sortFromFilterDropdown('asc')">↑ Sort A→Z</button>
      <button class="btn btn-ghost btn-sm" style="width:100%; justify-content:flex-start;" onclick="sortFromFilterDropdown('desc')">↓ Sort Z→A</button>
    </div>
    <div class="filter-dropdown-sec">
      <input class="filter-search-input" type="text" placeholder="Search values" value="${escapeHtml(st.search)}" oninput="filterDropdownSearch(this.value)">
    </div>
    <div class="filter-dropdown-sec" style="display:flex; gap:10px; font-size:12px;">
      <a href="#" onclick="event.preventDefault(); selectAllFilterValues()">Select all</a>
      <a href="#" onclick="event.preventDefault(); clearAllFilterValues()">Clear</a>
    </div>
    <div class="filter-check-list">${rows}</div>
    <div class="filter-dropdown-sec" style="display:flex; gap:8px; justify-content:flex-end;">
      <button class="btn btn-ghost btn-sm" onclick="closeFilterDropdown()">Cancel</button>
      <button class="btn btn-blue btn-sm" onclick="applyFilterDropdown()">OK</button>
    </div>`;
}
function refreshFilterDropdownList(){
  const panel = document.getElementById('filterDropdownPanel');
  if(!panel || !FX_FILTER_STATE) return;
  const list = panel.querySelector('.filter-check-list');
  const st = FX_FILTER_STATE;
  const term = st.search.toLowerCase();
  const visible = st.all.filter(v => v.toLowerCase().includes(term));
  list.innerHTML = visible.map(v => `
    <label class="filter-check-row">
      <input type="checkbox" onchange="toggleFilterValue(${jsAttrStr(v)}, this.checked)" ${st.checked.has(v)?'checked':''}>
      <span>${escapeHtml(v)}</span>
    </label>`).join('') || `<div style="padding:10px; font-size:12px; color:color-mix(in srgb, var(--ink) 74%, transparent);">No matches.</div>`;
}
window.toggleFilterValue = function(v, isChecked){
  if(!FX_FILTER_STATE) return;
  if(isChecked) FX_FILTER_STATE.checked.add(v); else FX_FILTER_STATE.checked.delete(v);
};
window.filterDropdownSearch = function(term){
  if(!FX_FILTER_STATE) return;
  FX_FILTER_STATE.search = term;
  refreshFilterDropdownList();
};
window.selectAllFilterValues = function(){
  if(!FX_FILTER_STATE) return;
  FX_FILTER_STATE.all.forEach(v=>FX_FILTER_STATE.checked.add(v));
  refreshFilterDropdownList();
};
window.clearAllFilterValues = function(){
  if(!FX_FILTER_STATE) return;
  FX_FILTER_STATE.checked.clear();
  refreshFilterDropdownList();
};
window.sortFromFilterDropdown = function(dir){
  if(!FX_FILTER_STATE) return;
  const sheet = CTX.wb.activeSheet();
  const ci = letterToCol(FX_FILTER_STATE.col);
  const maxCol = Math.max(0, filterableColSet(sheet).size - 1);
  let lastDataRow = 0;
  for(let r=1;r<sheet.rows;r++){
    const hasAny = Array.from({length:maxCol+1}, (_,c)=>sheet.cells[makeRef(c,r)]).some(c=>c && c.v!=='' && c.v!=null);
    if(hasAny) lastDataRow = r;
  }
  if(lastDataRow>=1){
    sortRangeByColumn(sheet, {c0:0, c1:maxCol, r0:1, r1:lastDataRow}, ci, dir);
    recalc(CTX.wb);
  }
  closeFilterDropdown();
  renderGridTable(CTX.wb.active);
  toast('Sorted '+(dir==='asc'?'A→Z':'Z→A')+' by column '+FX_FILTER_STATE.col+'.');
};
function sortRangeByColumn(sheet, range, sortCol, dir){
  const rows=[];
  for(let r=range.r0;r<=range.r1;r++){
    const row=[]; for(let c=range.c0;c<=range.c1;c++){ const cell=sheet.cells[makeRef(c,r)]; row.push(cell?{v:cell.v,f:cell.f}:{v:'',f:null}); }
    rows.push(row);
  }
  const sortColRel = sortCol-range.c0;
  rows.sort((a,b)=>{
    const av=a[sortColRel].v, bv=b[sortColRel].v;
    const an=parseFloat(av), bn=parseFloat(bv);
    let cmp;
    if(!isNaN(an) && !isNaN(bn)) cmp = an-bn; else cmp = String(av).localeCompare(String(bv));
    return dir==='asc' ? cmp : -cmp;
  });
  rows.forEach((row,ri)=>{ row.forEach((val,ci)=>{ const ref=makeRef(range.c0+ci, range.r0+ri); sheet.setRaw(ref, val.f || val.v); }); });
}
window.applyFilterDropdown = function(){
  if(!FX_FILTER_STATE) return;
  const sheet = CTX.wb.activeSheet();
  const { col, all, checked } = FX_FILTER_STATE;
  if(checked.size >= all.length){
    delete sheet.filters[col]; // everything shown -> no restriction, same as real Sheets
  } else {
    sheet.filters[col] = { selected: all.filter(v=>checked.has(v)) };
  }
  closeFilterDropdown();
  renderGridTable(CTX.wb.active);
  const f = sheet.filters[col];
  toast(f ? 'Filter applied to column '+col+'.' : 'Column '+col+' filter cleared.');
};
function closeFilterDropdown(){
  const panel = document.getElementById('filterDropdownPanel');
  if(panel){ panel.classList.remove('open'); panel.innerHTML=''; }
  FX_FILTER_STATE = null;
  document.removeEventListener('mousedown', onFilterDropdownOutsideClick);
}
function onFilterDropdownOutsideClick(e){
  const panel = document.getElementById('filterDropdownPanel');
  if(panel && !panel.contains(e.target) && !e.target.closest('.filter-icon')) closeFilterDropdown();
}
function clearColumnFilter(col){
  const sheet = CTX.wb.activeSheet();
  if(sheet.filters) delete sheet.filters[col];
  renderGridTable(CTX.wb.active);
  toast('Filter cleared on column '+col+'.');
}
function renderFilterChips(sheet){
  const host=document.getElementById('filterChipHost');
  if(!host) return;
  if(!sheet.filterActive || !sheet.filters || !Object.keys(sheet.filters).length){ host.innerHTML=''; return; }
  const chips = Object.keys(sheet.filters).map(col=>{
    const f = sheet.filters[col];
    const label = f.selected.length===1 ? `= "${escapeHtml(f.selected[0])}"` : `${f.selected.length} values`;
    return `<span class="badge-pill" style="margin:8px 6px 0 0; padding:5px 12px;">▽ <b>${col}</b> ${label} <button type="button" class="btn btn-ghost" style="padding:1px 8px; margin-left:4px;" onclick="clearColumnFilter('${col}')">✕</button></span>`;
  }).join('');
  host.innerHTML = chips + `<span class="btn btn-ghost" style="margin:8px 0 0 0; padding:5px 10px; font-size:12px; cursor:pointer;" onclick="clearFilter()">Clear all filters</span>`;
}
function clearFilter(){
  const s=CTX.wb.activeSheet();
  if(!s) return;
  s.filters={};
  closeFilterDropdown();
  renderGridTable(CTX.wb.active);
  toast('All filters cleared.');
}

/* ---- Toolbar: conditional formatting ---- */
/** The colour of the last rule that fits. It is worked out on every repaint, so it follows the data. */
function conditionalColor(sheet, r, c, value){
  if(!isNumeric(value)) return '';
  const rule=sheet.condRules.filter(x=> r>=x.r0 && r<=x.r1 && c>=x.c0 && c<=x.c1 && matchCriterion(value, x.op+x.value)).pop();
  return rule ? rule.bg : '';
}
function toolbarCondFormat(){
  const range=getSelectionRange(); if(!range){ toast('Select a range first.'); return; }
  openModal('Conditional formatting', `
    <p style="font-size:13px;">If value <select id="modalOp"><option value=">">&gt;</option><option value="<">&lt;</option><option value=">=">&ge;</option><option value="<=">&le;</option><option value="=">=</option></select>
    <input id="modalVal" type="number" style="width:90px;padding:6px;border-radius:8px;border:1px solid var(--grid-line-strong);"> then colour:
    <input id="modalColor" type="color" value="#1c8a5c"></p>
  `, ()=>{
    const op=document.getElementById('modalOp').value;
    const val=parseFloat(document.getElementById('modalVal').value);
    const color=document.getElementById('modalColor').value;
    const sheet=CTX.wb.activeSheet();
    if(isNaN(val)){ toast('Type a number for the rule.'); return; }
    sheet.condRules.push({r0:range.r0,r1:range.r1,c0:range.c0,c1:range.c1, op, value:val, bg:color, color:approxColorName(color)});
    renderGridTable(CTX.wb.active);
    toast('Conditional rule applied.');
  });
}
function approxColorName(hex){
  const c=hex.toLowerCase();
  if(c.includes('1c8a5c')|| c.startsWith('#0')||c.startsWith('#1')||c.startsWith('#2')) return 'green';
  return 'custom';
}

/* ---- Toolbar: data validation ---- */
function toolbarValidation(){
  const range=getSelectionRange(); if(!range){ toast('Select a range first.'); return; }
  openModal('Data validation', `
    <p style="font-size:13px;">Rule type:</p>
    <select id="modalType" style="width:100%;padding:8px;margin-bottom:10px;border-radius:8px;">
      <option value="list">Dropdown list of items</option>
      <option value="range">Number between…</option>
    </select>
    <div id="modalDyn"></div>
  `, ()=>{
    const type=document.getElementById('modalType').value;
    const sheet=CTX.wb.activeSheet();
    if(type==='list'){
      const opts=(document.getElementById('modalOpts').value||'').split(',').map(s=>s.trim()).filter(Boolean);
      for(let r=range.r0;r<=range.r1;r++) for(let c=range.c0;c<=range.c1;c++) sheet.validations[makeRef(c,r)]={type:'list', options:opts};
      toast('Dropdown validation set: '+opts.join(', '));
    } else {
      const min=parseFloat(document.getElementById('modalMin').value), max=parseFloat(document.getElementById('modalMax').value);
      for(let r=range.r0;r<=range.r1;r++) for(let c=range.c0;c<=range.c1;c++) sheet.validations[makeRef(c,r)]={type:'range', min, max};
      toast('Number range validation set: '+min+'–'+max);
    }
    CTX.validationRange = range;
    renderGridTable(CTX.wb.active);
  });
  const dyn=document.getElementById('modalDyn');
  function renderDyn(){
    dyn.innerHTML = document.getElementById('modalType').value==='list'
      ? `<input id="modalOpts" placeholder="e.g. Sales, Marketing, Finance, HR" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--grid-line-strong);">`
      : `<input id="modalMin" type="number" placeholder="min" style="width:48%;padding:8px;margin-right:4%;border-radius:8px;border:1px solid var(--grid-line-strong);"><input id="modalMax" type="number" placeholder="max" style="width:48%;padding:8px;border-radius:8px;border:1px solid var(--grid-line-strong);">`;
  }
  document.getElementById('modalType').onchange = renderDyn;
  renderDyn();
}

/* ---- Toolbar: find & replace ---- */
function toolbarFindReplace(){
  openModal('Find and replace', `
    <input id="modalFind" placeholder="Find" style="width:100%;padding:8px;margin-bottom:8px;border-radius:8px;border:1px solid var(--grid-line-strong);">
    <input id="modalReplace" placeholder="Replace with" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--grid-line-strong);">
  `, ()=>{
    const find=document.getElementById('modalFind').value, repl=document.getElementById('modalReplace').value;
    const sheet=CTX.wb.activeSheet();
    pushUndo();
    Object.values(sheet.cells).forEach(cell=>{
      if(cell.f && cell.f.includes(find)) cell.f = cell.f.split(find).join(repl);
      else if(typeof cell.v==='string' && cell.v.includes(find)) cell.v = cell.v.split(find).join(repl);
    });
    recalc(CTX.wb); renderGridTable(CTX.wb.active);
    CTX.actionLog = CTX.actionLog||[]; CTX.actionLog.push({type:'findreplace', find, repl});
    toast('Replaced "'+find+'" with "'+repl+'"');
  });
}

/* ---- Toolbar: freeze rows/columns (View > Freeze) ----
   Mirrors real Sheets/Excel's freeze picker: choose how many leading rows
   and/or columns stay put while the rest of the grid scrolls. Purely a
   display concern — recalculates nothing, just re-renders with the new
   freeze counts stored on the sheet. */
function toolbarFreeze(){
  if(!CTX || !CTX.wb) return;
  const sheet = CTX.wb.activeSheet();
  openModal('Freeze rows &amp; columns', `
    <label style="font-size:12.5px; font-weight:600; display:block; margin-bottom:4px;">Frozen rows (from the top)</label>
    <select id="modalFreezeRows" style="width:100%;padding:8px;border-radius:8px;margin-bottom:10px;border:1px solid var(--grid-line-strong);">
      <option value="0">No frozen rows</option>
      <option value="1">1 row</option>
      <option value="2">2 rows</option>
      <option value="3">3 rows</option>
    </select>
    <label style="font-size:12.5px; font-weight:600; display:block; margin-bottom:4px;">Frozen columns (from the left)</label>
    <select id="modalFreezeCols" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--grid-line-strong);">
      <option value="0">No frozen columns</option>
      <option value="1">1 column</option>
      <option value="2">2 columns</option>
      <option value="3">3 columns</option>
    </select>
  `, ()=>{
    sheet.freezeRows = parseInt(document.getElementById('modalFreezeRows').value,10)||0;
    sheet.freezeCols = parseInt(document.getElementById('modalFreezeCols').value,10)||0;
    renderGridTable(CTX.wb.active);
    toast(sheet.freezeRows||sheet.freezeCols ? '🧊 Panes frozen' : '🧊 Panes unfrozen');
  });
  document.getElementById('modalFreezeRows').value = String(sheet.freezeRows||0);
  document.getElementById('modalFreezeCols').value = String(sheet.freezeCols||0);
}
/* ---- Toolbar: show formulas (View > Show formulas, Ctrl+`) ---- */
function toolbarToggleShowFormulas(){
  if(!CTX || !CTX.wb) return;
  const sheet = CTX.wb.activeSheet();
  sheet.showFormulas = !sheet.showFormulas;
  renderGridTable(CTX.wb.active);
  toast(sheet.showFormulas ? 'Σ Showing formulas' : 'Σ Showing values');
}

/* ---- Toolbar: comment ---- */
function toolbarComment(){
  if(!CTX.activeCell){ toast('Select a cell first.'); return; }
  openModal('Add comment to '+CTX.activeCell, `
    <textarea id="modalComment" rows="3" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--grid-line-strong);" placeholder="Leave a note for a teammate…"></textarea>
  `, ()=>{
    const sheet=CTX.wb.activeSheet();
    sheet.cell(CTX.activeCell).comment = document.getElementById('modalComment').value;
    renderGridTable(CTX.wb.active);
    toast('💬 Comment added to '+CTX.activeCell);
  });
}

/* ---- Toolbar: protect range ---- */
function toolbarProtect(){
  const range=getSelectionRange(); if(!range){ toast('Select a range first.'); return; }
  const sheet=CTX.wb.activeSheet();
  pushUndo();
  for(let r=range.r0;r<=range.r1;r++) for(let c=range.c0;c<=range.c1;c++) sheet.cell(makeRef(c,r)).locked=true;
  renderGridTable(CTX.wb.active);
  toast('🔒 Range protected: '+makeRef(range.c0,range.r0)+':'+makeRef(range.c1,range.r1));
}

/* ==========================================================
   PIVOT TABLES — full engine (Rows × Columns × Values × Filters)
   Mirrors real Google Sheets pivot tables:
     - Rows: one or more group-by fields (with subgroup labels)
     - Columns: optional second group-by dimension → true cross-tab
     - Values: multiple fields, EACH with its own aggregation
               (SUM/COUNT/AVERAGE/MIN/MAX) — e.g. "SUM of Sales" and
               "AVERAGE of Sales" can both exist at once, like real Sheets.
     - Filters: multi-value checkbox filters (same UX as the sheet's
               own column filter), any number of them, AND-combined.
     - Grand totals: row + column, computed from the *raw* pooled
               values per cell so AVERAGE/MIN/MAX stay mathematically
               correct (never "average of averages").
     - Sort: by row label or by any value field, asc/desc.
   ========================================================== */
function sourceColLabel(sheet, colLetter){
  const ci = letterToCol(colLetter);
  const cell = sheet.cells[makeRef(ci,0)];
  const header = cell ? (cell._cache!==undefined?cell._cache:cell.v) : '';
  return (header!==''&&header!=null) ? String(header) : colLetter;
}
function suggestPivotCols(sheet){
  let groupCol='A', valCol='A', bestVal=null, bestValN=-1, bestGrp=null, bestGrpN=-1;
  for(let c=0;c<sheet.cols;c++){
    let numeric=0, text=0;
    for(let r=1;r<sheet.rows;r++){
      const cell=sheet.cells[makeRef(c,r)];
      if(!cell) continue;
      const v=cell._cache!==undefined?cell._cache:cell.v;
      if(typeof v==='number') numeric++;
      else if(v!==''&&v!=null) text++;
    }
    if(numeric>bestValN){ bestValN=numeric; bestVal=c; }
    if(text>bestGrpN){ bestGrpN=text; bestGrp=c; }
  }
  if(bestVal!=null) valCol=colToLetter(bestVal);
  if(bestGrp!=null) groupCol=colToLetter(bestGrp);
  return {groupCol, valCol};
}
function toolbarPivot(){
  const sourceName = CTX.wb.active;
  const sourceSheet = CTX.wb.sheets[sourceName];
  if(sourceSheet.isPivot) { toast('Already in a pivot table.'); return; }

  let n = 1, name = 'Pivot Table ' + n;
  while(CTX.wb.sheets[name]){ n++; name = 'Pivot Table ' + n; }

  CTX.wb.add(name, 26, 200);
  const sheet = CTX.wb.sheets[name];
  sheet.isPivot = true;
  sheet.pivotSource = sourceName;
  // Real Sheets/Excel don't drop you on a blank pivot — they take a guess at
  // a sensible starting Row + Value field so there's something live on screen
  // immediately. suggestPivotCols() already existed for this but was never
  // wired up, so pivots always opened empty. Wire it up here.
  const suggestion = suggestPivotCols(sourceSheet);
  sheet.pivotConfig = {
    rowCols: [suggestion.groupCol],       // column letters — row group-by
    colCols: [],       // column letters — optional column group-by (cross-tab)
    valFields: [{col: suggestion.valCol, agg:'sum', showAs:'raw', label:'', decimals:null}],
    filters: [],       // [{col, values:[...]}] — multi-value AND filters
    showGrandTotal: true,
    sortBy: 'none',    // 'none' | 'label' | valueFieldIndex (number)
    sortDir: 'asc'
  };
  sheet.pivotFilterEdit = null; // which filter column (if any) is expanded in the sidebar

  switchActiveSheet(name);
  refreshPivot();
  toast('🔁 Pivot Table created with a suggested starting layout — tweak it in the sidebar.');
}

/* ---- Sidebar UI ---- */
function renderPivotSidebar(sheet) {
  const side = document.getElementById('pivotSidebarHost');
  if(!side) return;
  const sourceSheet = CTX.wb.sheets[sheet.pivotSource];
  if(!sourceSheet) return;
  const cfg = sheet.pivotConfig;

  const usedCols = () => {
    // A field can theoretically appear in Rows/Columns/Values all at once
    // (real Sheets allows this too), so we don't dedupe across sections —
    // we only dedupe *within* Rows and *within* Columns/Filters.
    return { rows: cfg.rowCols, cols: cfg.colCols, filters: cfg.filters.map(f=>f.col) };
  };

  const allColOptions = (exclude) => {
    let html='';
    for(let c=0;c<sourceSheet.cols;c++){
      const letter = colToLetter(c);
      if(exclude && exclude.includes(letter)) continue;
      html += `<option value="${letter}">${escapeHtml(sourceColLabel(sourceSheet, letter))}</option>`;
    }
    return html;
  };

  const chipRow = (label, onRemove) => `
    <div style="display:flex; justify-content:space-between; align-items:center; background:var(--paper); padding:6px 10px; border:1px solid var(--grid-line-strong); border-radius:4px; margin-bottom:4px; gap:6px;">
      <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${label}</span>
      <button class="btn btn-ghost" style="padding:2px 6px; flex-shrink:0;" onclick="${onRemove}">✕</button>
    </div>`;
  const orderableChip = (label, i, total, onRemove, onUp, onDown) => `
    <div style="display:flex; justify-content:space-between; align-items:center; background:var(--paper); padding:6px 8px; border:1px solid var(--grid-line-strong); border-radius:4px; margin-bottom:4px; gap:6px;">
      <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; flex:1;">${label}</span>
      <div style="display:flex; gap:2px; flex-shrink:0;">
        <button class="btn btn-ghost" style="padding:2px 6px;" title="Move up" ${i===0?'disabled':''} onclick="${onUp}">↑</button>
        <button class="btn btn-ghost" style="padding:2px 6px;" title="Move down" ${i===total-1?'disabled':''} onclick="${onDown}">↓</button>
        <button class="btn btn-ghost" style="padding:2px 6px;" title="Remove" onclick="${onRemove}">✕</button>
      </div>
    </div>`;

  let html = `<h3 style="margin:0 0 14px 0; font-size:16px; font-weight:500;">🔁 Pivot table editor</h3>`;

  // ROWS
  html += `<div style="margin-bottom:14px;">
      <label style="font-weight:600; display:block; margin-bottom:8px;">Rows</label>
      <div>${cfg.rowCols.map((c,i)=> orderableChip(escapeHtml(sourceColLabel(sourceSheet,c)), i, cfg.rowCols.length, `removePivotRow(${i})`, `movePivotRow(${i},-1)`, `movePivotRow(${i},1)`)).join('') || '<div style="font-size:12px; color:#888; margin-bottom:6px;">No row fields yet.</div>'}</div>
      ${cfg.rowCols.length>1? '<p style="font-size:11px; color:#888; margin:2px 0 6px;">Order matters — the top field groups outermost.</p>' : ''}
      <select style="width:100%; padding:6px; border-radius:4px; border:1px solid var(--grid-line-strong);" onchange="if(this.value){ addPivotRow(this.value); this.value=''; }">
        <option value="">+ Add row field</option>${allColOptions(cfg.rowCols)}
      </select>
    </div>`;

  // COLUMNS (optional cross-tab dimension)
  html += `<div style="margin-bottom:14px;">
      <label style="font-weight:600; display:block; margin-bottom:8px;">Columns <span style="font-weight:400; color:#888;">(optional)</span></label>
      <div>${cfg.colCols.map((c,i)=> orderableChip(escapeHtml(sourceColLabel(sourceSheet,c)), i, cfg.colCols.length, `removePivotCol(${i})`, `movePivotCol(${i},-1)`, `movePivotCol(${i},1)`)).join('') || '<div style="font-size:12px; color:#888; margin-bottom:6px;">None — table stays flat.</div>'}</div>
      <select style="width:100%; padding:6px; border-radius:4px; border:1px solid var(--grid-line-strong);" onchange="if(this.value){ addPivotCol(this.value); this.value=''; }">
        <option value="">+ Add column field</option>${allColOptions(cfg.colCols)}
      </select>
    </div>`;

  // VALUES (each field has its own aggregation, "show as", custom label, and decimals)
  html += `<div style="margin-bottom:14px;">
      <label style="font-weight:600; display:block; margin-bottom:8px;">Values</label>
      <div>${cfg.valFields.map((vf,i)=> {
        const defaultLabel = pivotAggLabel(vf.agg)+' of '+sourceColLabel(sourceSheet, vf.col);
        return `
        <div style="background:var(--paper); padding:8px; border:1px solid var(--grid-line-strong); border-radius:4px; margin-bottom:6px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <span style="font-size:12.5px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(sourceColLabel(sourceSheet, vf.col))}</span>
            <button class="btn btn-ghost" style="padding:2px 6px;" onclick="removePivotVal(${i})">✕</button>
          </div>
          <select style="width:100%; padding:4px; border-radius:4px; border:1px solid var(--grid-line-strong); font-size:12.5px; margin-bottom:4px;" onchange="updatePivotValAgg(${i}, this.value)">
            ${['sum','count','avg','min','max'].map(a=>`<option value="${a}" ${vf.agg===a?'selected':''}>Summarize: ${pivotAggLabel(a)}</option>`).join('')}
          </select>
          <select style="width:100%; padding:4px; border-radius:4px; border:1px solid var(--grid-line-strong); font-size:12.5px; margin-bottom:4px;" onchange="updatePivotValShowAs(${i}, this.value)">
            <option value="raw" ${(vf.showAs||'raw')==='raw'?'selected':''}>Show as: Raw value</option>
            <option value="pctTotal" ${vf.showAs==='pctTotal'?'selected':''}>Show as: % of Grand Total</option>
            <option value="pctRow" ${vf.showAs==='pctRow'?'selected':''}>Show as: % of Row Total</option>
            <option value="pctCol" ${vf.showAs==='pctCol'?'selected':''}>Show as: % of Column Total</option>
          </select>
          <div style="display:flex; gap:6px; align-items:center;">
            <input type="text" placeholder="${escapeHtml(defaultLabel)}" value="${escapeHtml(vf.label||'')}" title="Custom column header (optional)"
              style="flex:1; min-width:0; padding:4px 6px; border-radius:4px; border:1px solid var(--grid-line-strong); font-size:12px;"
              onchange="updatePivotValLabel(${i}, this.value)">
            <label style="font-size:11px; color:#888; display:flex; align-items:center; gap:4px; flex-shrink:0;" title="Decimal places (blank = auto)">Dec:
              <input type="number" min="0" max="4" value="${vf.decimals!=null?vf.decimals:''}" placeholder="auto"
                style="width:44px; padding:3px; border-radius:4px; border:1px solid var(--grid-line-strong); font-size:11px;"
                onchange="updatePivotValDecimals(${i}, this.value)">
            </label>
          </div>
        </div>`;
      }).join('') || '<div style="font-size:12px; color:#888; margin-bottom:6px;">No value fields yet.</div>'}</div>
      <select style="width:100%; padding:6px; border-radius:4px; border:1px solid var(--grid-line-strong);" onchange="if(this.value){ addPivotVal(this.value); this.value=''; }">
        <option value="">+ Add value field</option>${allColOptions(null)}
      </select>
      <p style="font-size:11.5px; color:#888; margin:6px 0 0;">You can add the same column twice — e.g. SUM of Sales and AVERAGE of Sales together.</p>
    </div>`;

  // FILTERS (multi-value checkbox filters, same mental model as sheet filters)
  html += `<div style="margin-bottom:14px;">
      <label style="font-weight:600; display:block; margin-bottom:8px;">Filters</label>
      <div>${cfg.filters.map((f,i)=>{
        const total = distinctColumnValues(sourceSheet, f.col).length;
        const n = f.values.length;
        const editing = sheet.pivotFilterEdit===f.col;
        let block = chipRow(`${escapeHtml(sourceColLabel(sourceSheet,f.col))}: ${n} of ${total} <span style="cursor:pointer; text-decoration:underline; margin-left:4px;" onclick="togglePivotFilterEdit('${f.col}')">edit</span>`, `removePivotFilter(${i})`);
        if(editing){
          const all = distinctColumnValues(sourceSheet, f.col);
          const checkedSet = new Set(f.values);
          block += `<div style="background:var(--paper); border:1px solid var(--grid-line-strong); border-radius:4px; padding:8px; margin:-2px 0 8px;">
            <div style="display:flex; gap:10px; font-size:11.5px; margin-bottom:6px;">
              <a href="#" onclick="event.preventDefault(); setPivotFilterAll(${i}, true)">Select all</a>
              <a href="#" onclick="event.preventDefault(); setPivotFilterAll(${i}, false)">Clear</a>
            </div>
            <div style="max-height:140px; overflow-y:auto;">
              ${all.map(v=>`<label style="display:flex; gap:6px; align-items:center; font-size:12.5px; padding:2px 0;">
                <input type="checkbox" onchange="togglePivotFilterValue(${i}, ${jsAttrStr(v)}, this.checked)" ${checkedSet.has(v)?'checked':''}>
                <span style="overflow:hidden; text-overflow:ellipsis;">${escapeHtml(v)}</span>
              </label>`).join('')}
            </div>
            <button class="btn btn-blue btn-sm" style="width:100%; margin-top:6px;" onclick="togglePivotFilterEdit(null)">Done</button>
          </div>`;
        }
        return block;
      }).join('') || '<div style="font-size:12px; color:#888; margin-bottom:6px;">No filters — all rows included.</div>'}</div>
      <select style="width:100%; padding:6px; border-radius:4px; border:1px solid var(--grid-line-strong);" onchange="if(this.value){ addPivotFilter(this.value); this.value=''; }">
        <option value="">+ Add filter</option>${allColOptions(cfg.filters.map(f=>f.col))}
      </select>
    </div>`;

  // OPTIONS: grand totals + sort
  const sortOptions = [`<option value="none:asc" ${cfg.sortBy==='none'?'selected':''}>Original order</option>`,
    `<option value="label:asc" ${cfg.sortBy==='label'&&cfg.sortDir==='asc'?'selected':''}>Row label A→Z</option>`,
    `<option value="label:desc" ${cfg.sortBy==='label'&&cfg.sortDir==='desc'?'selected':''}>Row label Z→A</option>`]
    .concat(cfg.valFields.map((vf,i)=> [
      `<option value="${i}:desc" ${cfg.sortBy===i&&cfg.sortDir==='desc'?'selected':''}>${escapeHtml(pivotAggLabel(vf.agg)+' of '+sourceColLabel(sourceSheet,vf.col))} — High→Low</option>`,
      `<option value="${i}:asc" ${cfg.sortBy===i&&cfg.sortDir==='asc'?'selected':''}>${escapeHtml(pivotAggLabel(vf.agg)+' of '+sourceColLabel(sourceSheet,vf.col))} — Low→High</option>`
    ].join('')));
  html += `<div>
      <label style="display:flex; align-items:center; gap:8px; font-weight:600; margin-bottom:10px; cursor:pointer;">
        <input type="checkbox" ${cfg.showGrandTotal?'checked':''} onchange="togglePivotGrandTotal(this.checked)"> Show grand totals
      </label>
      <label style="font-weight:600; display:block; margin-bottom:6px;">Sort by</label>
      <select style="width:100%; padding:6px; border-radius:4px; border:1px solid var(--grid-line-strong);" onchange="setPivotSort(this.value)">
        ${sortOptions.join('')}
      </select>
    </div>`;

  html += `<div style="margin-top:18px; padding-top:14px; border-top:1px solid var(--grid-line-strong);">
      <button class="btn btn-red btn-sm" style="width:100%;" onclick="deletePivotSheet()">🗑 Delete this pivot table</button>
    </div>`;

  side.innerHTML = html;
}
window.deletePivotSheet = function(){
  if(!CTX || !CTX.wb) return;
  const name = CTX.wb.active;
  const sheet = CTX.wb.sheets[name];
  if(!sheet || !sheet.isPivot) return;
  const backTo = sheet.pivotSource && CTX.wb.sheets[sheet.pivotSource] ? sheet.pivotSource : null;
  if(!CTX.wb.remove(name)){ toast("Can't delete the only sheet in this workbook."); return; }
  // Workbook.remove() already picked a fallback active sheet — land on the
  // pivot's original source sheet when we can, otherwise whatever it chose.
  if(backTo) CTX.wb.active = backTo;
  const side = document.getElementById('pivotSidebarHost');
  if(side) side.style.display = 'none';
  CTX.activeCell = null; CTX.sel = null;
  recalc(CTX.wb);
  renderGridTable(CTX.wb.active);
  renderSheetTabs();
  selectCell('A1');
  toast('Pivot table deleted.');
};

/* ---- Sidebar action handlers ---- */
window.addPivotRow = function(col){
  const sheet = CTX.wb.activeSheet();
  if(!sheet.pivotConfig.rowCols.includes(col)) sheet.pivotConfig.rowCols.push(col);
  refreshPivot();
};
window.removePivotRow = function(idx){ CTX.wb.activeSheet().pivotConfig.rowCols.splice(idx,1); refreshPivot(); };
window.movePivotRow = function(idx, dir){
  const arr = CTX.wb.activeSheet().pivotConfig.rowCols;
  const j = idx+dir; if(j<0||j>=arr.length) return;
  [arr[idx], arr[j]] = [arr[j], arr[idx]];
  refreshPivot();
};
window.addPivotCol = function(col){
  const sheet = CTX.wb.activeSheet();
  if(!sheet.pivotConfig.colCols.includes(col)) sheet.pivotConfig.colCols.push(col);
  refreshPivot();
};
window.removePivotCol = function(idx){ CTX.wb.activeSheet().pivotConfig.colCols.splice(idx,1); refreshPivot(); };
window.movePivotCol = function(idx, dir){
  const arr = CTX.wb.activeSheet().pivotConfig.colCols;
  const j = idx+dir; if(j<0||j>=arr.length) return;
  [arr[idx], arr[j]] = [arr[j], arr[idx]];
  refreshPivot();
};
window.addPivotVal = function(col){
  CTX.wb.activeSheet().pivotConfig.valFields.push({col, agg:'sum', showAs:'raw', label:'', decimals:null});
  refreshPivot();
};
window.removePivotVal = function(idx){ CTX.wb.activeSheet().pivotConfig.valFields.splice(idx,1); refreshPivot(); };
window.updatePivotValAgg = function(idx, agg){ CTX.wb.activeSheet().pivotConfig.valFields[idx].agg = agg; refreshPivot(); };
window.updatePivotValShowAs = function(idx, val){ CTX.wb.activeSheet().pivotConfig.valFields[idx].showAs = val; refreshPivot(); };
window.updatePivotValLabel = function(idx, val){ CTX.wb.activeSheet().pivotConfig.valFields[idx].label = (val||'').trim(); refreshPivot(); };
window.updatePivotValDecimals = function(idx, val){
  const n = val==='' ? null : Math.max(0, Math.min(4, parseInt(val,10)));
  CTX.wb.activeSheet().pivotConfig.valFields[idx].decimals = (n===null || isNaN(n)) ? null : n;
  refreshPivot();
};
window.addPivotFilter = function(col){
  const sheet = CTX.wb.activeSheet();
  const sourceSheet = CTX.wb.sheets[sheet.pivotSource];
  if(sheet.pivotConfig.filters.some(f=>f.col===col)) return;
  sheet.pivotConfig.filters.push({ col, values: distinctColumnValues(sourceSheet, col) }); // start with everything included, like real Sheets
  sheet.pivotFilterEdit = col;
  refreshPivot();
};
window.removePivotFilter = function(idx){
  const sheet = CTX.wb.activeSheet();
  sheet.pivotConfig.filters.splice(idx,1);
  sheet.pivotFilterEdit = null;
  refreshPivot();
};
window.togglePivotFilterEdit = function(col){
  const sheet = CTX.wb.activeSheet();
  sheet.pivotFilterEdit = (sheet.pivotFilterEdit===col) ? null : col;
  renderPivotSidebar(sheet);
};
window.togglePivotFilterValue = function(idx, val, isChecked){
  const f = CTX.wb.activeSheet().pivotConfig.filters[idx];
  if(!f) return;
  const set = new Set(f.values);
  if(isChecked) set.add(val); else set.delete(val);
  f.values = Array.from(set);
  refreshPivot();
};
window.setPivotFilterAll = function(idx, on){
  const sheet = CTX.wb.activeSheet();
  const f = sheet.pivotConfig.filters[idx];
  if(!f) return;
  const sourceSheet = CTX.wb.sheets[sheet.pivotSource];
  f.values = on ? distinctColumnValues(sourceSheet, f.col) : [];
  refreshPivot();
};
window.togglePivotGrandTotal = function(on){ CTX.wb.activeSheet().pivotConfig.showGrandTotal = on; refreshPivot(); };
window.setPivotSort = function(v){
  const [by, dir] = v.split(':');
  const sheet = CTX.wb.activeSheet();
  sheet.pivotConfig.sortBy = (by==='none'||by==='label') ? by : parseInt(by,10);
  sheet.pivotConfig.sortDir = dir;
  refreshPivot();
};

/* ---- Core engine: rebuild the pivot output into sheet.cells ----
   Pure data computation, no DOM/recalc side effects, so it's safe to call
   from inside recalc() itself (see the pivot-refresh pass added there) —
   that's what makes a pivot *live*: edit any cell on its source sheet and
   every pivot built on that source recomputes on the very next recalc,
   exactly like real Sheets/Excel. The interactive sidebar handlers below
   (addPivotRow, updatePivotValAgg, etc.) still go through refreshPivot(),
   the thin UI wrapper further down that also repaints the grid/sidebar. */
function computePivotSheet(sheet){
  const sourceSheet = CTX.wb.sheets[sheet.pivotSource];
  if(!sourceSheet) return;

  sheet.cells = {};
  sheet.pivotResult = null;
  const cfg = sheet.pivotConfig;

  if(cfg.rowCols.length===0 || cfg.valFields.length===0){
    sheet.cells['A1'] = {v:'Add at least one Row field and one Value field to build the pivot table.', f:null, fmt:{color:'#888'}, locked:false, comment:null};
    return;
  }

  const rIdx = cfg.rowCols.map(letterToCol);
  const cIdx = cfg.colCols.map(letterToCol);
  const vIdx = cfg.valFields.map(vf=>letterToCol(vf.col));
  const activeFilters = cfg.filters.filter(f=>f.values); // an empty values[] is a valid "show nothing" filter, keep it

  const cellVal = (ci, r) => {
    const c = sourceSheet.cells[makeRef(ci,r)];
    return c ? (c._cache!==undefined?c._cache:c.v) : '';
  };
  const passesFilters = (r) => {
    for(const f of activeFilters){
      const ci = letterToCol(f.col);
      const v = cellVal(ci, r);
      const allowed = f.values.map(x=>String(x).toLowerCase());
      if(!allowed.includes(String(v).toLowerCase())) return false;
    }
    return true;
  };
  const aggregate = (arr, agg) => {
    if(!arr.length) return 0;
    switch(agg){
      case 'count': return arr.length;
      case 'avg': return arr.reduce((a,b)=>a+b,0)/arr.length;
      case 'min': return Math.min(...arr);
      case 'max': return Math.max(...arr);
      default: return arr.reduce((a,b)=>a+b,0);
    }
  };

  const rowOrder=[], rowMeta={};   // rowKey -> {labels:[...]}
  const colOrder=[], colMeta={};   // colKey -> [...] (only used when cIdx.length)
  const data = {}; // data[rowKey][colKey] = [ [rawvals for valField0], [rawvals for valField1], ... ]

  for(let r=1; r<sourceSheet.rows; r++){
    if(!passesFilters(r)) continue;
    const rLabelsRaw = rIdx.map(ci=>cellVal(ci,r));
    if(rLabelsRaw.every(v=>v===''||v==null)) continue; // fully blank row — not a real data row
    const rLabels = rLabelsRaw.map(toText);
    const rKey = rLabels.join('\u241f');
    if(!rowMeta[rKey]){ rowMeta[rKey]={labels:rLabels}; rowOrder.push(rKey); }

    let cKey = '';
    if(cIdx.length){
      const cLabels = cIdx.map(ci=>toText(cellVal(ci,r)));
      cKey = cLabels.join('\u241f');
      if(!(cKey in colMeta)){ colMeta[cKey]=cLabels; colOrder.push(cKey); }
    }

    if(!data[rKey]) data[rKey]={};
    if(!data[rKey][cKey]) data[rKey][cKey] = vIdx.map(()=>[]);
    vIdx.forEach((ci,i)=>{
      const raw = cellVal(ci, r);
      if(cfg.valFields[i].agg==='count'){
        if(raw!==''&&raw!=null) data[rKey][cKey][i].push(1);
      } else {
        const n = parseFloat(raw);
        if(!isNaN(n)) data[rKey][cKey][i].push(n);
      }
    });
  }

  if(cIdx.length){
    colOrder.sort((a,b)=> colMeta[a].join('\u241f').localeCompare(colMeta[b].join('\u241f'), undefined, {numeric:true}));
  }

  const pool = (rKeys, cKeys, valIdx) => {
    const out=[];
    rKeys.forEach(rk=>{ cKeys.forEach(ck=>{ const arr = data[rk] && data[rk][ck] ? data[rk][ck][valIdx] : null; if(arr) out.push(...arr); }); });
    return out;
  };

  // Sort rows
  const colKeysForTotal = cIdx.length ? colOrder : [''];
  if(cfg.sortBy==='label'){
    rowOrder.sort((a,b)=>{ const cmp = rowMeta[a].labels.join('\u241f').localeCompare(rowMeta[b].labels.join('\u241f'), undefined, {numeric:true}); return cfg.sortDir==='desc' ? -cmp : cmp; });
  } else if(typeof cfg.sortBy==='number' && cfg.valFields[cfg.sortBy]){
    const vi = cfg.sortBy, agg = cfg.valFields[vi].agg;
    rowOrder.sort((a,b)=>{
      const av = aggregate(pool([a], colKeysForTotal, vi), agg);
      const bv = aggregate(pool([b], colKeysForTotal, vi), agg);
      const cmp = av-bv; return cfg.sortDir==='desc' ? -cmp : cmp;
    });
  }

  // "Show values as" support (raw / % of grand total / % of row / % of column) —
  // precompute the totals every cell might need to divide against.
  const grandTotals = cfg.valFields.map((vf,vi)=> aggregate(pool(rowOrder, colKeysForTotal, vi), vf.agg));
  const rowTotals = {};
  rowOrder.forEach(rk=>{ rowTotals[rk] = cfg.valFields.map((vf,vi)=> aggregate(pool([rk], colKeysForTotal, vi), vf.agg)); });
  const colTotals = {};
  colKeysForTotal.forEach(ck=>{ colTotals[ck] = cfg.valFields.map((vf,vi)=> aggregate(pool(rowOrder, [ck], vi), vf.agg)); });
  const pivotCellDisplay = (rawVal, vf, rowTotalVal, colTotalVal, grandTotalVal) => {
    const showAs = vf.showAs || 'raw';
    let num = rawVal, isPct = false;
    if(showAs==='pctTotal'){ num = grandTotalVal ? (rawVal/grandTotalVal*100) : 0; isPct=true; }
    else if(showAs==='pctRow'){ num = rowTotalVal ? (rawVal/rowTotalVal*100) : 0; isPct=true; }
    else if(showAs==='pctCol'){ num = colTotalVal ? (rawVal/colTotalVal*100) : 0; isPct=true; }
    const decimals = vf.decimals!=null ? vf.decimals : (isPct ? 1 : null);
    const f = decimals!=null ? Math.pow(10,decimals) : 10000;
    const out = Math.round(num*f)/f;
    return isPct ? (out+'%') : out;
  };

  /* ---- Write header row ---- */
  let col = 0;
  const HDR_FMT = {bold:true, bg:'#e8eaed'};
  cfg.rowCols.forEach(c=>{ sheet.cells[makeRef(col++,0)] = {v: sourceColLabel(sourceSheet,c), f:null, fmt:{...HDR_FMT}, locked:false, comment:null}; });

  const showAsSuffix = vf => vf.showAs==='pctTotal' ? ' (% of Total)' : vf.showAs==='pctRow' ? ' (% of Row)' : vf.showAs==='pctCol' ? ' (% of Col)' : '';
  const outCols = []; // {kind:'cell', colKey, valIdx} | {kind:'rowtotal', valIdx}
  colKeysForTotal.forEach(ck=>{
    cfg.valFields.forEach((vf,vi)=>{
      outCols.push({kind:'cell', colKey:ck, valIdx:vi});
      const baseLabel = vf.label ? vf.label : (pivotAggLabel(vf.agg)+' of '+sourceColLabel(sourceSheet,vf.col));
      const label = cIdx.length
        ? (colMeta[ck].join(' / ') + (cfg.valFields.length>1 ? ' — '+baseLabel+showAsSuffix(vf) : showAsSuffix(vf)))
        : (baseLabel+showAsSuffix(vf));
      sheet.cells[makeRef(col++,0)] = {v:label, f:null, fmt:{...HDR_FMT}, locked:false, comment:null};
    });
  });
  if(cIdx.length){
    cfg.valFields.forEach((vf,vi)=>{
      outCols.push({kind:'rowtotal', valIdx:vi});
      const baseLabel = vf.label ? vf.label : (pivotAggLabel(vf.agg)+' of '+sourceColLabel(sourceSheet,vf.col));
      const label = 'Grand Total' + (cfg.valFields.length>1 ? ' ('+baseLabel+')' : '');
      sheet.cells[makeRef(col++,0)] = {v:label, f:null, fmt:{bold:true, bg:'#dadce0'}, locked:false, comment:null};
    });
  }

  /* ---- Write data rows ---- */
  let row = 1;
  rowOrder.forEach(rk=>{
    let c = 0;
    rowMeta[rk].labels.forEach(lbl=>{ sheet.cells[makeRef(c++,row)] = {v:lbl, f:null, fmt:{}, locked:false, comment:null}; });
    outCols.forEach(oc=>{
      const vf = cfg.valFields[oc.valIdx];
      let rawVal;
      if(oc.kind==='rowtotal') rawVal = aggregate(pool([rk], colKeysForTotal, oc.valIdx), vf.agg);
      else rawVal = aggregate(pool([rk], [oc.colKey], oc.valIdx), vf.agg);
      const rowTotalVal = rowTotals[rk][oc.valIdx];
      const colTotalVal = oc.kind==='rowtotal' ? grandTotals[oc.valIdx] : colTotals[oc.colKey][oc.valIdx];
      const displayVal = pivotCellDisplay(rawVal, vf, rowTotalVal, colTotalVal, grandTotals[oc.valIdx]);
      sheet.cells[makeRef(c++,row)] = {v: displayVal, f:null, fmt: oc.kind==='rowtotal' ? {bold:true} : {}, locked:false, comment:null};
    });
    row++;
  });

  /* ---- Grand total row ---- */
  if(cfg.showGrandTotal){
    let c = 0;
    sheet.cells[makeRef(c++,row)] = {v:'Grand Total', f:null, fmt:{bold:true, bg:'#dadce0'}, locked:false, comment:null};
    for(let i=1;i<cfg.rowCols.length;i++) sheet.cells[makeRef(c++,row)] = {v:'', f:null, fmt:{bold:true, bg:'#dadce0'}, locked:false, comment:null};
    outCols.forEach(oc=>{
      const vf = cfg.valFields[oc.valIdx];
      let rawVal;
      if(oc.kind==='rowtotal') rawVal = aggregate(pool(rowOrder, colKeysForTotal, oc.valIdx), vf.agg);
      else rawVal = aggregate(pool(rowOrder, [oc.colKey], oc.valIdx), vf.agg);
      const grandTotalVal = grandTotals[oc.valIdx];
      const colTotalVal = oc.kind==='rowtotal' ? grandTotalVal : colTotals[oc.colKey][oc.valIdx];
      const displayVal = pivotCellDisplay(rawVal, vf, grandTotalVal, colTotalVal, grandTotalVal);
      sheet.cells[makeRef(c++,row)] = {v: displayVal, f:null, fmt:{bold:true, bg:'#dadce0'}, locked:false, comment:null};
    });
    row++;
  }

  sheet.rows = Math.max(sheet.rows, row+2);
  sheet.cols = Math.max(sheet.cols, col+2);

  // Record what this pivot represents so challenge grading (checkAction's
  // 'pivot' case) can verify it — supports every value field & every filter,
  // not just the first one, so any valid configuration a learner builds passes.
  sheet.pivotResult = {
    rows: rowOrder.length,
    groupCols: cfg.rowCols.slice(),
    colCols: cfg.colCols.slice(),
    valueFields: cfg.valFields.map(vf=>({col:vf.col, agg:vf.agg})),
    filters: activeFilters.map(f=>({col:f.col, values:f.values.slice()})),
    // legacy single-value accessors (first value field / first filter)
    valueCol: cfg.valFields[0] ? cfg.valFields[0].col : null,
    agg: cfg.valFields[0] ? cfg.valFields[0].agg : null,
    filter: activeFilters[0] ? {col:activeFilters[0].col, op:'=', val:activeFilters[0].values[0]} : null
  };
}

/* ---- UI wrapper: recompute the ACTIVE pivot sheet, then repaint the grid
   and sidebar. Sidebar action handlers (addPivotRow, updatePivotValAgg, ...)
   call this. Automatic "source data changed" refreshes go through recalc()
   -> computePivotSheet() directly (no active-sheet assumption, no repaint —
   the next render picks up the fresh cells naturally). */
function refreshPivot(){
  const sheet = CTX.wb.activeSheet();
  if(!sheet || !sheet.isPivot) return;
  computePivotSheet(sheet);
  recalc(CTX.wb);
  renderGridTable(CTX.wb.active);
  renderPivotSidebar(sheet);
}

function pivotAggLabel(agg){ return {sum:'SUM', count:'COUNT', avg:'AVERAGE', min:'MIN', max:'MAX'}[agg] || String(agg).toUpperCase(); }
function colOptionsHTML(sheet){
  let html='';
  for(let c=0;c<sheet.cols;c++){
    const ref=makeRef(c,0);
    const cell=sheet.cells[ref];
    const header=cell?(cell._cache!==undefined?cell._cache:cell.v):colToLetter(c);
    html+=`<option value="${colToLetter(c)}">${escapeHtml(String(header))}</option>`;
  }
  return html;
}

/* ---- Toolbar: chart ----
   Real Sheets/Excel charts are *live* — they redraw whenever the source
   data changes, and a selection with more than 2 columns becomes a
   multi-series chart (col 1 = categories, each further column = its own
   series, named from that column's header in row 1). We mirror both here:
   the chart stores a *range reference*, not a value snapshot, and
   renderGridTable() repaints it after every edit (see redrawChartIfAny). */
function toolbarChart(){
  const range=getSelectionRange(); if(!range){ toast('Select the data range first.'); return; }
  openModal('Insert chart', `
    <label style="font-size:12.5px; font-weight:600; display:block; margin-bottom:4px;">Chart type</label>
    <select id="modalChartType" style="width:100%;padding:8px;border-radius:8px;margin-bottom:10px;">
      <option value="bar">Bar chart</option>
      <option value="pie">Pie chart</option>
      <option value="line">Line chart</option>
    </select>
    <label style="font-size:12.5px; font-weight:600; display:block; margin-bottom:4px;">Title (optional)</label>
    <input id="modalChartTitle" placeholder="e.g. Sales by Region" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--grid-line-strong);">
  `, ()=>{
    const type=document.getElementById('modalChartType').value;
    const title=document.getElementById('modalChartTitle').value.trim();
    const sheet=CTX.wb.activeSheet();
    sheet.chart = {type, title, sheetName:CTX.wb.active, range:{r0:range.r0,r1:range.r1,c0:range.c0,c1:range.c1}};
    redrawChartIfAny(sheet);
    toast('Chart inserted — it will update automatically as your data changes.');
  });
}
/* Ribbon quick-insert buttons (Bar / Pie / Line) — same engine as the full
   Insert Chart dialog above, just skipping the type picker since the type
   is already implied by which icon was clicked. Real one-click behaviour,
   not a placeholder hint. */
function toolbarChartQuick(type){
  const range=getSelectionRange();
  if(!range){ toast('📊 Select the data range first, then click a chart type.'); return; }
  const sheet=CTX.wb.activeSheet();
  if(sheet.isPivot){ toast('🔁 This is a pivot table — charts read from regular sheet data.'); return; }
  sheet.chart = {type, title:'', sheetName:CTX.wb.active, range:{r0:range.r0,r1:range.r1,c0:range.c0,c1:range.c1}};
  redrawChartIfAny(sheet);
  const label = type==='bar' ? 'Bar' : type==='pie' ? 'Pie' : 'Line';
  toast('📊 '+label+' chart inserted — it will update automatically as your data changes.');
}
/* Pull labels + one-or-more series out of a chart's live range, straight
   from current cell values (never a stale snapshot). */
function computeChartData(sheet, range){
  // A chart's source range conventionally includes its own header row
  // (row range.r0) the same way the pivot and table tools treat it: as a
  // label to read column names from, never as a plottable data point. If
  // the range is a single row (no header row of its own to exclude) we
  // fall back to using every row so a one-row selection still charts.
  const hasHeaderRow = range.r1 > range.r0;
  const dataR0 = hasHeaderRow ? range.r0 + 1 : range.r0;

  const labels=[];
  for(let r=dataR0;r<=range.r1;r++){
    const lc=sheet.cells[makeRef(range.c0,r)];
    labels.push(lc ? (lc._cache!==undefined?lc._cache:lc.v) : '');
  }
  const series=[];
  const seriesCols = range.c1>range.c0 ? range.c1-range.c0 : 1;
  for(let i=0;i<seriesCols;i++){
    const vCol = range.c0 + 1 + i;
    // 1-column selection (rare) falls back to reading the same column as both label & value.
    const readCol = range.c1>range.c0 ? vCol : range.c0;
    const name = range.c1>range.c0 ? sourceColLabel(sheet, colToLetter(vCol)) : 'Value';
    const values = [];
    for(let r=dataR0;r<=range.r1;r++){
      const vc=sheet.cells[makeRef(readCol,r)];
      const raw = vc ? (vc._cache!==undefined?vc._cache:vc.v) : undefined;
      const n = parseFloat(raw);
      values.push(isNaN(n) ? NaN : n);
    }
    series.push({name, values});
  }
  return {labels, series};
}
/* Called after every grid repaint (edits, paste, fill, undo, sort…) so a
   chart on screen always reflects the current cell values, like real
   Sheets/Excel — never a one-time snapshot. */
function redrawChartIfAny(sheet){
  const resultsEl = document.getElementById('extraResults');
  if(!resultsEl) return;
  if(!sheet || !sheet.chart){ resultsEl.style.display='none'; resultsEl.innerHTML=''; return; }
  const {type, title, range} = sheet.chart;
  const {labels, series} = computeChartData(sheet, range);
  // Keep a legacy flat `values` snapshot around too, since the challenge
  // grader (checkAction's 'chart' case) only checks type + non-empty values.
  sheet.chart.values = series[0] ? series[0].values : [];
  resultsEl.style.display = 'block';
  resultsEl.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
      <h4 style="margin:0; font-size:14px;">📊 ${escapeHtml(title || (type.toUpperCase()+' CHART'))}</h4>
      <button class="btn btn-ghost btn-sm" onclick="removeChart()">🗑 Remove chart</button>
    </div>
    ${renderChartSVG(type, labels, series)}`;
}
window.removeChart = function(){
  if(!CTX) return;
  const sheet = CTX.wb.activeSheet();
  sheet.chart = null;
  redrawChartIfAny(sheet);
  toast('Chart removed.');
};
function renderChartSVG(type, labels, series){
  const colors=['#1c8a5c','#2266d3','#e2a832','#d6483f','#7a4fd6','#0f5c3c'];
  const esc = s => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const fmtVal = v => Number.isFinite(v) ? (Math.round(v*100)/100).toLocaleString() : '';
  const w=420,h=230;

  const anyData = series.some(s=> s.values.some(Number.isFinite));
  if(!series.length || !anyData){
    return `<div style="padding:16px; font-size:13px; color:color-mix(in srgb, var(--ink) 74%, transparent);">No numeric data in the selected range — pick a range with a label column plus one or more number columns.</div>`;
  }

  // Pie charts only ever show one series (real Sheets does the same —
  // extra columns are ignored with a small note instead of failing).
  if(type==='pie'){
    const values = series[0].values;
    const total=values.reduce((a,b)=>a+(Number.isFinite(b)?b:0),0)||1; let ang=-Math.PI/2; const cx=100,cy=100,rad=90; let paths='';
    values.forEach((v,i)=>{
      const val = Number.isFinite(v)?v:0;
      const slice=(val/total)*Math.PI*2;
      const x1=cx+rad*Math.cos(ang), y1=cy+rad*Math.sin(ang);
      ang+=slice;
      const x2=cx+rad*Math.cos(ang), y2=cy+rad*Math.sin(ang);
      const large=slice>Math.PI?1:0;
      paths+=`<path d="M${cx},${cy} L${x1},${y1} A${rad},${rad} 0 ${large} 1 ${x2},${y2} Z" fill="${colors[i%colors.length]}" stroke="var(--panel)" stroke-width="1.5"><title>${esc(labels[i])}: ${fmtVal(val)}</title></path>`;
    });
    const legend = values.map((v,i)=>`<div style="display:flex; align-items:center; gap:6px; font-size:12px; margin:2px 0;">
        <span style="width:10px; height:10px; border-radius:3px; background:${colors[i%colors.length]}; flex:0 0 auto;"></span>
        <span>${esc(labels[i]||('Item '+(i+1)))} — ${fmtVal(v)} (${total?Math.round((v/total)*100):0}%)</span>
      </div>`).join('');
    const extraNote = series.length>1 ? `<p style="font-size:11px; color:#888; margin-top:6px;">Pie charts plot one series — showing "${esc(series[0].name)}" only.</p>` : '';
    return `<div style="display:flex; gap:18px; flex-wrap:wrap; align-items:center;">
      <svg viewBox="0 0 200 200" width="200" height="200">${paths}</svg>
      <div>${legend}${extraNote}</div>
    </div>`;
  }

  const allVals = series.flatMap(s=>s.values).filter(Number.isFinite);
  const max=Math.max(...allVals, 0) || 1;
  const min=Math.min(Math.min(...allVals,0), 0); // include 0 baseline like real charts
  const padL=42, padB=26, padT=16, padR=10;
  const plotW=w-padL-padR, plotH=h-padB-padT;
  const yFor = v => padT + plotH - ((v-min)/(max-min||1))*plotH;

  // Y-axis gridlines + tick labels (0, 25/50/75%, max) — real charts always
  // show a scale; the old version had none, which made values impossible
  // to compare visually.
  const ticks=[0,0.25,0.5,0.75,1].map(f=> min + f*(max-min));
  const gridlines = ticks.map(t=>{
    const y=yFor(t);
    return `<line x1="${padL}" y1="${y}" x2="${w-padR}" y2="${y}" stroke="var(--grid-line)" stroke-width="1"/>
      <text x="${padL-6}" y="${y+4}" font-size="10" text-anchor="end" fill="var(--ink)">${fmtVal(t)}</text>`;
  }).join('');

  const legend = series.length>1 ? `<div style="display:flex; gap:14px; flex-wrap:wrap; margin-top:8px; justify-content:center;">
      ${series.map((s,si)=>`<div style="display:flex; align-items:center; gap:5px; font-size:12px;">
        <span style="width:10px; height:10px; border-radius:3px; background:${colors[si%colors.length]}; flex:0 0 auto;"></span>
        <span>${esc(s.name)}</span>
      </div>`).join('')}
    </div>` : '';

  if(type==='line'){
    const step=plotW/((labels.length-1)||1);
    const lines = series.map((s,si)=>{
      const xy = s.values.map((v,i)=>[padL+i*step, yFor(Number.isFinite(v)?v:0)]);
      const pts = xy.map(p=>p.join(',')).join(' ');
      const dots = xy.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3.5" fill="${colors[si%colors.length]}"><title>${esc(s.name)} · ${esc(labels[i])}: ${fmtVal(s.values[i])}</title></circle>`).join('');
      return `<polyline points="${pts}" fill="none" stroke="${colors[si%colors.length]}" stroke-width="2.5"/>${dots}`;
    }).join('');
    const axisLabels = labels.map((lb,i)=>`<text x="${padL+i*step}" y="${h-8}" font-size="10" text-anchor="middle" fill="var(--ink)">${esc(lb!=null?String(lb).slice(0,10):'')}</text>`).join('');
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
      ${gridlines}
      <line x1="${padL}" y1="${padT+plotH}" x2="${w-padR}" y2="${padT+plotH}" stroke="var(--grid-line-strong)" stroke-width="1.5"/>
      ${lines}${axisLabels}
    </svg>${legend}`;
  }

  // bar chart — grouped bars per category when there's more than one series
  const groupW=plotW/(labels.length||1);
  const barsPerGroup = series.length;
  const bars = labels.map((lb,i)=>{
    const groupX = padL + i*groupW;
    const barW = Math.max((groupW-10)/barsPerGroup, 3);
    return series.map((s,si)=>{
      const val = Number.isFinite(s.values[i]) ? s.values[i] : 0;
      const y0 = yFor(0), y1 = yFor(val);
      const y=Math.min(y0,y1), bh=Math.abs(y1-y0);
      const x = groupX + 5 + si*barW;
      return `<rect x="${x}" y="${y}" width="${Math.max(barW-3,2)}" height="${bh}" fill="${colors[si%colors.length]}" rx="3"><title>${esc(s.name)} · ${esc(lb)}: ${fmtVal(val)}</title></rect>
        ${bh>14 ? `<text x="${x+barW/2}" y="${y-5}" font-size="10" text-anchor="middle" fill="var(--ink)">${fmtVal(val)}</text>` : ''}`;
    }).join('') + `<text x="${groupX+groupW/2}" y="${h-8}" font-size="10" text-anchor="middle" fill="var(--ink)">${esc(lb!=null?String(lb).slice(0,10):'')}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    ${gridlines}
    <line x1="${padL}" y1="${yFor(0)}" x2="${w-padR}" y2="${yFor(0)}" stroke="var(--grid-line-strong)" stroke-width="1.5"/>
    ${bars}
  </svg>${legend}`;
}

/* ---- Generic modal ---- */
function openModal(title, bodyHtml, onApply, applyLabel){
  const back=document.getElementById('modalBack');
  const label = applyLabel || 'Apply';
  const cls = applyLabel ? 'btn-red' : 'btn-primary';
  back.innerHTML = `<div class="modal">
    <h3>${title}</h3>
    <div style="text-align:left; margin:14px 0;">${bodyHtml}</div>
    <div style="display:flex; gap:10px; justify-content:center;">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn ${cls}" id="modalApplyBtn">${label}</button>
    </div>
  </div>`;
  back.classList.add('show');
  document.getElementById('modalApplyBtn').onclick = ()=>{ onApply(); closeModal(); };
}
function closeModal(){ document.getElementById('modalBack').classList.remove('show'); }

/* ---- Feature-info popup: for toolbar/menu actions that are real Google
   Sheets features but aren't wired up in this practice sandbox. Shows a
   proper dialog (title + ✕ close button + explanation of what the
   feature does and how to use it in an actual spreadsheet) instead of a
   toast that vanishes before it can be read. ---- */
function showFeatureInfo(title, bodyHtml){
  const back=document.getElementById('modalBack');
  back.innerHTML = `<div class="gs-info-card">
    <div class="gs-info-head">
      <h3>${title}</h3>
      <button class="gs-info-close" onclick="closeModal()" aria-label="Close" title="Close">✕</button>
    </div>
    <div class="gs-info-body">
      <span class="gs-info-tag">Not active in this lesson sandbox</span>
      <div>${bodyHtml}</div>
    </div>
    <div class="gs-info-foot"><button class="btn btn-primary" onclick="closeModal()">Got it</button></div>
  </div>`;
  back.classList.add('show');
}
function showVAlignInfo(which){
  showFeatureInfo('↕\ufe0f Vertical align: '+which, 'In a real spreadsheet: <b>Format &gt; Align &gt; '+which+'</b> (also in the toolbar\'s align dropdown) controls where content sits inside a taller cell — handy once a row has been resized or cells merged.<br><br>This sandbox keeps every row a single standard height and focuses on formulas and horizontal formatting, so vertical align has no visible effect here. It works exactly as described the moment you try it on a taller row in your own sheet.');
}

/* ---------------- Checking answers ---------------- */
function checkCurrentChallenge(){
  const ch=CTX.ch;
  CTX.onlyHere=false;
  let ok=false, explain=ch.explain;
  if(ch.type==='mcq'){
    ok = CTX.mcqSelected === ch.answer;
  } else if(ch.type==='value'){
    ok = Object.entries(ch.target.cells).every(([ref,val])=> valuesMatch(readCell(ref), val));
  } else if(ch.type==='format'){
    const cell = CTX.wb.activeSheet().cell(ch.target.cell);
    ok = Object.entries(ch.target.format).every(([k,v])=> !!cell.fmt[k]===!!v);
  } else if(ch.type==='action'){
    ok = checkAction(ch.target);
  } else if(ch.type==='formula'){
    ok = checkFormulaChallenge(ch);
  }

  STATE.accuracy.attempts++;
  const fb = document.getElementById('feedback-box');
  if(ok){
    STATE.accuracy.correct++;
    ensureStats(); STATE.stats.correctEver++;
    CTX.solved = true;
    clearChallengeTimer();
    const el=document.getElementById('challenge-timer'); if(el) el.style.display='none';
    fb.className='feedback show ok';
    fb.innerHTML = '<b>✅ Nailed it!</b><div class="coach">🎓 '+explain+'</div>';
    playSound(ch.boss?'boss':'correct');
    finalizeChallengeSuccess();
  } else {
    CTX.wrongAttempts++;
    ensureStats(); STATE.stats.wrongEver++;
    if(ch.type==='mcq'){
      // Mark the wrong pick, then clear selection state entirely — leaving
      // the old outline in place (previous behavior) made it look like
      // nothing had reset even after a miss, and the "remove" call it used
      // targeted a class that was never applied in the first place.
      const optEls = document.querySelectorAll('.mcq-option');
      const chosen = [...optEls].find(o=>Number(o.dataset.idx)===CTX.mcqSelected);
      optEls.forEach(o=>o.classList.remove('selected'));
      if(chosen) chosen.classList.add('wrong');
      CTX.mcqSelected = null;
    }
    fb.className='feedback show bad';
    fb.innerHTML = '<b>❌ Not quite yet.</b><div class="coach">🎓 '+wrongAnswerMessage(ch)+'</div>';
    playSound('wrong');
    if(CTX.wrongAttempts>=2 && CTX.hintsUsed < (ch.hints||[]).length){
      const nextHintIdx = CTX.hintsUsed;
      const hintEls = document.querySelectorAll('#hint-list .hint-item');
      if(hintEls[nextHintIdx]){ revealHint(hintEls[nextHintIdx], ch.hints[nextHintIdx], nextHintIdx); showHintStep(nextHintIdx); }
      fb.innerHTML += '<div class="coach">💡 Auto-revealed a hint for you — take a look on the left.</div>';
    }
  }
}
/* One coaching line per challenge type — formula slip-ups don't apply to a
   multiple-choice miss or a formatting task, so each bucket gets its own
   message instead of a single hardcoded "check your formula" sentence. */
function wrongAnswerMessage(ch){
  const hasHints = !!(ch && ch.hints && ch.hints.length);
  const nudge = hasHints ? ' Stuck? Reveal a hint on the left.' : ' Take another look and try again.';
  switch(ch && ch.type){
    case 'mcq':
      return 'Not the right pick — re-read the question and the sheet above it, then try another option.'+nudge;
    case 'format':
      return 'The cell values look right, but the formatting doesn\'t match yet — double-check which style (bold, color, number format, etc.) the task is asking for.'+nudge;
    case 'action':
      return 'That action hasn\'t been completed the way the task expects — check you used the exact menu/tool named in the task, on the exact range.'+nudge;
    case 'value':
      return 'The value in the target cell(s) isn\'t quite right yet — check you\'re editing the correct cell and that the value matches what\'s asked for.'+nudge;
    case 'formula':
    default:
      if(CTX.onlyHere) return 'The result is right for these values, but not when the data changes. Point to the cells instead of typing values, and check every condition.'+nudge;
      return 'Take another look at your formula — common slip-ups are a wrong cell reference, missing quotes around text, or a typo in the function name.'+nudge;
  }
}
function readCell(ref){
  const cell = CTX.wb.activeSheet().cells[ref];
  return cell ? (cell._cache!==undefined?cell._cache:cell.v) : '';
}
function valuesMatch(actual, expected){
  if(typeof expected==='number'){ const a=parseFloat(actual); return !isNaN(a) && Math.abs(a-expected)<0.01; }
  if(typeof expected==='boolean'){ return actual===expected || String(actual).toUpperCase()===String(expected).toUpperCase(); }
  return String(actual).trim().toLowerCase() === String(expected).trim().toLowerCase();
}
function checkFormulaChallenge(ch){
  const t=ch.target;
  const cell = CTX.wb.activeSheet().cells[t.cell];
  if(!cell) return false;
  const formulaText = (cell.f||'').toUpperCase();
  const formulaNorm = formulaText.replace(/\s+/g,'');
  if(t.mustUse && t.mustUse.length){
    const missing = t.mustUse.some(name=> [name, ...(SAME_AS[name]||[])].every(tok=>{
      const tokUp = tok.toUpperCase();
      const tokNorm = tokUp.replace(/\s+/g,'');
      // Try exact match first (handles multi-word tokens like "GROUP BY"
      // where spacing matters), then fall back to a whitespace-insensitive
      // match so stray/extra spaces around operators don't fail a correct formula.
      return !formulaText.includes(tokUp) && !formulaNorm.includes(tokNorm);
    }));
    if(missing) return false;
  }
  if(cell._isErr) return false;
  if(t.value!==undefined) return valuesMatch(readCell(t.cell), t.value) && worksWithOtherData(ch);
  if(t.patternType==='date-ddmmmyyyy'){
    const v=String(readCell(t.cell));
    return /^\d{2}-[A-Za-z]{3}-\d{4}$/.test(v);
  }
  if(t.spill){
    return t.spill.every((val,i)=>{
      const ref = offsetRef(t.cell, 0, i);
      return valuesMatch(readCell(ref), val);
    });
  }
  if(t.spillRows){
    return t.spillRows.every((row,ri)=> row.every((val,ci)=> valuesMatch(readCell(offsetRef(t.cell, ri, ci)), val)));
  }
  return true;
}
/** Tries the learner's formula and the solution on changed data. A typed-in answer, =IF(TRUE,"High"), or a wrong cell shows up here. */
function worksWithOtherData(ch){
  const solution=solutionOf(ch), sheet=CTX.wb.activeSheet(), at=ch.target.cell;
  const mine=sheet.cells[at] && sheet.cells[at].f;
  if(!solution || !mine) return true;
  const data=Object.entries(ch.grid.data||{}).filter(([ref])=>ref!==at);
  const texts=data.filter(([,v])=>typeof v==='string' && !v.startsWith('=')).map(([,v])=>v);
  const changes=[
    v=> typeof v==='number' ? v*2+3 : v,
    v=> typeof v==='number' ? Math.floor(v/3) : v,
    (v,i)=> typeof v==='string' && i%2===0 && !v.startsWith('=') ? texts[(texts.indexOf(v)+1)%texts.length] : v
  ];
  const run=(formula, change)=>{
    const wb=new Workbook();
    CTX.wb.order.forEach(name=>{
      const from=CTX.wb.sheets[name], copy=wb.add(name, from.cols, from.rows);
      Object.entries(from.cells).forEach(([ref,c])=>{ if(!c.spillFrom && (c.f || !isBlank(c.v))) copy.setRaw(ref, c.f||c.v); });
    });
    const s=wb.sheets[CTX.wb.active]; wb.active=CTX.wb.active;
    data.forEach(([ref,v],i)=> s.setRaw(ref, change(v,i)));
    s.setRaw(at, formula); recalc(wb);
    return toText(s.cells[at]._cache);
  };
  CTX.onlyHere = changes.some(change=>run(mine,change)!==run(solution,change));
  return !CTX.onlyHere;
}
function offsetRef(ref, dr, dc){ const p=parseRef(ref); return makeRef(p.col+dc, p.row+dr); }
/** Every cell of a range such as A1:B4. */
function refsIn(range){
  const [a,b]=range.split(':').map(parseRef), out=[];
  for(let row=a.row;row<=b.row;row++) for(let col=a.col;col<=b.col;col++) out.push({row,col});
  return out;
}
function checkAction(t){
  const sheet=CTX.wb.activeSheet();
  switch(t.action){
    case 'sort': {
      const c0=letterToCol(t.range.split(':')[0].replace(/[0-9]/g,'')), r0=parseInt(t.range.split(':')[0].replace(/[A-Z]/gi,''),10)-1;
      const c1=letterToCol(t.range.split(':')[1].replace(/[0-9]/g,'')), r1=parseInt(t.range.split(':')[1].replace(/[A-Z]/gi,''),10)-1;
      const colIdx = letterToCol(t.col);
      const vals=[]; for(let r=r0;r<=r1;r++){ const cell=sheet.cells[makeRef(colIdx,r)]; vals.push(cell?parseFloat(cell.v):NaN); }
      for(let i=0;i<vals.length-1;i++){ if(t.dir==='desc' ? vals[i]<vals[i+1] : vals[i]>vals[i+1]) return false; }
      return true;
    }
    case 'filter': {
      if(!sheet.filterActive) return false;
      const f = sheet.filters && sheet.filters[t.col];
      if(!f || !f.selected || f.selected.length!==1) return false;
      return String(f.selected[0]).toLowerCase() === String(t.value).toLowerCase();
    }
    case 'condformat': return sheet.condRules.some(r=> r.op===t.op && r.value===t.value && refsIn(t.range).every(p=> p.row>=r.r0 && p.row<=r.r1 && p.col>=r.c0 && p.col<=r.c1));
    case 'validation-list': {
      return refsIn(t.range).every(p=>{ const v=sheet.validations[makeRef(p.col,p.row)]; return !!v && v.type==='list' && t.options.every(o=> v.options.map(x=>x.toLowerCase()).includes(o.toLowerCase())); });
    }
    case 'validation-range': return refsIn(t.range).every(p=>{ const v=sheet.validations[makeRef(p.col,p.row)]; return !!v && v.type==='range' && v.min===t.min && v.max===t.max; });
    case 'findreplace': return (CTX.actionLog||[]).some(a=> a.type==='findreplace' && a.find===t.find && a.repl===t.replace);
    case 'comment': { const cell=sheet.cells[t.cell]; return !!(cell && cell.comment && cell.comment.trim().length>0); }
    case 'protect': {
      const [c0l,r0s]=t.range.split(':')[0].match(/[A-Z]+|\d+/g), [c1l,r1s]=t.range.split(':')[1].match(/[A-Z]+|\d+/g);
      const c0=letterToCol(c0l), c1=letterToCol(c1l), r0=parseInt(r0s)-1, r1=parseInt(r1s)-1;
      for(let c=c0;c<=c1;c++) for(let r=r0;r<=r1;r++){ const cell=sheet.cells[makeRef(c,r)]; if(!cell||!cell.locked) return false; }
      return true;
    }
    case 'pivot': {
      const p=sheet.pivotResult;
      if(!p || !p.rows) return false;
      const wantCols = Array.isArray(t.groupCols) ? t.groupCols : [t.groupCol];
      if(wantCols.length !== p.groupCols.length) return false;
      if(!wantCols.every((g,i)=> p.groupCols[i]===g)) return false;
      // Optional cross-tab "Columns" dimension (only checked if the challenge asks for one).
      if(t.colCols){
        const wantColCols = Array.isArray(t.colCols) ? t.colCols : [t.colCols];
        if(!p.colCols || wantColCols.length!==p.colCols.length || !wantColCols.every((g,i)=> p.colCols[i]===g)) return false;
      }
      // Value fields: accept extra fields the learner added — every REQUIRED
      // field just needs to be present somewhere in the pivot's value fields.
      const fields = (p.valueFields && p.valueFields.length) ? p.valueFields : (p.valueCol ? [{col:p.valueCol, agg:p.agg}] : []);
      const wantFields = t.valueFields ? t.valueFields : (t.valueCol ? [{col:t.valueCol, agg:t.agg}] : []);
      if(!wantFields.every(wf => fields.some(f=> f.col===wf.col && (!wf.agg || f.agg===wf.agg)))) return false;
      // Filters: same "every required filter must be present" rule, extra
      // filters the learner added on top are fine.
      const filters = (p.filters && p.filters.length) ? p.filters : (p.filter ? [{col:p.filter.col, values:[p.filter.val]}] : []);
      const wantFilters = t.filters ? t.filters : (t.filter ? [t.filter] : []);
      if(!wantFilters.every(wf => filters.some(f=> f.col===wf.col && f.values && f.values.length===1 && String(f.values[0]).toLowerCase()===String(wf.val).toLowerCase()))) return false;
      return true;
    }
    case 'chart': {
      const c=sheet.chart;
      if(!c || !c.values || !c.values.length) return false;
      if(t.type && c.type!==t.type) return false;
      return true;
    }
    default: return false;
  }
}

/* ---------------- On success: rewards, achievements, next node ---------------- */
function finalizeChallengeSuccess(){
  const ch=CTX.ch;
  showNextButton();
  if(STATE.completed[ch.id]) return;
  STATE.completed[ch.id] = {hintsUsed:CTX.hintsUsed, wrong:CTX.wrongAttempts};
  bumpStreak();
  trackActivity(1);
  addXP(ch.xp||10);
  addCoins(ch.coins||5);
  unlockAchievement('ch_'+ch.id);
  if(STATE.accuracy.attempts>0 && CTX.hintsUsed===0 && CTX.wrongAttempts===0) unlockAchievement('no_hints');
  if(Object.keys(STATE.completed).filter(k=>k.startsWith('w1c')).length===WORLDS[0].challenges.length) unlockAchievement('sheets_beginner');
  checkFunctionAchievements(ch);
  if(ch.boss) { unlockAchievement('boss_slayer'); confetti(); playSound('victory'); }
  const w = CTX.world;
  const allDone = w.challenges.every(c=> STATE.completed[c.id]);
  if(allDone){
    const noWrong = w.challenges.every(c=> STATE.completed[c.id] && !STATE.completed[c.id].wrong);
    if(noWrong){ unlockAchievement('perfect_world'); STATE.perfectWorlds[w.id]=true; }
    unlockAchievement('world_complete_'+w.id);
    confetti(); playSound('victory');
    toast('🌍 World cleared: '+w.name+'!');
  }
  if(Object.keys(STATE.completed).length===1) unlockAchievement('early_bird');
  if(CTX.wrongAttempts>0) unlockAchievement('comeback');
  saveState();
}
/** The next challenge waits for a tap, so there is time to read why the answer is right. */
function showNextButton(){
  const {world, worldIdx, indexInWorld} = CTX;
  const zone = document.getElementById('submit-zone');
  zone.innerHTML='';
  const btn = document.createElement('button');
  btn.className='btn btn-primary';
  if(indexInWorld+1 < world.challenges.length){
    btn.textContent='Next challenge →';
    btn.onclick=()=>openChallenge(world.id, indexInWorld+1);
  } else if(WORLDS[worldIdx+1]){
    btn.textContent='Next world: '+WORLDS[worldIdx+1].name+' →';
    btn.onclick=()=>openLesson(worldIdx+1);
  } else {
    btn.textContent='Back to the world map';
    btn.onclick=()=>{ renderWorldMap(); showView('view-worldmap'); };
  }
  zone.appendChild(btn);
}
function checkFunctionAchievements(ch){
  const kick=(ch.kicker||'').toUpperCase();
  if(kick.includes('SUM') && ch.id==='w2c1') unlockAchievement('first_sum');
  if(kick==='IF' && ch.id==='w2c4') unlockAchievement('first_if');
  if(ch.id==='w2c1') unlockAchievement('first_formula');
  if(kick.includes('COUNTIF')) unlockAchievement('countif_hunter');
  if(ch.id==='w8c5') unlockAchievement('sumifs_master');
  if(kick.includes('QUERY')) unlockAchievement('query_wizard');
  if(ch.worldId==='w12' || (CTX.world && CTX.world.id==='w12')) unlockAchievement('regex_apprentice');
  if((CTX.world && CTX.world.id==='w17') && ch.boss) unlockAchievement('dashboard_architect');
  if((CTX.world && CTX.world.id==='w18') && ch.boss) unlockAchievement('pivot_master');
}

/* ---------------- Sandbox mode ---------------- */
let SANDBOX_WB=null;
function openSandbox(){
  unlockAchievement('sandbox_visit');
  SANDBOX_WB = SANDBOX_WB || (()=>{ const wb=new Workbook(); wb.add('Sheet1',10,16); wb.add('Sheet2',10,16); recalc(wb); return wb; })();
  CTX = { world:{id:'sandbox'}, ch:{type:'sandbox'}, wb:SANDBOX_WB, hintsUsed:0, wrongAttempts:0, sel:null, activeCell:null, undoStack:[], redoStack:[] };
  clearOtherSheetStages('sandbox-host');
  document.getElementById('sandbox-host').innerHTML='';
  const zone=document.getElementById('sandbox-host');
  renderSheetStage(zone, SANDBOX_WB);
  showView('view-sandbox');
}

/* ---------------- Exam mode ---------------- */
let EXAM = null;
function startExam(){
  unlockAchievement('exam_attempt');
  // Ramp difficulty: question i's candidate pool is capped to the first
  // ~((i+1)/N) share of worlds (plus a little slack so it doesn't feel
  // mechanically staged), widening to the full 19-world pool by the final
  // question. A flat random pull across everything could — and did in
  // testing — put a World 18 formula as question #1, before the player
  // had seen anything close to that level.
  const N = 10;
  const maxWorldIdx = WORLDS.length - 1;
  const used = new Set();
  const qs = [];
  for(let i=0;i<N;i++){
    const frac = (i+1)/N; // 0.1 .. 1.0
    const slack = Math.floor(Math.random()*2); // +0 or +1 world of wiggle room
    const cap = Math.min(maxWorldIdx, Math.max(0, Math.ceil(frac*(maxWorldIdx+1)) - 1) + slack);
    let pool = ALL_CHALLENGES.filter(c => !used.has(c) && c.worldIndex <= cap);
    if(!pool.length) pool = ALL_CHALLENGES.filter(c => !used.has(c));
    if(!pool.length) pool = ALL_CHALLENGES; // exhausted (pool smaller than 10) — allow repeats rather than crash
    const pick = pool[Math.floor(Math.random()*pool.length)];
    used.add(pick);
    qs.push(pick);
  }
  EXAM = { qs, i:0, score:0 };
  showExamQuestion();
  showView('view-exam');
}
function showExamQuestion(){
  const box=document.getElementById('exam-box');
  if(EXAM.i>=EXAM.qs.length){
    box.innerHTML = `<div class="lesson-card" style="text-align:center;">
      <div class="big-icon">🎓</div>
      <h2>${EXAM.score>=7?'Certified!':'Almost there!'}</h2>
      <p>You scored ${EXAM.score} / ${EXAM.qs.length}.</p>
      ${EXAM.score>=7? '<p>You\'ve earned the Excel and Google Sheets certificate.</p>' : '<p>Review a few more worlds and try again — you\'re close!</p>'}
      <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
        <button class="btn btn-amber" onclick="startExam()">🔁 Retake Exam</button>
        <button class="btn btn-primary" onclick="showView('view-home')">Back to Home</button>
      </div>
    </div>`;
    recordExamResult(EXAM.score, EXAM.qs.length);
    if(EXAM.score>=7){ unlockAchievement('exam_pass'); confetti(); playSound('victory'); setTimeout(showCertificate, 900); }
    return;
  }
  const q = EXAM.qs[EXAM.i];
  CTX = { world:{id:'exam'}, ch:q, wb:buildWorkbookFor(q), hintsUsed:0, wrongAttempts:0, sel:null, activeCell:null, undoStack:[], redoStack:[], mcqSelected:null, mcqOrder:null };
  clearOtherSheetStages('exam-box');
  box.innerHTML = `<div class="lesson-card">
    <div class="crumbs">Question ${EXAM.i+1} / ${EXAM.qs.length} · Score so far: ${EXAM.score}</div>
    <h3>${q.title}</h3>
    <p>${q.story}</p>
    <p><b>🎯 ${q.task||''}</b></p>
    <div id="exam-stage"></div>
    <div style="margin-top:16px; text-align:right;"><button class="btn btn-primary" onclick="examSubmit()">Submit Answer →</button></div>
  </div>`;
  const stage=document.getElementById('exam-stage');
  if(q.type==='mcq') renderMCQStage(stage, q); else renderSheetStage(stage, CTX.wb);
}
function examSubmit(){
  const q=EXAM.qs[EXAM.i];
  let ok=false;
  if(q.type==='mcq') ok = CTX.mcqSelected===q.answer;
  else if(q.type==='value') ok = Object.entries(q.target.cells).every(([ref,val])=> valuesMatch(readCell(ref), val));
  else if(q.type==='format'){ const cell=CTX.wb.activeSheet().cell(q.target.cell); ok = Object.entries(q.target.format).every(([k,v])=> !!cell.fmt[k]===!!v); }
  else if(q.type==='action') ok = checkAction(q.target);
  else ok = checkFormulaChallenge(q);
  if(ok) EXAM.score++;
  toast(ok?'✅ Correct':'❌ Incorrect', ok?'':'bad');
  EXAM.i++;
  setTimeout(showExamQuestion, 700);
}

/* ---------------- Boot ---------------- */
function boot(){
  applySettings();
  renderHUD();
  renderWorldMap();
  renderAchievements();
  updateContinueUI();
  document.getElementById('open-dashboard').onclick = ()=>{ showView('view-dashboard'); renderDashboard(); };
  document.getElementById('toggle-timer').onclick = ()=>{
    STATE.settings.timedMode = !STATE.settings.timedMode;
    document.getElementById('toggle-timer').style.opacity = STATE.settings.timedMode ? '1' : '.45';
    saveState();
    toast(STATE.settings.timedMode ? '⏱ Timed mode on (worlds 10+)' : '⏱ Timed mode off');
    if(CTX && CTX.ch){
      const limit = STATE.settings.timedMode ? getTimeLimit(CTX.ch, CTX.worldIdx) : 0;
      if(limit>0) startChallengeTimer(limit); else { clearChallengeTimer(); CTX.timeLimit=0; renderTimerUI(); }
    }
  };
  document.getElementById('toggle-dark').onclick = ()=>{ STATE.settings.dark=!STATE.settings.dark; applySettings(); saveState(); if(STATE.settings.dark) unlockAchievement('dark_mode'); };
  document.getElementById('toggle-sound').onclick = ()=>{ STATE.settings.sound=!STATE.settings.sound; saveState(); toast(STATE.settings.sound?'🔊 Sound on':'🔇 Sound off'); };
  document.getElementById('open-sound-settings').onclick = openSoundSettings;
  const menuToggle = document.getElementById('menu-toggle');
  const topbarControls = document.getElementById('topbarControls');
  const menuToggleIcon = document.getElementById('menuToggleIcon');
  // Simple rotate + fade swap between ☰ and ✕ whenever the mobile menu opens/closes.
  function setMenuOpen(isOpen){
    if(!menuToggle || !topbarControls) return;
    if(topbarControls.classList.contains('open') === isOpen) return;
    topbarControls.classList.toggle('open', isOpen);
    menuToggle.classList.toggle('open', isOpen);
    if(menuToggleIcon){
      menuToggleIcon.style.transform = 'rotate(90deg)';
      menuToggleIcon.style.opacity = '0';
      setTimeout(()=>{
        menuToggleIcon.textContent = isOpen ? '✕' : '☰';
        menuToggleIcon.style.transform = 'rotate(-90deg)';
        requestAnimationFrame(()=>{
          menuToggleIcon.style.transform = 'rotate(0deg)';
          menuToggleIcon.style.opacity = '1';
        });
      }, 160);
    }
  }
  if(menuToggle && topbarControls){
    menuToggle.onclick = (e)=>{ e.stopPropagation(); setMenuOpen(!topbarControls.classList.contains('open')); };
    document.addEventListener('click', (e)=>{
      if(!topbarControls.classList.contains('open')) return;
      if(topbarControls.contains(e.target) || e.target===menuToggle) return;
      setMenuOpen(false);
    });
    // Every control in this dropdown is a one-tap action (stat pills are read-only,
    // everything else is a toggle/button) — so any tap inside it, including on the
    // stat pills that have no handler of their own, should close it. Without this,
    // tapping the stat row (a very natural first tap) left the menu stuck open,
    // since the outside-click listener above deliberately ignores clicks inside it.
    topbarControls.addEventListener('click', ()=> setMenuOpen(false));
    // Belt-and-braces: also close on Escape, and auto-close if the window
    // is resized/rotated past the mobile breakpoint while the menu is open
    // (otherwise it can stay stuck open, invisibly, once the CSS media
    // query stops applying display rules to it).
    document.addEventListener('keydown', (e)=>{ if(e.key==='Escape') setMenuOpen(false); });
    window.addEventListener('resize', ()=>{ if(window.innerWidth>640) setMenuOpen(false); });
  }
  document.getElementById('toggle-contrast').onclick = ()=>{ STATE.settings.highContrast=!STATE.settings.highContrast; applySettings(); saveState(); };
  document.getElementById('toggle-textsize').onclick = ()=>{ STATE.settings.bigText=!STATE.settings.bigText; applySettings(); saveState(); };
  document.getElementById('toggle-ui-skin').onclick = ()=>{ chooseUISkin(); };
  document.getElementById('topbar-reset-progress').onclick = ()=>{ resetProgress(); };
  // Resume exactly where the person left off on refresh/reopen, instead of
  // always dropping back to Home. Only auto-resumes into a challenge that
  // was genuinely left mid-work (lastPlayed + still incomplete) -- a stale
  // lastPlayed from a session finished long ago should not hijack Home.
  if(!resumeInProgress()) showView('view-home');
}
function resumeInProgress(){
  const lp = STATE.lastPlayed;
  if(!lp) return false;
  const w = WORLDS.find(x=>x.id===lp.worldId);
  const ch = w && w.challenges[lp.indexInWorld];
  if(!ch || STATE.completed[ch.id]) return false;
  const worldIdx = WORLDS.indexOf(w);
  if(!STATE.completed['lesson_'+w.id]){ openLesson(worldIdx); return true; }
  openChallenge(lp.worldId, lp.indexInWorld);
  return true;
}
document.addEventListener('DOMContentLoaded', boot);


  // Populate the home-page world preview grid (mirrors the world map — every world)
  document.addEventListener('DOMContentLoaded', ()=>{
    const prev = document.getElementById('world-grid-preview');
    const tag = document.getElementById('journey-tag');
    if(tag) tag.textContent = WORLDS.length+' Worlds';
    WORLDS.forEach((w, idx)=>{
      const card=document.createElement('button');
      card.type='button';
      card.className='world-card';
      card.innerHTML = `<div class="wnum">WORLD ${idx+1}</div><div class="wicon">${w.icon}</div><h3>${w.name}</h3><p>${w.tagline}</p>`;
      card.onclick=()=>{ renderWorldMap(); showView('view-worldmap'); setTimeout(()=>openWorld(idx),50); };
      prev.appendChild(card);
    });
  });
