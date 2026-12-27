import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.es2021,
      },
    },
    rules: {
      // Style debt in the large legacy files: warn so CI can deploy; real bugs (no-undef etc.) stay errors.
      'no-var': 'warn',
      'no-useless-escape': 'warn',
      'no-empty': 'warn',
      'no-control-regex': 'warn',
      'no-case-declarations': 'warn',
      'prefer-const': 'warn',
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-undef': 'error',
      'eqeqeq': ['error', 'always', { null: 'ignore' }],
      'no-eval': 'warn',
      'curly': ['warn', 'multi-line'],
      'no-throw-literal': 'error',
      'prefer-template': 'warn',
      'prefer-arrow-callback': 'warn',
      'no-constant-condition': ['error', { checkLoops: false }],
      'no-prototype-builtins': 'off',
    },
  },
  {
    files: ['**/*.cjs', 'vite.config.js', 'vitest.config.js', 'scripts/*java*.mjs', 'scripts/shop/**/*.js'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ['**/*.cjs'],
    languageOptions: { sourceType: 'commonjs' },
  },
  {
    // The Excel page: plain scripts that share their names, called from onclick attributes in the page.
    files: ['public/excel/*.js'],
    languageOptions: {
      sourceType: 'script',
      globals: Object.fromEntries([
        'WORLDS', 'ALL_CHALLENGES', 'ACHIEVEMENTS', 'EXCEL_NOTES', 'EXCEL_CHALLENGE_NOTES', 'SAME_AS', 'solutionOf', 'Workbook', 'recalc', 'parseRef', 'makeRef',
        'colToLetter', 'letterToCol', 'stripDollars', 'matchCriterion', 'toText', 'textToNumber', 'isoToDate', 'isNumeric', 'isBlank', 'DEMO_IMPORT_URL',
        'toast', 'computePivotSheet', 'Sheet', 'roundTo', 'translateFormulaRefs', 'dropSpills', 'resizeSheet', 'followMovedCells', 'renameSheetIn',
        'compareForSort', 'fillValue', 'shownDecimals', 'showNumber', 'single'
      ].map(name => [name, 'writable'])),
    },
    rules: { 'no-unused-vars': 'off', 'no-redeclare': 'off', 'prefer-template': 'off' },
  },
  {
    files: ['tests/**/*.js'],
    languageOptions: { globals: { ...globals.vitest } },
  },
  {
    ignores: ['dist/', 'public/go-runtime/', 'public/csharp-runtime/', 'public/ruby-runtime/', 'public/kotlin-runtime/', 'public/swift-runtime/', 'public/rust-runtime/', 'node_modules/', 'vendor/', '*.json', '*.md'],
  },
];
