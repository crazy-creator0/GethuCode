/**
 * "Where should I start?" (no DOM): two questions per stage of a goal, from easy to hard. The check stops at the
 * first stage with a wrong answer, and that stage is the suggested start. It never locks or completes anything.
 */
import { trackChallenges } from './core.js';
import { chapterOf } from '../data/placement.js';

export const PER_STAGE = 2;
const MAX_STAGES = 5;

/** The questions of one stage: one from its middle and one from its end, so that both halves are covered. */
function questionsOf(stage, asked) {
  const list = stage.items.filter(it => it.track && !it.optional && !it.challenge && !it.days).flatMap(it =>
    trackChallenges(it.track).filter(c => c.type === 'mcq' && !c.assessment && !asked.has(c.id) &&
      (!it.chapters || it.chapters.includes(String(chapterOf(c, it.lesson || it.track))))));
  if (list.length < PER_STAGE) return [];
  return Array.from({ length: PER_STAGE }, (_, i) => list[Math.floor((i + 1) * (list.length - 1) / PER_STAGE)]);
}

/** [{ stage: index, c }], for the stages at the start of the goal that have questions. */
export function startQuestions(goal) {
  const out = [];
  for (const [stage, st] of goal.stages.entries()) {
    const list = questionsOf(st, new Set(out.map(q => q.c.id)));
    if (!list.length || stage >= MAX_STAGES) break; // nothing after a stage without questions can be judged
    out.push(...list.map(c => ({ stage, c })));
  }
  return out;
}

/**
 * answers: true or false for each question so far.
 * Gives { next } with the index of the question to ask, or { start } with the stage to start at.
 */
export function judge(questions, answers) {
  const miss = answers.indexOf(false);
  if (miss !== -1) return { start: questions[miss].stage };
  if (answers.length < questions.length) return { next: answers.length };
  return { start: questions.at(-1).stage + 1 };
}
