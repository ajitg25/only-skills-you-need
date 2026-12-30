import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { CATALOG, HIDDEN, type Credit } from './catalog';

export const SITE_URL = 'https://skills.ajitgupta.online';
export const X_HANDLE = '@unfiltered_ajit';
export const X_URL = 'https://x.com/unfiltered_ajit';
export const REPO = 'ajitg25/only-skills-you-need';
export const REPO_URL = `https://github.com/${REPO}`;

export type Skill = {
  name: string;
  summary: string;
  description: string;
  category: string;
  needs?: string;
  personal: boolean;
  credit?: Credit;
  body: string;
};

export function loadSkills(dir = path.join(process.cwd(), '.skills-src', 'skills')): Skill[] {
  const skills = fs
    .readdirSync(/*turbopackIgnore: true*/ dir)
    .filter((name) => !HIDDEN.includes(name) && fs.existsSync(path.join(/*turbopackIgnore: true*/ dir, name, 'SKILL.md')))
    .sort()
    .map((name): Skill => {
      const { data, content } = matter(fs.readFileSync(path.join(/*turbopackIgnore: true*/ dir, name, 'SKILL.md'), 'utf8'));
      const description = String(data.description ?? '').replace(/\s+/g, ' ').trim();
      const entry = CATALOG[name];
      return {
        name,
        description,
        summary: entry?.summary ?? description.split(/(?<=\.)\s/)[0],
        category: entry?.category ?? 'Other',
        needs: entry?.needs,
        personal: entry?.personal ?? false,
        credit: entry?.credit,
        body: content,
      };
    });
  if (skills.length === 0) throw new Error(`No skills found in ${dir}`);
  return skills;
}

export function getSkill(name: string): Skill | undefined {
  return loadSkills().find((skill) => skill.name === name);
}

export function installCommand(name?: string): string {
  return `npx skills add ${SITE_URL}${name ? ` --skill ${name}` : ''}`;
}

export function resolveSkillLink(name: string, href: string): string {
  if (href.startsWith('#')) return href;
  return new URL(href, `${REPO_URL}/blob/main/skills/${name}/`).href;
}

export function getSteps(body: string): string[] {
  return [...body.replace(/^```[\s\S]*?^```/gm, '').matchAll(/^## (.+)$/gm)].map((match) =>
    match[1].replace(/[`*]/g, '').replace(/^(step )?\d+[.:)]\s*/i, '').trim(),
  );
}

/** True when the skill comes with scripts, so reading SKILL.md alone is not enough to use it. */
export function hasScripts(name: string, dir = path.join(process.cwd(), '.skills-src', 'skills')): boolean {
  return fs
    .readdirSync(path.join(/*turbopackIgnore: true*/ dir, name), { recursive: true })
    .some((file) => /\.(m?js|ts|py|sh)$/.test(String(file)));
}
