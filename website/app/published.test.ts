// Runs before every build, so a hidden skill can never be published by mistake.
import fs from 'node:fs';
import { expect, test } from 'vitest';
import { HIDDEN } from '@/lib/catalog';
import { SITE_URL } from '@/lib/skills';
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
test('the sitemap has exactly the home page and the listed skills', () => {
  expect(sitemap().map((page) => page.url).sort()).toEqual([`${SITE_URL}/`, ...listed.map((name) => `${SITE_URL}/${name}`)].sort());
});
test('llms.txt has every listed skill and no hidden one', async () => {
  const text = await (await llms()).text();
  for (const name of listed) expect(text).toContain(`${SITE_URL}/${name})`);
  for (const name of HIDDEN) expect(text).not.toContain(name);
});
