import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { LESSONS } from '../js/data/lessons.js';
import { LESSON_QUIZZES } from '../js/data/lessonQuizzes.js';

describe('knowledge checks in lessons', () => {
  for (const [id, quizzes] of Object.entries(LESSON_QUIZZES)) {
    it(`${id}: every question stands after a chapter that teaches it`, () => {
      const lesson = LESSONS.find(l => l.id === id);
      expect(lesson, 'the lesson exists').toBeTruthy();
      const chapters = fs.readFileSync(lesson.path, 'utf8').split(/\n(?=## )/).filter(part => /^## /m.test(part));
      for (const quiz of quizzes) {
        const chapter = chapters[quiz.after - 1];
        expect(chapter, quiz.q).toBeTruthy();
        expect(quiz.options[quiz.answer], quiz.q).toBeTruthy();
        if (quiz.topic) expect(chapter.toLowerCase().includes(quiz.topic.toLowerCase()), `chapter ${quiz.after} teaches ${quiz.topic}`).toBe(true);
      }
    });
  }
});
