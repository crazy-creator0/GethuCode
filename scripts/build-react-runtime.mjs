/* global process */
/**
 * Builds vendor/react-runtime.js: React + ReactDOM as one classic script that sets
 * window.React and window.ReactDOM. Lesson previews and React exercises load it inside
 * sandboxed iframes. Development build on purpose: learners see React's helpful warnings
 * (missing keys, bad hooks) instead of minified error codes.
 * Run: node scripts/build-react-runtime.mjs   (after changing the react version)
 */
import { build } from 'esbuild';
import fs from 'node:fs';

const entry = `
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import * as ReactDOMClient from 'react-dom/client';
window.React = React;
window.ReactDOM = Object.assign({}, ReactDOM, ReactDOMClient);
`;
const version = JSON.parse(fs.readFileSync('node_modules/react/package.json', 'utf8')).version;
await build({
  stdin: { contents: entry, resolveDir: process.cwd(), loader: 'js' },
  bundle: true,
  format: 'iife',
  minifyWhitespace: true,
  minifySyntax: true,
  define: { 'process.env.NODE_ENV': '"development"' },
  banner: { js: `/* React ${version} + ReactDOM (development build) for GethuCode previews. MIT License, Copyright (c) Meta Platforms, Inc. and affiliates. */` },
  outfile: 'vendor/react-runtime.js',
  logLevel: 'info'
});
