import { isPlayableChallenge } from './challengeHealth.js';

const challengeFiles = import.meta.glob('../../languages/*/challenges/**/*.json', { eager: true, import: 'default' });

let loadedChallenges = null;

// Map new python sub-track IDs to the legacy track values stored in JSON files
const TRACK_ALIASES = {
  'python-foundation': 'python-pt1',
  'python-core': 'python-pt2',
  'python-web': 'python-pt3',
  'python-extras': 'python-pt4'
};

export function resolveTrackId(trackId) {
  return TRACK_ALIASES[trackId] || trackId;
}



function ensureLoaded() {
  if (loadedChallenges) return;
  loadedChallenges = [];
  Object.keys(challengeFiles).forEach(function (path) {
    let data = challengeFiles[path];
    if (data && data.default) {
      data = data.default;
    }
    if (data && data.id && isPlayableChallenge(data)) {
      // Python tracks are now just "python"
      loadedChallenges.push(data);
    }
  });
  // Python challenges follow the lesson order: chapter number, then the lab's topic order.
  // Only those items are reordered, inside the slots they already occupy.
  const TOPIC_ORDER = ['print', 'vars', 'types', 'math', 'string', 'functions', 'input'];
  const key = function (c) {
    const m = /^python-(?:kc-)?c(\d+)([bc])?(?:-(.*))?$/.exec(c.id);
    if (!m) return null;
    const rest = m[3] || '';
    const sub = m[2] === 'b' ? 300 : m[2] === 'c' ? 600 : 0;
    let t = TOPIC_ORDER.findIndex(function (w) { return rest.indexOf(w) === 0; });
    if (t === -1) t = 50;
    if (rest.indexOf('project') === 0) t = 90;
    if (c.id.indexOf('python-kc-') === 0) t = 95;
    if (rest.indexOf('bug') === 0) t = 80;
    return Number(m[1]) * 1000 + sub + t;
  };
  const slots = [];
  const items = [];
  loadedChallenges.forEach(function (c, i) { const k = key(c); if (k !== null) { slots.push(i); items.push({ c: c, k: k, i: i }); } });
  items.sort(function (a, b) { return a.k - b.k || a.i - b.i; });
  slots.forEach(function (slot, j) { loadedChallenges[slot] = items[j].c; });
}

export function getLanguageChallenges(langId) {
  ensureLoaded();
  const resolved = resolveTrackId(langId);
  return loadedChallenges.filter(function (c) {
    return c.track === langId || c.track === resolved;
  });
}

export function getAllChallenges() {
  ensureLoaded();
  return loadedChallenges;
}

export function getChallenge(id) {
  ensureLoaded();
  return loadedChallenges.find(function (c) { return c.id === id; }) || null;
}

export function getChallengeByTrack(trackId) {
  ensureLoaded();
  const resolved = resolveTrackId(trackId);
  return loadedChallenges.filter(function (c) { return c.track === trackId || c.track === resolved; });
}

// For universal tracks (sql, testing, devops, security, polyglot), return
// language-specific challenges when a language is selected.
// Challenges are matched by having track === trackId AND id starting with langId + '-'
export function getTrackChallenges(trackId, langId) {
  if (!langId || !trackId) return [];
  ensureLoaded();
  return loadedChallenges.filter(function (c) {
    return c.track === trackId && c.id.startsWith(langId + '-');
  });
}

export function getLanguageMeta(langId) {
  const files = import.meta.glob('../../languages/*/meta.json', { eager: true, import: 'default' });
  const path = Object.keys(files).find(function (p) { return p.indexOf('/' + langId + '/') !== -1; });
  return path ? files[path] : null;
}
