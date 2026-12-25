/**
 * The knowledge checks at the end of a chapter (no DOM). Each question gives its points once.
 * state._quiz: { 'lesson:hash of the question': true }  questions that were answered correctly
 */
import { LESSON_QUIZZES } from '../data/lessonQuizzes.js';
import { textHash } from '../utils/hash.js';

export const QUIZ_XP = 10;
export const quizKey = (lessonId, quiz) => lessonId + ':' + textHash(quiz.q);

export const quizSolved = (state, lessonId, quiz) => !!(state._quiz && state._quiz[quizKey(lessonId, quiz)]);

/** Marks a question as answered. Gives the points that it earned: 0 when it was answered before. */
export function solveQuiz(state, lessonId, quiz) {
  if (quizSolved(state, lessonId, quiz)) return 0;
  state._quiz = state._quiz || {};
  state._quiz[quizKey(lessonId, quiz)] = true;
  state.lessonXp = (state.lessonXp || 0) + QUIZ_XP;
  return QUIZ_XP;
}

/** Points of the learner in one lesson. */
export const lessonPoints = (state, lessonId) => QUIZ_XP * (LESSON_QUIZZES[lessonId] || []).filter(q => quizSolved(state, lessonId, q)).length;
