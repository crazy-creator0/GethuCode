/** Stable chapter key: '4B' for "Chapter 4B — Recursion", '3' for "Day 3 — ...", else the slug. */
export function chapterKey(chapter) {
  const m = /^\W*(?:Chapter|Day)\s+(\d+[A-Z]?)\b/i.exec(chapter.title || '');
  return m ? m[1].toUpperCase() : chapter.slug;
}
