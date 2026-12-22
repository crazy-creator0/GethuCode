import lessonOrder from 'virtual:python-lesson-order';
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
  // Reorder only the slots for each Python lesson. Keep shared tracks and
  // unrelated languages in their original positions. Unlinked items sort last.
  for (const [id, titles] of Object.entries(lessonOrder)) {
    const track = id === 'python-polyglot' ? 'polyglot-survey' : resolveTrackId(id);
    const rank = new Map(titles.map((title, i) => [title, i]));
    const slots = [];
    loadedChallenges.forEach((c, i) => {
      if (c.track === track && c.id.startsWith(id === 'java' ? 'java-' : 'python-')) slots.push(i);
    });
    const items = slots.map(i => loadedChallenges[i]);
    items.sort((a, b) => (rank.get(a.title) ?? titles.length) - (rank.get(b.title) ?? titles.length));
    slots.forEach((slot, i) => { loadedChallenges[slot] = items[i]; });
  }
}

export function getLanguageChallenges(langId) {
  if (langId === 'python-polyglot') return getTrackChallenges('polyglot-survey', 'python');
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
  return getLanguageChallenges(trackId);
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
