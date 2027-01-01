#!/usr/bin/env node
// Checks every page of a static build for SEO problems. Needs Node 21 or newer, no packages.
// Usage: node audit-build.mjs <build folder> [live sitemap URL or file]
// With the live sitemap it also lists addresses the new build would delete. Exits 1 when something must be fixed.
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { siteNameProblems } from './site-name.mjs';

const [dist, live] = process.argv.slice(2);
if (!dist) { console.error('Usage: node audit-build.mjs <build folder> [live sitemap URL or file]'); process.exit(2); }

const clean = (path) => path.replace(/(.)\/$/, '$1');
const decode = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const entries = (xml) => [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, u]) => ({ url: u.match(/<loc>\s*([^<\s]+)/)?.[1], date: u.match(/<lastmod>\s*([^<\s]+)/)?.[1]?.slice(0, 10) })).filter((e) => e.url);
const pathOf = (url) => clean(new URL(url, 'https://x.invalid').pathname);

const files = readdirSync(dist, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => relative(dist, join(f.parentPath ?? f.path, f.name)));
const sitemap = files.filter((f) => /^sitemap.*\.xml$/.test(f)).flatMap((f) => entries(readFileSync(join(dist, f), 'utf8')));
const listed = new Set(sitemap.map((e) => pathOf(e.url)));

const pages = files.filter((f) => f.endsWith('.html')).map((file) => {
  const html = readFileSync(join(dist, file), 'utf8'); const first = (re) => decode(html.match(re)?.[1] ?? '').trim();
  const main = (html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? html).replace(/<(script|style|select)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
  let schema = true; for (const [, json] of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) try { JSON.parse(json); } catch { schema = false; }
  return {
    path: clean(`/${file.replace(/\.html$/, '').replace(/(^|\/)index$/, '')}`), schema, main, html,
    title: first(/<title[^>]*>([^<]*)/), description: first(/<meta name="description" content="([^"]*)"/), canonical: first(/<link rel="canonical" href="([^"]*)"/),
    h1: (html.match(/<h1[\s>]/g) ?? []).length, noindex: /<meta name="robots" content="[^"]*noindex/.test(html), noAlt: /<img(?![^>]*\balt=)[^>]*>/.test(html),
    og: ['title', 'description', 'url', 'image', 'type', 'site_name'].filter((k) => !html.includes(`property="og:${k}"`)),
    words: main.split(/\s+/).filter(Boolean).length, links: new Set([...html.matchAll(/<a\s[^>]*?href="(\/(?!\/)[^"#?]*)/g)].map((m) => clean(m[1]))),
  };
});
const exists = new Set([...pages.map((p) => p.path), ...files.map((f) => `/${f}`)]);
const open = pages.filter((p) => !p.noindex && p.path !== '/404');
const inbound = new Map(); for (const p of pages) for (const l of p.links) if (l !== p.path) inbound.set(l, (inbound.get(l) ?? 0) + 1);
const twice = (key) => { const seen = Map.groupBy(open, (p) => p[key]); return open.filter((p) => seen.get(p[key]).length > 1); };

let broken = 0;
const report = (level, name, list, text = (p) => p.path) => {
  if (level === 'FIX' && list.length) broken += 1;
  if (list.length) console.log(`${level}  ${name}: ${list.length}\n     ${list.slice(0, 5).map(text).join('\n     ')}${list.length > 5 ? '\n     ...' : ''}`); else console.log(`ok   ${name}`);
};
console.log(`${pages.length} pages, ${open.length} open to search, ${listed.size} in the sitemap\n`);
report('FIX', 'title missing, or over 65 characters', open.filter((p) => !p.title || p.title.length > 65), (p) => `${p.path} (${p.title.length})`);
report('FIX', 'same title on several pages', twice('title'), (p) => `${p.path}: ${p.title}`);
report('FIX', 'description outside 110 to 160 characters', open.filter((p) => p.description.length < 110 || p.description.length > 160), (p) => `${p.path} (${p.description.length})`);
report('FIX', 'not exactly one h1', open.filter((p) => p.h1 !== 1), (p) => `${p.path} (${p.h1})`);
report('FIX', 'canonical is missing or points elsewhere', open.filter((p) => !p.canonical || pathOf(p.canonical) !== p.path), (p) => `${p.path} -> ${p.canonical || 'none'}`);
report('FIX', 'Open Graph tags missing', open.filter((p) => p.og.length), (p) => `${p.path}: ${p.og}`);
// A home page can be built more than once, for example per country. Google needs the same name on every copy.
const homes = pages.filter((p) => p.path === '/' || (p.canonical && pathOf(p.canonical) === '/')).flatMap((p) => siteNameProblems(p.html).map((why) => ({ path: p.path, why })));
report('FIX', 'site name for Google is missing or unclear', homes, (h) => `${h.path}: ${h.why}`);
report('FIX', 'JSON-LD that does not parse', pages.filter((p) => !p.schema));
report('FIX', 'image without alt', pages.filter((p) => p.noAlt));
report('FIX', 'links to a page that does not exist', pages.filter((p) => [...p.links].some((l) => !exists.has(l))), (p) => `${p.path} -> ${[...p.links].filter((l) => !exists.has(l)).slice(0, 3).join(', ')}`);
report('FIX', 'open to search but not in the sitemap', open.filter((p) => !listed.has(p.path)));
report('FIX', 'in the sitemap but hidden from search, or not built', [...listed].filter((l) => !exists.has(l) || pages.some((p) => p.path === l && p.noindex)), (l) => l);
report('FIX', 'no other page links here', open.filter((p) => p.path !== '/' && !inbound.get(p.path)));
const dates = new Set(sitemap.map((e) => e.date)); const oneDate = sitemap.length > 20 && dates.size === 1 && !dates.has(undefined);
report('LOOK', 'every page has the same sitemap date', oneDate ? [...dates] : [], (d) => `${d} on all ${sitemap.length} pages. Right only if every page really changed that day.`);
report('LOOK', 'only one page links here', open.filter((p) => inbound.get(p.path) === 1));
report('LOOK', 'under 120 words', open.filter((p) => p.words < 120), (p) => `${p.path} (${p.words})`);
report('LOOK', 'words that go out of date', open.filter((p) => /\b(this|last|next) (year|month|week)\b/i.test(p.main)), (p) => `${p.path}: "${p.main.replace(/\s+/g, ' ').match(/.{0,30}\b(this|last|next) (year|month|week)\b/i)?.[0].trim()}"`);
if (live) {
  const xml = /^https?:/.test(live) ? await (await fetch(live)).text() : readFileSync(live, 'utf8');
  report('FIX', 'live addresses this build would delete', entries(xml).map((e) => pathOf(e.url)).filter((p) => !exists.has(p)), (p) => p);
}
process.exit(broken ? 1 : 0);
