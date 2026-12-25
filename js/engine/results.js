import { STATE } from './app-context.js';
import { startRedo } from './drill.js';

/** The last test result of each exercise since the page was opened. */
export const CODE_RESULTS = {};

/** Shows a solved exercise as if it were new. The old code is kept until the redo ends. */
export function beginRedo(id) {
  if (STATE.redo && STATE.redo[id]) return;
  delete CODE_RESULTS[id];
  startRedo(STATE, id);
}
