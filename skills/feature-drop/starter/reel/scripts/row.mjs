import { chromium } from 'playwright-core'; import { writeFileSync } from 'node:fs';
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
await p.route('**/*', (r) => (/mindcase|\/api\/|cloudflareinsights/.test(r.request().url()) ? r.abort() : r.continue()));
await p.goto('https://fundedandhiring.pages.dev/jobs?funded=all&q=ixora&nocount', { waitUntil: 'load' }); await p.waitForTimeout(1500);
await p.addStyleTag({ content: '#news-float{display:none!important}' });
const h = await p.evaluateHandle(() => [...document.querySelectorAll('main li, main article')].find((e) => /ixora/.test(e.textContent) && e.offsetHeight));
await h.asElement().screenshot({ path: 'public/ui/row.png' });
console.log(await h.evaluate((e) => { const o = e.getBoundingClientRect(); return JSON.stringify({ size: [o.width, o.height], text: e.innerText, links: [...e.querySelectorAll('a')].map((a) => { const r = a.getBoundingClientRect(); return [a.textContent, r.x - o.x, r.y - o.y, r.width, r.height]; }) }); })); await b.close();
