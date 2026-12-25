/**
 * Every exercise, as a small entry: id, title, track, type, level and concepts. That is enough for lists and progress.
 * The task, the starter code, the tests and the solution of a track come with loadTracks(), into the same objects.
 * The entries are made by exerciseFiles.js from challenges.js and languages/*\/challenges.
 */
import { WEB, LANG, PARTS } from 'virtual:exercises';

/** Exercises of the web tracks, and of the languages that have their own data module. */
export const CHALLENGES = WEB;
/** Exercises that are stored as JSON files under languages/. */
export const LANGUAGE_CHALLENGES = LANG;

const waiting = new Set(Object.keys(PARTS));
const loading = new Map();

const HEAVY = ['prompt', 'options', 'starterCode', 'testCases', 'solutionCode', 'hints', 'explanation', 'code', 'whyMatters'];
if (import.meta.env?.DEV && waiting.size) {
  // While developing, say where the page uses an exercise before its track is there.
  for (const c of [...WEB, ...LANG]) for (const k of HEAVY) {
    Object.defineProperty(c, k, { configurable: true, get() { console.error('Exercise ' + c.id + ' is not loaded, but .' + k + ' was read', new Error().stack); return undefined; } });
  }
}

/** True when all the exercises of these tracks can be opened. */
export const tracksReady = tracks => !tracks.some(t => waiting.has(t));

function loadTrack(track) {
  if (!loading.has(track)) {
    const job = PARTS[track]().then(({ default: rest }) => {
      for (const c of [...WEB, ...LANG]) {
        if (c.track !== track) continue;
        for (const k of HEAVY) if (!Object.getOwnPropertyDescriptor(c, k)?.value) delete c[k];
        Object.assign(c, rest[c.id]);
      }
      waiting.delete(track);
    });
    job.catch(() => loading.delete(track)); // the next try downloads again
    loading.set(track, job);
  }
  return loading.get(track);
}

/** Loads the full exercises of some tracks (values of `track` in the data). */
export const loadTracks = tracks => Promise.all(tracks.filter(t => waiting.has(t)).map(loadTrack));
export const loadAllTracks = () => loadTracks([...waiting]);
