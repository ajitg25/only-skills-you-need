// Fails the build if a hidden skill is published or a listed one has no page.
import fs from 'node:fs';
import path from 'node:path';
import { HIDDEN } from '../lib/catalog.ts';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, '.next/server/app');
const read = (file) => fs.readFileSync(path.join(out, file), 'utf8');
const problems = [];
const shared = ['index.html', 'sitemap.xml.body', 'llms.txt.body'].map((file) => [file, read(file)]);

for (const name of HIDDEN) {
  if (fs.existsSync(path.join(out, `${name}.html`))) problems.push(`${name} is hidden but has a page`);
  for (const [file, text] of shared) if (text.includes(name)) problems.push(`${name} is hidden but is in ${file}`);
}
const source = path.join(root, '.skills-src/skills');
const listed = fs.readdirSync(source).filter((n) => !HIDDEN.includes(n) && fs.existsSync(path.join(source, n, 'SKILL.md')));
for (const name of listed) {
  if (!fs.existsSync(path.join(out, `${name}.html`))) problems.push(`${name} has no page`);
  for (const [file, text] of shared) if (!text.includes(name)) problems.push(`${name} is missing from ${file}`);
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Build check passed: ${listed.length} skills published, ${HIDDEN.length} hidden`);
