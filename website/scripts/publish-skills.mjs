// Writes the skills index that installers and agents read from this site:
// public/.well-known/agent-skills/index.json, plus one file or archive per skill.
// Format: https://schemas.agentskills.io/discovery/0.2.0/schema.json
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import matter from 'gray-matter';
import { HIDDEN } from '../lib/catalog.ts';

const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, '.skills-src/skills');
const out = path.join(root, 'public/.well-known/agent-skills');

// A small tar writer with fixed dates, so a skill's digest changes only when its files do.
function tar(files) {
  const blocks = [];
  for (const { name, data, executable } of files) {
    if (Buffer.byteLength(name) > 100) throw new Error(`Path too long for the archive: ${name}`);
    const head = Buffer.alloc(512);
    const octal = (value, length) => `${value.toString(8).padStart(length - 1, '0')}\0`;
    head.write(name, 0);
    head.write(octal(executable ? 0o755 : 0o644, 8), 100);
    head.write(octal(0, 8), 108);
    head.write(octal(0, 8), 116);
    head.write(octal(data.length, 12), 124);
    head.write(octal(0, 12), 136);
    head.write('        ', 148);
    head.write('0', 156);
    head.write('ustar\u000000', 257);
    head.write(`${head.reduce((a, b) => a + b, 0).toString(8).padStart(6, '0')}\0 `, 148);
    blocks.push(head, data, Buffer.alloc((512 - (data.length % 512)) % 512));
  }
  return Buffer.concat([...blocks, Buffer.alloc(1024)]);
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const skills = [];
for (const name of fs.readdirSync(source).sort()) {
  const dir = path.join(source, name);
  if (HIDDEN.includes(name) || !fs.existsSync(path.join(dir, 'SKILL.md'))) continue;
  const files = fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)))
    .sort()
    .map((file) => ({ name: file, data: fs.readFileSync(path.join(dir, file)), executable: Boolean(fs.statSync(path.join(dir, file)).mode & 0o100) }));
  const single = files.length === 1;
  const bytes = single ? files[0].data : gzipSync(tar(files));
  const file = single ? `${name}/SKILL.md` : `${name}.tar.gz`;
  fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
  fs.writeFileSync(path.join(out, file), bytes);
  const description = String(matter(fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8')).data.description).replace(/\s+/g, ' ').trim();
  skills.push({
    name,
    type: single ? 'skill-md' : 'archive',
    description: description.length > 1024 ? `${description.slice(0, 1020)}...` : description,
    url: `/.well-known/agent-skills/${file}`,
    digest: `sha256:${createHash('sha256').update(bytes).digest('hex')}`,
  });
}
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify({ $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json', skills }, null, 2));
console.log(`Skills index written: ${skills.length} skills`);
