export const VIEW = {
  current: null,
  track: null,
  challenge: null,
  lesson: null,
  showingPathSelection: false,
  showingLangSettings: false,
  showingCapstoneResult: false,
  showingPicker: false,
  labOf: null, // exercise id: open the lesson at the lab that holds it; consumed by renderLesson
  labLink: null, // 'chapter/lab' from a #lab/ link in another lesson; consumed by renderLesson
  openExercise: null, // exercise id: open inside the lesson, under its card (render/inlineExercise.js)
  chapterIdx: null // set by sidebar chapter click; consumed by renderLesson
};
