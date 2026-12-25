import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { isPlayableChallenge } from './js/data/challengeHealth.js';

/** What lists, search and progress need. Everything else comes with the track, see js/data/catalog.js. */
const INDEX_FIELDS = ['id', 'track', 'title', 'type', 'difficulty', 'concepts', 'level', 'assessment', 'alt', 'language', 'lang'];
const NAME = 'virtual:exercises';

/** JavaScript source of a value. Some test cases hold small functions, which JSON can't write. */
export function toSource(value) {
  if (typeof value === 'function') return '(' + value + ')';
  if (Array.isArray(value)) return '[' + value.map(toSource).join(',') + ']';
  if (value && typeof value === 'object') return '{' + Object.entries(value).map(([k, v]) => JSON.stringify(k) + ':' + toSource(v)).join(',') + '}';
  return value === undefined ? 'undefined' : Object.is(value, -0) ? '-0' : typeof value === 'number' ? String(value) : JSON.stringify(value);
}

/** A short fingerprint of what the learner has to do. It is stored with every attempt, so a later change of the task is visible. */
export const versionOf = c => createHash('sha256').update(toSource([c.prompt, c.code, c.options, c.starterCode, c.testCases])).digest('hex').slice(0, 6);

function languageExercises() {
  const root = path.resolve('languages');
  return fs.readdirSync(root, { recursive: true }).map(f => f.split(path.sep).join('/'))
    .filter(f => /^[^/]+\/challenges\/.+\.json$/.test(f)).sort()
    .map(f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')))
    .filter(c => c.id && isPlayableChallenge(c));
}

/**
 * Splits the exercises for the browser: a small index with every exercise, and one file with the rest for each track.
 * The unit tests ask for `whole`, so that they see every exercise at once.
 */
export function exerciseFiles({ whole = false } = {}) {
  let load = () => import('./js/data/challenges.js');
  const parts = async () => {
    const web = (await load()).CHALLENGES, lang = languageExercises(), tracks = new Map();
    for (const c of [...web, ...lang]) {
      if (!tracks.has(c.track)) tracks.set(c.track, {});
      tracks.get(c.track)[c.id] = Object.fromEntries(Object.entries({ ...c, v: versionOf(c) }).filter(([k]) => !INDEX_FIELDS.includes(k)));
    }
    return { web, lang, tracks };
  };
  const index = list => 'JSON.parse(' + JSON.stringify(JSON.stringify(list.map(c => Object.fromEntries(INDEX_FIELDS.filter(k => c[k] !== undefined).map(k => [k, c[k]]))))) + ')';
  return {
    name: 'exercise-files',
    configureServer(server) {
      load = () => server.ssrLoadModule('/js/data/challenges.js');
      server.watcher.on('change', file => {
        if (!/[\\/](js[\\/]data|languages)[\\/]/.test(file)) return;
        for (const [id, mod] of server.moduleGraph.idToModuleMap) if (id.startsWith('\0' + NAME)) server.moduleGraph.invalidateModule(mod);
      });
    },
    resolveId(id) {
      if (id.startsWith(NAME)) return '\0' + id;
    },
    async load(id) {
      if (!id.startsWith('\0' + NAME)) return;
      if (whole) return `import { CHALLENGES as WEB } from '/js/data/challenges.js';\nimport { versionOf } from '/exerciseFiles.js';\nconst LANG = ${toSource(languageExercises())};\nfor (const c of [...WEB, ...LANG]) c.v = versionOf(c);\nexport { WEB, LANG };\nexport const PARTS = {};`;
      const { web, lang, tracks } = await parts();
      const track = id.slice(NAME.length + 2);
      if (track) return 'export default ' + toSource(tracks.get(track));
      return `export const WEB = ${index(web)};\nexport const LANG = ${index(lang)};\nexport const PARTS = {\n` +
        [...tracks.keys()].map(t => `  ${JSON.stringify(t)}: () => import(${JSON.stringify(NAME + '/' + t)}),\n`).join('') + '};';
    }
  };
}
