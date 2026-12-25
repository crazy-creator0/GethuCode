/**
 * The big pages are separate files that load on first use, together with the exercises they show.
 * openPage() gives the page's module, or null while something is still on its way: then the caller shows
 * loadingNote(), and the app is drawn again as soon as everything is there.
 */
import { loadAllTracks, loadTracks, tracksReady } from '../data/catalog.js';

const FILES = {
  lesson: () => import('./reader.js'),
  exercise: () => import('./challenge.js'),
  codeLab: () => import('./playgroundPage.js'),
  list: async () => ({}) // a list of exercises needs no file of its own
};
const modules = {};
let failed = false;

export function openPage(name, tracks, redraw) {
  if (modules[name] && tracksReady(tracks)) return modules[name];
  if (failed) return null;
  Promise.all([FILES[name](), loadTracks(tracks)]).then(([page]) => { modules[name] = page; }, () => { failed = true; }).then(redraw);
  return null;
}

export function loadingNote() {
  const box = document.createElement('div');
  box.className = 'page-loading';
  box.setAttribute('role', 'status');
  if (!failed) { box.textContent = 'Loading…'; return box; }
  box.innerHTML = '<b>📡 This page could not load.</b><p>Check your internet and try again. Your progress is safe.</p><button type="button" class="btn primary">Try again</button>';
  box.querySelector('button').onclick = () => location.reload(); // a browser never asks twice for a file that failed
  return box;
}

/** Everything at once, for the browser tests that call renderPanel() and read the result directly. */
export async function loadAllPages() {
  await Promise.all([loadAllTracks(), ...Object.keys(FILES).map(async name => { modules[name] = await FILES[name](); })]);
}
