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

/** The track that shows an exercise: the older data files call the Python tracks python-pt1 to python-pt4. */
export function trackIdOf(challenge) {
  return Object.keys(TRACK_ALIASES).find(id => TRACK_ALIASES[id] === challenge.track) || challenge.track;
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

