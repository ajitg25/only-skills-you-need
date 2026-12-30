import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { installCommand, loadSkills, resolveSkillLink } from './skills';

let dir: string;
beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skills-')); });
afterEach(() => { fs.rmSync(dir, { recursive: true, force: true }); });

function add(name: string, description = 'Does a thing. Use when needed.') {
  fs.mkdirSync(path.join(dir, name));
  fs.writeFileSync(path.join(dir, name, 'SKILL.md'), `---\nname: ${name}\ndescription: >-\n  ${description}\n---\n\n# Title\n\nBody\n`);
}

test('hidden skills are never loaded', () => {
  add('humanizer');
  add('faceless-reel-script-studio');
  add('x-creator-paid-deals-guide');
  expect(loadSkills(dir).map((s) => s.name)).toEqual(['humanizer']);
});

test('a new skill with no catalog entry uses its own description', () => {
  add('brand-new');
  expect(loadSkills(dir)[0]).toMatchObject({
    name: 'brand-new', category: 'Other', personal: false,
    summary: 'Does a thing.', description: 'Does a thing. Use when needed.',
  });
});

test('front matter is not part of the body', () => {
  add('humanizer');
  expect(loadSkills(dir)[0].body.trim()).toBe('# Title\n\nBody');
});

test('vendored skills carry their author and personal ones are marked', () => {
  add('humanizer');
  add('reel-script');
  const [humanizer, reel] = loadSkills(dir);
  expect(humanizer.credit).toEqual({ author: 'Siqi Chen', url: 'https://github.com/blader/humanizer', license: 'MIT' });
  expect(reel.personal).toBe(true);
});

test('no skills is an error', () => {
  expect(() => loadSkills(dir)).toThrow('No skills found');
});

test('install commands', () => {
  expect(installCommand()).toBe('npx skills add https://skills.ajitgupta.online');
  expect(installCommand('humanizer')).toBe('npx skills add https://skills.ajitgupta.online --skill humanizer');
});

test('relative links point at the file on GitHub', () => {
  const base = 'https://github.com/ajitg25/only-skills-you-need/blob/main/skills';
  expect(resolveSkillLink('a', './references/x.md')).toBe(`${base}/a/references/x.md`);
  expect(resolveSkillLink('a', '../b/SKILL.md#top')).toBe(`${base}/b/SKILL.md#top`);
  expect(resolveSkillLink('a', 'https://example.org/x')).toBe('https://example.org/x');
  expect(resolveSkillLink('a', '#part')).toBe('#part');
});

test('agents and readers can find the X account', async () => {
  const { homeMarkdown, PAGES } = await import('./content');
  expect(homeMarkdown()).toContain('https://x.com/unfiltered_ajit');
  expect(PAGES.about.markdown).toContain('[@unfiltered_ajit](https://x.com/unfiltered_ajit)');
});
