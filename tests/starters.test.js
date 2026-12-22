import { describe, it, expect, beforeAll } from 'vitest';

let isUntouchedStarter, challenges;
beforeAll(async () => {
  ({ isUntouchedStarter } = await import('../js/data/challengeHealth.js'));
  challenges = (await import('../js/data/challengeLoader.js')).getAllChallenges();
});

describe('starter code', () => {
  it('does not run the tests before the learner writes something', () => {
    const rps = challenges.find(c => c.id === 'python-c2-rps');
    expect(isUntouchedStarter(rps, rps.starterCode)).toBe(true);
    expect(isUntouchedStarter(rps, '\n' + rps.starterCode.replace(/\n/g, '\r\n') + '  \n')).toBe(true);
    expect(isUntouchedStarter(rps, rps.solutionCode)).toBe(false);
  });

  it('still lets a "fix the bug" starter run as it is', () => {
    const bugs = challenges.filter(c => c.id.startsWith('python-') && /starter code has a bug|spot the bug/i.test(c.prompt + c.title) && c.type === 'code');
    expect(bugs.length).toBeGreaterThan(20);
    bugs.forEach(c => expect(isUntouchedStarter(c, c.starterCode), c.id).toBe(false));
  });

  it('gives no half-solved starter in the practice ladder', () => {
    const ladder = challenges.filter(c => /^python-c\w+-p-/.test(c.id) && !/starter code has a bug/.test(c.prompt));
    expect(ladder.length).toBeGreaterThan(90);
    ladder.forEach(c => expect(c.starterCode, c.id).toMatch(/^(?:async )?def .*:\n {4}# your code here\n {4}pass$/));
  });
});
