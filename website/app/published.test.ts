// Runs before every build, so a hidden skill can never be published by mistake.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { expect, test } from 'vitest';
import { HIDDEN } from '@/lib/catalog';
import { markdownFor, PAGES } from '@/lib/content';
import { hasScripts, SITE_URL } from '@/lib/skills';
import { generateStaticParams } from './[skill]/page';
import { GET as llms } from './llms.txt/route';
import sitemap from './sitemap';

const listed = fs
  .readdirSync('.skills-src/skills')
  .filter((name) => fs.existsSync(`.skills-src/skills/${name}/SKILL.md`) && !HIDDEN.includes(name))
  .sort();

test('every listed skill, and no hidden one, has a page', () => {
  expect(listed.length).toBeGreaterThan(0);
  expect(generateStaticParams().map((p) => p.skill).sort()).toEqual(listed);
});
test('the sitemap has exactly the site pages and the listed skills', () => {
  expect(sitemap().map((page) => page.url).sort()).toEqual([`${SITE_URL}/`, ...Object.keys(PAGES).map((name) => `${SITE_URL}/${name}`), ...listed.map((name) => `${SITE_URL}/${name}`)].sort());
});
test('llms.txt has every listed skill and no hidden one', async () => {
  const text = await (await llms()).text();
  for (const name of listed) expect(text).toContain(`${SITE_URL}/${name}.md)`);
  for (const name of HIDDEN) expect(text).not.toContain(name);
});
test('no skill shares an address with a site page', () => {
  for (const name of [...Object.keys(PAGES), 'mcp', 'md', 'api', 'index']) expect(listed).not.toContain(name);
});
test('Markdown versions exist for listed skills only, with working links', () => {
  for (const name of listed) expect(markdownFor(name)).toMatch(new RegExp(`^# ${name}\n`));
  for (const name of HIDDEN) expect(markdownFor(name)).toBeUndefined();
  expect(markdownFor('ahref-fixes')).not.toMatch(/\]\(\.{1,2}\//);
});
test('the installer index has the listed skills with correct checksums', () => {
  const { skills } = JSON.parse(fs.readFileSync('public/.well-known/agent-skills/index.json', 'utf8'));
  expect(skills.map((s: { name: string }) => s.name)).toEqual(listed);
  for (const { url, digest, description } of skills) {
    expect(`sha256:${createHash('sha256').update(fs.readFileSync(`public${url}`)).digest('hex')}`).toBe(digest);
    expect(description.length).toBeLessThanOrEqual(1024);
  }
  expect(fs.readdirSync('public/.well-known/agent-skills').filter((f) => HIDDEN.some((h) => f.startsWith(h)))).toEqual([]);
});
test('skills that need their scripts are told apart from read-only ones', () => {
  expect(hasScripts('launch-video')).toBe(true);
  expect(hasScripts('humanizer')).toBe(false);
});
