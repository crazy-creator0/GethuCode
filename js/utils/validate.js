export const STATE_SCHEMA = {
  version: 'number',
  progress: 'object',
  unlockedTiers: 'object',
  testAnswers: 'object',
  testPhase: 'object',
  testFailedQs: 'object',
  testRetries: 'object',
  testShuffle: 'object',
  knowledgeCheckQueue: 'array',
  knowledgeCheckDone: 'object',
  failedTestCount: 'number',
  skippedChallenges: 'object',
  langPref: 'string',
  langPickerSeen: 'boolean',
  theme: 'string',
  bookmarks: 'array',
  notes: 'object',
  lessonXp: 'number',
  capstone: 'object',
  createdAt: 'number',
  achievements: 'array',
  tierUnlocksSeeded: 'boolean',
  codelabProjects: 'object',
  failedTestQs: 'object'
};

const ALLOWED_KEYS = Object.keys(STATE_SCHEMA);

function isType(val, type) {
  if (type === 'object') return val !== null && typeof val === 'object' && !Array.isArray(val);
  if (type === 'string') return typeof val === 'string';
  if (type === 'number') return typeof val === 'number';
  if (type === 'boolean') return typeof val === 'boolean';
  if (type === 'array') return Array.isArray(val);
  return false;
}

/** Validate an imported state object against the schema. Returns { valid, error }. */
export function validateStateImport(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { valid: false, error: 'Import must be a JSON object' };
  }
  if (typeof data.version !== 'number' || data.version < 1) {
    return { valid: false, error: 'Missing or invalid version number' };
  }
  if (!data.progress || typeof data.progress !== 'object' || Array.isArray(data.progress)) {
    return { valid: false, error: 'Missing or invalid progress data' };
  }
  for (var key in data) {
    // UI flags such as _py_group_open or _bridge_seen_3 are saved too; exports must re-import.
    if (ALLOWED_KEYS.indexOf(key) === -1 && !/^_[A-Za-z0-9_]+$/.test(key)) {
      return { valid: false, error: 'Unrecognized field: "' + key + '"' };
    }
    var expectedType = STATE_SCHEMA[key];
    if (expectedType && !isType(data[key], expectedType)) {
      return { valid: false, error: 'Field "' + key + '" has wrong type (expected ' + expectedType + ')' };
    }
  }
  return { valid: true };
}
