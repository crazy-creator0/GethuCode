/** A download link under every complete Java file of the lesson that runs on the learner's computer. */
export function mountJavaDownloads(root) {
  for (const block of root.querySelectorAll('.live-code-block.is-local')) {
    const source = block.querySelector('pre code')?.textContent || '';
    const name = /^\/\/ (Main|\w+Lab)\.java\r?\n/.exec(source)?.[1];
    if (!name || block.querySelector('a[download]')) continue;
    const link = document.createElement('a');
    link.download = name + '.java';
    link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(source);
    link.textContent = 'Download ' + link.download;
    const note = block.querySelector('.code-local-note');
    note.replaceChildren(link, document.createTextNode(' · JDK 21 · ' + (name === 'DeskClientLab' ? 'Start the local reservation service first. ' : '') + 'Run java -ea ' + link.download));
  }
}
