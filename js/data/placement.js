/**
 * Where an exercise belongs. The lesson text decides: an exercise stands in the chapter that links it
 * ("**→ Challenge: Title**"), and the exercises of a track come in the order of those links.
 * Every list, number and "next exercise" uses this one rule.
 */
import lessonOrder from 'virtual:lesson-order';

const ID_CHAPTER = /^[a-z]+-(?:kc-)?c(\d+)([bc])?(?:-|$)/;
const place = new Map(); // lesson id -> Map(title -> { chapter, rank })

/** The title in the lesson text. Tasks in several languages are linked once, without the language. */
const linkTitle = c => (c.alt ? c.title.replace(/ \([^()]+\)$/, '') : c.title);

function placesOf(lessonId) {
  if (!place.has(lessonId)) {
    const titles = new Map();
    for (const [chapter, , list] of lessonOrder[lessonId] || []) {
      for (const title of list) if (!titles.has(title)) titles.set(title, { chapter, rank: titles.size });
    }
    place.set(lessonId, titles);
  }
  return place.get(lessonId);
}

function placeOf(c, lessonId) {
  const places = placesOf(lessonId);
  return places.get(c.title) || places.get(linkTitle(c)) || null;
}

/** 3 for python-c3-list or an exercise that Chapter 3 links, '4B' for python-c4b-power, else null. */
export function chapterOf(c, lessonId) {
  const m = ID_CHAPTER.exec(c && c.id || '');
  const key = m ? m[1] + (m[2] || '').toUpperCase() : c && placeOf(c, lessonId || c.track)?.chapter;
  if (!key || !/^\d/.test(key)) return null;
  return /^\d+$/.test(key) ? Number(key) : key;
}

/** The heading of a chapter in the lesson, e.g. 'Recursion' for '4B' of the Python Foundations. */
export function chapterTitle(lessonId, key) {
  return (lessonOrder[lessonId] || []).find(([k]) => k === String(key))?.[1] || '';
}

/** The exercises in the order of the lesson. What the lesson does not link comes last, in its old order. */
export function inLessonOrder(list, lessonId) {
  const rank = c => placeOf(c, lessonId)?.rank ?? Infinity;
  return list.map((c, i) => [rank(c), i, c]).sort((a, b) => (a[0] === b[0] ? 0 : a[0] - b[0]) || a[1] - b[1]).map(x => x[2]);
}
