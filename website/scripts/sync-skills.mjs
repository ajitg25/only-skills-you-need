// Puts the skills from the main branch in .skills-src/skills before each build.
// Set SKILLS_REPO_DIR to use a local checkout instead of GitHub.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const target = path.join(root, '.skills-src');
const local = process.env.SKILLS_REPO_DIR;

fs.rmSync(target, { recursive: true, force: true });

// Cloning (also from a local checkout) means only committed files are ever published.
execFileSync(
  'git',
  ['clone', '--quiet', '--depth', '1', '--branch', 'main', local ? `file://${path.resolve(local)}` : 'https://github.com/ajitg25/only-skills-you-need.git', target],
  { stdio: 'inherit' },
);
console.log(`Skills copied from ${local ?? 'GitHub main'}`);
