// Puts the skills from the main branch in .skills-src/skills before each build.
// Set SKILLS_REPO_DIR to use a local checkout instead of GitHub.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const target = path.join(root, '.skills-src');
const local = process.env.SKILLS_REPO_DIR;

fs.rmSync(target, { recursive: true, force: true });

if (local) {
  fs.cpSync(path.join(local, 'skills'), path.join(target, 'skills'), {
    recursive: true,
    filter: (src) => !src.split(path.sep).includes('node_modules'),
  });
} else {
  execFileSync(
    'git',
    ['clone', '--quiet', '--depth', '1', '--branch', 'main', 'https://github.com/ajitg25/only-skills-you-need.git', target],
    { stdio: 'inherit' },
  );
}
console.log(`Skills copied from ${local ?? 'GitHub main'}`);
