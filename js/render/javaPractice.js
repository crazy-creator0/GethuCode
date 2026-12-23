// Derive this view from the same saved attempts as the rest of the course.
export function javaReview(challenges, state) {
  const result = { repairs: 0, solved: 0, hints: 0, unaided: 0, review: [] };
  for (const c of challenges) {
    const record = state.progress?.[c.id];
    const hints = Number(state.hintsShown?.[c.id]) || 0;
    const repair = c.title.startsWith('Spot the Bug');
    if (repair) {
      result.repairs++;
      if (record?.pass) result.solved++;
    }
    if (hints) result.hints++;
    if (record?.pass && c.type === 'code' && !hints) result.unaided++;
    if (record?.pass || !record?.attempts) continue;
    result.review.push({ id: c.id, title: c.title, topic: c.concepts?.[0] || 'Java', attempts: record.attempts });
  }
  result.review.sort((a, b) => b.attempts - a.attempts);
  return result;
}

export function javaPracticeCard(challenges, state) {
  const stats = javaReview(challenges, state);
  const card = document.createElement('details');
  card.className = 'recall-card';
  const heading = document.createElement('summary');
  heading.textContent = `Java practice · ${stats.solved}/${stats.repairs} bugs repaired · ${stats.review.length} to revisit`;
  const text = document.createElement('p');
  text.textContent = `${stats.unaided} coding tasks passed without recorded hints. Hints opened on ${stats.hints} activities. These counts describe this saved history. The score uses each skill’s pass fraction times its weight, rounded down after summing. Revision and local evidence do not earn automatic credit.`;
  card.append(heading, text);
  for (const item of stats.review.slice(0, 3)) {
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn outline';
    retry.dataset.cid = item.id;
    retry.textContent = `${item.topic} · ${item.title} · ${item.attempts} attempts`;
    card.append(retry);
  }
  return card;
}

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
