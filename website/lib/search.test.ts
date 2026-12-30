import { expect, test } from 'vitest';
import { loadSkills } from './skills';
import { EXAMPLES, searchSkills } from './search';
import { getSteps } from './skills';

const skills = loadSkills();
const top = (q: string, n = 3) => searchSkills(skills, q).slice(0, n).map((s) => s.name);

test.each(EXAMPLES)('"$text" finds $expect', ({ text, expect: name }) => {
  expect(top(text)).toContain(name);
});
test('an exact name wins', () => expect(top('humanizer', 1)).toEqual(['humanizer']));
test('nonsense and filler words match nothing', () => {
  expect(searchSkills(skills, 'zzzz')).toEqual([]);
  expect(searchSkills(skills, 'please help me with the')).toEqual([]);
});
test('an empty search returns every skill', () => expect(searchSkills(skills, '  ')).toHaveLength(skills.length));
test('steps are the real section headings, not code comments', () => {
  expect(getSteps('# T\n## 1. `Plan` it\n```\n## no\n```\n## Check\n')).toEqual(['Plan it', 'Check']);
});
test("Ajit's own skills rank below general ones", () => {
  const found = searchSkills(skills, 'make a launch video').slice(0, 5);
  expect(found.some((s) => s.personal)).toBe(false);
});
