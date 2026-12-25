/**
 * The backup file: the progress plus what lives under its own key in the browser (review cards and the goal).
 * Those two start with an underscore, so older versions of the app still accept the file and just skip them.
 */
import { STATE_SCHEMA } from '../utils/validate.js';
import { restoreProgress } from './state.js';

export const RECALL_KEY = 'gethucode.recall.v1';
export const GOAL_KEY = 'gethucode.goal';

const get = key => { try { return localStorage.getItem(key); } catch { return null; } };

/** Only cards with a real level and date; anything else in the file is dropped. */
function cleanRecall(cards) {
  if (!cards || typeof cards !== 'object' || Array.isArray(cards)) return null;
  return Object.fromEntries(Object.entries(cards)
    .filter(([, c]) => c && Number.isInteger(c.level) && Number.isFinite(c.due))
    .map(([id, c]) => [id, { level: c.level, due: c.due }]));
}

export function makeBackup(state) {
  const backup = { ...state };
  let cards = null;
  try { cards = cleanRecall(JSON.parse(get(RECALL_KEY))); } catch { /* unreadable cards are not worth a broken backup */ }
  if (cards) backup._recall = cards;
  const goal = get(GOAL_KEY);
  if (goal) backup._goal = goal;
  return backup;
}

/** Replaces the progress on this device. The file has passed validateStateImport(). Old files have no cards or goal. */
export function restoreBackup(state, file) {
  const progress = Object.fromEntries(Object.entries(file).filter(([key]) => Object.hasOwn(STATE_SCHEMA, key)));
  if (!restoreProgress(state, progress)) return false;
  try {
    const cards = cleanRecall(file._recall);
    if (cards) localStorage.setItem(RECALL_KEY, JSON.stringify(cards));
    if (typeof file._goal === 'string') localStorage.setItem(GOAL_KEY, file._goal);
  } catch { /* the progress itself is saved */ }
  return true;
}
