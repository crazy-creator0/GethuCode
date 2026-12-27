/** Three easy questions for someone who does not know which road to take. No DOM, so tests can import it. */

/** `road` is a key of GOAL_INTRO (backend, frontend, data), or null for "I don't know". */
export const PATH_QUESTIONS = [
  { ask: 'What sounds like the most fun?', options: [
    { text: 'Make a page look good and react when people tap', icon: '🎨', road: 'frontend' },
    { text: 'Find the answer that is hidden in a lot of numbers', icon: '📊', road: 'data' },
    { text: 'Make a machine that does its job when nobody looks', icon: '🛠️', road: 'backend' },
    { text: 'I don\'t know yet', icon: '🤷', road: null }
  ] },
  { ask: 'A friend opens a tea shop. Which job do you take?', options: [
    { text: 'Make the menu page that customers see on their phone', icon: '📱', road: 'frontend' },
    { text: 'Work out which tea earns the most money', icon: '🍵', road: 'data' },
    { text: 'Make sure that every order is saved and nobody pays twice', icon: '🧾', road: 'backend' },
    { text: 'Any of them', icon: '🤷', road: null }
  ] },
  { ask: 'Have you written code before?', options: [
    { text: 'No, never', icon: '🌱', level: 'never' },
    { text: 'A little', icon: '🌿', level: 'little' },
    { text: 'Yes, I can write small programs', icon: '🌳', level: 'yes' }
  ] }
];

/** `answers`: the picked option of every question, as an index. Returns { road, why, also, check }. */
export function suggestRoad(answers) {
  const [fun, job, code] = PATH_QUESTIONS.map((q, i) => q.options[answers[i]]);
  const road = fun.road || job.road || (code.level === 'never' ? 'data' : 'frontend');
  const why = fun.road && fun.road === job.road ? 'Both of your answers point to this road.'
    : fun.road ? 'This is the road for what sounds like fun to you.'
      : job.road ? 'This is the job that you picked in the tea shop.'
        : code.level === 'never' ? 'You have no favourite yet. This road begins without programming, so it is an easy one to try.'
          : 'You have no favourite yet. On this road you see your result on the page at once.';
  return {
    road, why,
    also: job.road && job.road !== road ? job.road : null, // the second answer liked another road
    check: code.level !== 'never' // someone who can code a little may start at a later stage
  };
}
