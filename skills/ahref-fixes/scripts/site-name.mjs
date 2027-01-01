#!/usr/bin/env node
// Checks that a home page tells Google the site's name. Without it, results can show the host's name ("Cloudflare", "Vercel").
// Usage: node site-name.mjs <home page URL or built HTML file>. Exits 1 when something must be fixed. No packages.
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const decode = (s) => s.replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const attr = (tag, name) => decode(tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? '').trim();
const tagWith = (html, tag, name, value) => html.match(new RegExp(`<${tag}\\b[^>]*>`, 'g'))?.find((t) => attr(t, name) === value) ?? '';
const isRoot = (url) => { try { const u = new URL(url); return u.pathname === '/' && !u.search; } catch { return false; } };

export function siteNameProblems(html) {
  const nodes = []; const problems = [];
  for (const [, json] of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { for (const block of [JSON.parse(json)].flat()) nodes.push(...(block['@graph'] ?? [block])); } catch { problems.push('JSON-LD does not parse'); }
  }
  const sites = nodes.filter((n) => [n?.['@type']].flat().includes('WebSite'));
  if (sites.length !== 1) return [...problems, `${sites.length || 'no'} WebSite JSON-LD nodes, needs exactly one`];
  const [{ name, url, alternateName }] = sites;
  const title = decode(html.match(/<title[^>]*>([^<]*)/)?.[1] ?? '').trim();
  const og = attr(tagWith(html, 'meta', 'property', 'og:site_name'), 'content');
  const canonical = attr(tagWith(html, 'link', 'rel', 'canonical'), 'href');
  if (!name) problems.push('WebSite has no name');
  if (!isRoot(url)) problems.push(`WebSite url is "${url ?? ''}", needs the full home page address`);
  else if (isRoot(canonical) && new URL(url).host !== new URL(canonical).host) problems.push(`WebSite url ${url} and canonical ${canonical} are on different hosts`);
  if (og !== name) problems.push(`og:site_name is "${og}", WebSite name is "${name}"`);
  if (name && !title.includes(name)) problems.push(`title "${title}" does not contain "${name}"`);
  if (isRoot(url)) {
    const host = new URL(url).host; const last = [alternateName ?? []].flat().at(-1);
    if (last !== host && last !== host.replace(/^www\./, '')) problems.push(`alternateName must end with the site's own address, "${host}"`);
  }
  return problems;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const from = process.argv[2];
  if (!from) { console.error('Usage: node site-name.mjs <home page URL or built HTML file>'); process.exit(2); }
  let html;
  if (/^https?:/.test(from)) { const res = await fetch(from); if (!res.ok) { console.error(`${from} answered ${res.status}`); process.exit(2); } html = await res.text(); } else html = readFileSync(from, 'utf8');
  const problems = siteNameProblems(html);
  console.log(problems.length ? `FIX  site name for Google: ${problems.length}\n     ${problems.join('\n     ')}` : 'ok   site name for Google');
  process.exit(problems.length ? 1 : 0);
}
