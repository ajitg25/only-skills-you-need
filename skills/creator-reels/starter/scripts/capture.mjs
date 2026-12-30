// A live page as a phone sees it, at 3x (390x844 becomes 1170x2532).
// node scripts/capture.mjs <url> <out.png> [--full] [--select "select[name=city]=United States"] [--until "12 results"]
import { chromium } from 'playwright-core';

const [url, out, ...rest] = process.argv.slice(2);
if (!url || !out) { console.error('Usage: capture.mjs <url> <out.png> [--full] [--select "css=value"] [--until "text"]'); process.exit(1); }
const pick = rest.includes('--select') ? rest[rest.indexOf('--select') + 1] : null;
const until = rest.includes('--until') ? rest[rest.indexOf('--until') + 1] : null;
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const answer = await page.goto(url, { waitUntil: 'load', timeout: 60000 }); // not networkidle: live connections never go idle
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  if (pick) { const cut = pick.lastIndexOf('='); await page.selectOption(pick.slice(0, cut), pick.slice(cut + 1)); await page.waitForTimeout(800); }
  if (until) await page.getByText(until).first().waitFor({ timeout: 30000 });
  // Hide what floats over the page, in the picture only.
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('body *')) if (getComputedStyle(el).position === 'fixed' || el.matches('iframe, [class*=turnstile]')) el.style.setProperty('visibility', 'hidden', 'important');
  });
  await page.addStyleTag({ content: '*{animation:none!important}' });
  await page.screenshot({ path: out, fullPage: rest.includes('--full') });
  console.log(`${answer?.status()} ${page.url()} -> ${out}`);
} finally { await browser.close(); }
