import { loadProgress } from './state.js';

export const STATE = loadProgress();
export let PENDING_RESPONSE = null;
export let LAST_RESULT = null;
export function setPendingResponse(val) { PENDING_RESPONSE = val; }
export function setLastResult(val) { LAST_RESULT = val; }
export const ERROR_LOG_KEY = 'webdev_error_log';
export const MAX_ERROR_LOG = 50;

