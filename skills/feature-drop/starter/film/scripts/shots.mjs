// Records the live sign-up flow as stills. Nothing is saved or sent: sign-up and visit counting are blocked.
import { chromium } from 'playwright-core'; import { writeFileSync } from 'node:fs';
const mail = process.argv[2]; const O = 'public/ui/'; const boxes = {};
const b = await chromium.launch({ channel: 'chrome' });
const c = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
await c.route('**/*', (r) => { const u = r.request().url(); if (/\/api\/subscribe$/.test(u)) return r.fulfill({ json: { message: 'Check your inbox and tap the link to confirm. If you do not see it, look in spam.' } }); return /mindcase|\/api\/|cloudflareinsights/.test(u) ? r.abort() : r.continue(); });
const p = await c.newPage(); await p.goto('https://fundedandhiring.pages.dev/everyone/home?nocount', { waitUntil: 'load' });
await p.addStyleTag({ content: '*{animation:none!important;transition:none!important;caret-color:transparent}.slips div{transform:translateY(-108px) rotate(-2deg)!important}.slips div:not(:first-child){display:none!important}.news-go::after{display:none!important}' });
await p.waitForTimeout(1500); await p.screenshot({ path: O + 'home.png' });
const box = async (s) => { const q = await p.locator(s).first().boundingBox(); return [q.x, q.y, q.width, q.height].map((n) => Math.round(n * 10) / 10); };
boxes.go = await box('#news .news-go'); boxes.news = await box('#news'); await p.locator('#news').screenshot({ path: O + 'news.png' });
await p.click('#news .news-go'); await p.evaluate(() => document.activeElement.blur());
const D = '#alerts'; const snap = (n) => p.locator(D).screenshot({ path: `${O}${n}.png` }); await snap('d0');
boxes.dialog = await box(D); await p.locator('[value=ml-and-ai-engineer]').evaluate((e) => e.click()); boxes.role = await box('.tick:has([value=ml-and-ai-engineer]) span'); await snap('d1');
const word = 'you@example.com'; for (let i = 1; i <= word.length; i++) { await p.fill('#alerts-form [name=email]', word.slice(0, i)); await p.evaluate(() => document.activeElement.blur()); await snap('t' + i); }
boxes.email = await box('#alerts-form [name=email]'); boxes.send = await box('#alerts-form [type=submit]');
await p.click('#alerts-form [type=submit]'); await p.waitForFunction(() => /inbox/.test(document.querySelector('#alerts-say').textContent)); await p.evaluate(() => document.activeElement.blur()); await snap('done'); boxes.done = await box(D);
const m = await c.newPage(); await m.setViewportSize({ width: 640, height: 900 }); await m.goto('file://' + mail); await m.screenshot({ path: O + 'mail.png', fullPage: true });
boxes.mail = await m.evaluate(() => [...document.querySelectorAll('a')].map((a) => { const r = a.getBoundingClientRect(); return [a.textContent.trim(), r.x, r.y, r.width, r.height]; }));
const l = await c.newPage(); await l.goto('https://fundedandhiring.pages.dev/jobs?funded=all&q=Agentic+AI+Engineer+(AVP)&nocount', { waitUntil: 'load' }); await l.waitForTimeout(1800); await l.addStyleTag({ content: '#news-float{display:none!important}' });
console.log('status', await l.textContent('#status')); await l.screenshot({ path: O + 'list.png', fullPage: false });
writeFileSync('public/ui/boxes.json', JSON.stringify(boxes, null, 1)); console.log(JSON.stringify(boxes)); await b.close();
