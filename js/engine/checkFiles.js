/**
 * Downloads files and refuses them when their SHA-256 differs from the known one (engineHashes.js).
 * The engine then loads them again from the browser's cache: these addresses carry a version and never change.
 */
export function checkFiles(base, files) {
  return Promise.all(Object.entries(files).map(async ([path, hash]) => {
    const r = await fetch(base + path, { integrity: 'sha256-' + hash });
    if (!r.ok) throw new Error('Download failed (' + r.status + ')');
    await r.arrayBuffer();
  }));
}
