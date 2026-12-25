/** Tasks for the daily drill (js/engine/drill.js): repair one, build one. The exam stays out of it. */
export const SOLO_PLAN = {
  fix: ['c6-warmest', 'c6-remove', 'c6-scores', 'c3-receipt', 'c6-seats', 'c6-paise', 'c6-memory', 'c7-parking', 'c7-room', 'c7-report'].map(id => 'solo-' + id),
  build: ['c1-share', 'c8-shrink', 'c9-robot', 'c9-room', 'c8-sort', 'c9-undo', 'c9-order', 'c9-calc'].map(id => 'solo-' + id)
};
