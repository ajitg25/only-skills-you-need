---
name: ahref-fixes
description: >-
  Pre-flight SEO audit and Ahrefs Site Audit remediation workflow for any
  website (Next.js/Vercel, Vite/Cloudflare Pages, static/SSR). Use when fixing
  Ahrefs errors, warnings, or notices, or proactively checking a new website
  before crawling to achieve a 100 Health Score, 100 AI Discoverability Score,
  and zero avoidable warnings (redirects, canonicals, sitemap, title/description
  lengths, Open Graph completeness, Schema.org validation, SSR speed, Ahrefs
  project scope/exclusions, and Web Analytics installation). Also use when pages
  are not indexed ("URL is unknown to Google", sitemap pending), when Google
  shows the wrong site name ("Cloudflare", "Vercel", "Netlify"), when pages
  disappear after data updates, when asked to be "on top of SEO", or for GEO,
  AEO and getting found by ChatGPT, Claude or Perplexity.
---

# Ahrefs Site Audit Fixes & Pre-Flight 100-Score Checklist

Use this runbook either to **audit a new site before running Ahrefs** or to **fix an existing Ahrefs Site Audit report** cleanly without altering visible UI or features.

---

## 1. Git & Repo Workflow

1. **Confirm the target repository** matches the site domain (ask the user if unsure).
2. **Branch from the latest default branch** (`main` or `master` — check `git symbolic-ref refs/remotes/origin/HEAD`):
   - Switch to `main`/`master` and pull latest (`git pull origin <default>`).
   - Create `ahref-YYYY-MM-DD` (unless the user explicitly asks to commit directly to `main`).
3. **Verify before pushing:** Run the repo's lint, typecheck, tests, and production build.
4. **Raise a PR** (`gh pr create`) summarizing code fixes vs. any manual Ahrefs Site Audit settings needed, and explicitly note if any SSR caching change affects data freshness.

---

## 2. Redirects, Canonicals, Sitemap & Hosting Pitfalls

Every URL in `sitemap.xml`, `<link rel="canonical">`, `og:url`, JSON-LD, `llms.txt`, and internal `<a href>` navigation **must resolve directly with `HTTP 200` (zero `301`/`308` redirects)**.

### Cloudflare Pages (`*.pages.dev` & Static/Prerendered Vite)
- **Trailing-slash `308` trap:** Writing `dist/<route>/index.html` causes Cloudflare Pages to return `308 Permanent Redirect` from `/<route>` → `/<route>/`.
  - If your canonicals, `sitemap.xml`, `llms.txt`, and nav links omit trailing slashes (`/platforms`, `/brands`, `/contact`), emit **flat `.html` files** (`dist/platforms.html`, `dist/brands.html`, `dist/contact.html`) in your prerender script so Cloudflare Pages Pretty URLs serves `/<route>` directly with **`200 OK`**.
  - Conversely, if you keep `<route>/index.html`, update every canonical, sitemap `<loc>`, `og:url`, and internal `<a href>` to include the trailing slash.
- **`www.<project>.pages.dev` 404 + Broken Redirect:** Cloudflare Pages does not provision `www.` on `*.pages.dev` subdomains (`http://www.<project>.pages.dev/` → `301` → `https://www.<project>.pages.dev/` → `404`). This cannot be fixed in repo code; exclude `www.` in Ahrefs (see Section 8) or attach a custom domain.
- **`_redirects` catch-all:** Cloudflare Pages natively falls back to `/index.html` for unknown routes when no `404.html` exists; avoid unnecessary `/* /index.html 200` loop risks if not needed.

### Vercel & Custom Domains
- Pick **one canonical origin** (`https://www.example.com` or `https://example.com`) across `SITE_URL`, `sitemap`, `canonical`, `og:url`, `robots.txt`, and `llms.txt`.
- Expect Vercel to upgrade `http://apex` → `https://apex` (`308`) before redirecting `https://apex` → `https://www` (`308`), which Ahrefs reports as a 2-hop `Redirect chain` if `http://` and apex aren't excluded in crawl settings.

---

## 3. Title & Meta Description Length Rules

Verify lengths on the **final rendered HTML** (accounting for layout title templates like `%s · Brand` and HTML entity decoding like `&amp;` → `&`):

| Tag | Safe Target | Ahrefs Warning Trigger | Common Pitfalls |
| --- | --- | --- | --- |
| `<title>` | **30–65 chars** | `> 70 chars` (too long) | Layout `template: "%s · Brand"` combined with a page title that already ends in `· Brand` (causes `· Brand · Brand`); dynamic usernames/display names on profile routes |
| `<meta name="description">` | **120–155 chars** | `< 110 chars` (too short) or `> 160 chars` (too long) | Shared descriptions copied from long hero paragraphs; short descriptions on `/contact` or `/leaderboard` |

- **Dynamic route titles** (e.g. `/developer/[username]/2026`): Add a helper (`buildTitle`) with graceful fallbacks (`Display (@handle) — Suffix` → `@handle — Suffix` → `@handle — Short`) so long GitHub names/handles never exceed 68 chars.
- **No hallucinated/stale copy:** Cross-check company names, stats, and dates in `routes.ts`, `llms.txt`, and `llms-full.txt` against actual page components.

---

## 4. Open Graph & Twitter Card Completeness

Ahrefs flags **`Open Graph tags incomplete`** when any crawlable page is missing `og:title`, `og:description`, `og:url`, `og:image`, `og:type`, or `og:site_name`.

- **Next.js App Router shallow-merge trap:** Defining `openGraph: { title, description, url }` on a child `page.tsx` **overwrites** `type`, `siteName`, and `images` from `app/layout.tsx`.
  - Always set default `images` (`1200×630`, e.g. `/opengraph-image`) and `url: "/"` in `app/layout.tsx`.
  - On every child `page.tsx` (or inside a shared `pageMetadata()` helper), explicitly include `type: "website"` (or `"article"` / `"profile"`), `siteName`, `url`, `title`, `description`, and `images` (unless the route folder has its own `opengraph-image.tsx`, in which case still include `type` and `siteName`!).

---

## 5. Schema.org & JSON-LD Validation (Zero Notices)

Run mentally or via validator against strict **Schema.org** rules (not just Google Rich Results):

1. **`Organization` schema on homepage (`/`):**
   - Always include an `@type: "Organization"` node (fixes `Organization schema missing or incomplete`) with:
     - `name`, `url` (canonical origin), `logo` (direct valid image URL such as `/icon.png` or `/apple-touch-icon.png`), `description`, `sameAs`, and `contactPoint` / `email` where applicable.
2. **`WebApplication` vs. `SoftwareApplication`:**
   - **Never put `browserRequirements` on `"@type": "SoftwareApplication"`!** In Schema.org, `browserRequirements` is only valid on `"@type": "WebApplication"` (a subtype of `SoftwareApplication`). Using `SoftwareApplication` with `browserRequirements` triggers `Structured data has schema.org validation error` on every page using it.
3. **Blog / Article pages:**
   - Individual posts (`/blog/[slug]`): emit `BlogPosting` (or `Article`) JSON-LD with `headline`, `description`, `url`, `datePublished` & `dateModified` (ISO 8601), `image`, `author`, and `publisher`, plus visible `<time dateTime="...">` elements.
   - Keep blog index pages (`/blog`) typed as `Blog` (not `Article`).
4. **Never invent fake `aggregateRating` or `Review` blocks** just to clear optional Rich Result hints.
5. **`JobPosting` only on a page about one job.** Google does not allow it on lists of jobs, and expired jobs must lose the markup or the page ([rules](https://developers.google.com/search/docs/appearance/structured-data/job-posting)).
6. **Safe serialization:** Escape `<` (`JSON.stringify(data).replace(/</g, "\\u003c")`) inside `<script type="application/ld+json">`.

### Site name in Google (required on every site)

Google shows a site name above each result, for every page, and takes it from the **home page**. On a shared address (`*.pages.dev`, `*.vercel.app`, `*.netlify.app`) it can show the host's name instead: "Cloudflare", "Vercel". Ahrefs does not check this.

Every home page has all four:

1. **One** `WebSite` node with `name`, `alternateName` and `url`. `alternateName` lists other forms of the name, best first, and **ends with the site's own address in lowercase**. Google [strongly considers that backup](https://developers.google.com/search/docs/appearance/site-names) when it is not sure of `name`.
2. `og:site_name` equal to `name`.
3. A `<title>` that contains `name`.
4. The same data on every copy of the home page (per country, per language, `www`).

```json
{ "@type": "WebSite", "name": "Burnt & Toast", "alternateName": ["Burnt and Toast", "burnt-toast.pages.dev"], "url": "https://burnt-toast.pages.dev/" }
```

Check it on any framework, with a live URL or a built file (`audit-build.mjs` runs it too):

```bash
node ~/.claude/skills/ahref-fixes/scripts/site-name.mjs https://example.com/
```

**When Google already shows the wrong name**, look before you edit:

1. Run the script on the live home page. The tags may already be there, with only the backup address missing.
2. Read the home page's last crawl date in Search Console URL Inspection, and compare it with the day the tags went live.
3. Fix, deploy, run the script on the live URL again, then the owner clicks **Request indexing** on the home page. It takes days to weeks, and inner pages change after the home page.
4. Still wrong a few weeks after a fresh crawl: suggest the site's own domain. Using the address itself as `name` is Google's last resort.

Google picks the name by itself, so never promise a date or a result. The Rich Results Test does not cover site names; use [validator.schema.org](https://validator.schema.org).

---

## 6. SSR Speed (`Slow page` & `Slow server response for AI crawlers`)

When Ahrefs crawls dozens/hundreds of dynamic pages sequentially or concurrently:

1. **Trim list-query payloads:** Do not `SELECT *` in list/roster queries (`Home`, `Leaderboard`, `Stats`, `World`, `Sitemap`) if rows store large JSONB blobs (e.g. 365-day contribution calendars) that only single-profile detail views render.
2. **Short in-memory TTL + in-flight dedup cache:** Cache heavy shared list reads (e.g. 30s TTL via `MemoryTTLCache`) and deduplicate concurrent in-flight fetches; invalidate immediately on app writes/deletes.
3. **Watch synchronous upstream API calls during SSR:** Avoid blocking initial HTML on slow external API refreshes if cached DB data is already available.

---

## 7. Indexability & Analytics Hygiene

- **Intentional `noindex, follow`:** Keep `robots: { index: false, follow: true }` (and exclude from `sitemap.xml`) on query-parameter views (`?focus=`, `?q=`, `?mode=`) and thin/empty/mock profiles. Note that Ahrefs still lists `Noindex page` / `Noindex follow page` as informational/yellow items when internal links point to them — do not remove `noindex` just to silence those.
- **Ahrefs Web Analytics verification:** Place `<script src="https://analytics.ahrefs.com/analytics.js" data-key="..." async></script>` directly in static HTML `<head>` (`index.html` or `app/layout.tsx`), not injected via client JS, so Ahrefs' **Recheck installation** detects it without executing JS.

---

## 8. Ahrefs Site Audit Setup & Exclude Rules

In Ahrefs Site Audit, **Scheme** (`http + https` vs `https`) and **Target mode** (`Subdomains` vs `Domain`) are **locked once a project is created** (Crawl summary is read-only).

### New Project Setup
- Set **Scheme** → **`https`**
- Set **Target mode** → **`Domain`** (not `Subdomains`) with canonical host (add trailing `/` if Ahrefs requires it, e.g. `my-site.pages.dev/` or `www.example.com/`), or use **Import from Google Search Console**.
- Under **URL sources**, keep **Website** and **Auto-detected sitemaps** checked.

### Existing Project (Clear `www.`, `http://`, or Apex Redirect Noise)
Go to **Site Audit → ⚙ (top-right Project settings) → Crawl settings → Include and exclude URLs → Don't crawl URLs matching the pattern** (RE2 regex matched against full URLs, no `/.../` delimiters):

- **For `*.pages.dev` or non-`www` canonical sites:**
  ```text
  ^https?://www\.
  ^http://
  ```
- **For `www.` canonical sites (e.g. `https://www.example.com`):**
  ```text
  ^http://
  ^https://example\.com/
  ```
Then trigger **New crawl**.

---

## 9. Pre-Audit Verification Commands

Run these checks against a production build or live URL before running Ahrefs Site Audit.

**Static build (Astro, Vite, Next export):** the bundled script checks every page at once. Give it the live sitemap too, and it lists addresses the new build would delete. Fix every `FIX` line and judge each `LOOK` line.

```bash
node ~/.claude/skills/ahref-fixes/scripts/audit-build.mjs dist https://example.com/sitemap.xml
```

**Any live site:**

```bash
# 1. Verify sitemap URLs and canonical routes all return 200 OK (no 301/308/404)
curl -s https://example.com/sitemap.xml | grep -oE '<loc>[^<]+</loc>' | sed 's/<[^>]*>//g' \
  | xargs -P 12 -I{} curl -s -m 20 -o /dev/null -w '%{http_code} {}\n' {} | sort | grep -v '^200' || echo "all 200"

# 2. Audit title length (target <= 65), description length (120-155), canonical, and OG tags
curl -s https://example.com/ | node -e '
const fs = require("fs");
const h = fs.readFileSync(0, "utf8");
const decode = s => s.replaceAll("&amp;", "&").replaceAll("&#39;", "\x27").replaceAll("&quot;", "\"");
const t = decode((h.match(/<title>([^<]*)<\/title>/) || [])[1] || "");
const d = decode((h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "");
const c = (h.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] || "";
const og = [...h.matchAll(/<meta property="(og:[^"]+)"/g)].map(m => m[1]);
const ld = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1])["@type"] || JSON.parse(m[1])["@graph"]?.map(n => n["@type"]));
console.log({ titleLen: t.length, title: t, descLen: d.length, canonical: c, og, jsonLd: ld });
'
```

---

## 10. Found, Indexed and Stable (a 100 score does not cover this)

A site can pass every check above while Google has never read most of it. Check these too, and report them first when they fail.

| Check | How | If it fails |
| --- | --- | --- |
| Are pages indexed? | Search Console URL Inspection, or a connected tool that reads it, on the home page plus one page of each type | "URL is unknown to Google" on everything but the home page is a discovery problem. Rewriting titles will not fix it |
| Does Google show the right site name? | `site-name.mjs` on the live home page, and the owner searches for the brand | See "Site name in Google" in Section 5 |
| Was the sitemap read? | Search Console → Sitemaps: is there a last-read date? | Still pending after a few days: the owner removes it, submits it again, and requests indexing for about 10 key pages |
| Do addresses survive a data update? | `audit-build.mjs` with the live sitemap, or compare today's sitemap with last week's | See "Pages built from changing data" below |
| Are the sitemap dates true? | Do all pages share one `lastmod`? | Use the day the content changed, or leave `lastmod` out. Google [ignores dates it cannot trust](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), and always ignores `priority` and `changefreq` |
| Will the text still be true next month? | Search for "this year", "so far" and hard-coded years, above all in December | Name the year instead |

**Pages built from changing data** (jobs, listings, products, stock):
- Keep a committed record of every published page: path, first date, last changed date, and a hash of its content. Hash the data, not the HTML, and sort lists first, so a new order or a new view count is not a change.
- Use a higher limit to create a page than to keep it (for example 5 items to start, 1 to stay). One limit for both makes pages appear and vanish as counts move around it.
- When an entity runs out of items, keep its page with the facts that are still true and links to similar pages. Return 404 only when nothing useful is left.
- Prove the dates work: regenerate from unchanged data and confirm that no page gets a new date.

**Bing:** send changed pages with [IndexNow](https://www.indexnow.org/documentation) after the deploy is live. It needs a public key file on the site. Google does not use it.

**Domain:** if the site is on a shared address such as `*.pages.dev` or `*.vercel.app`, tell the owner that moving to their own domain is easiest before many pages are indexed.

---

## 11. Growth and AI Search Tips (SEO, GEO, AEO): What Holds Up

Use this when the user shares a "how I grew organic traffic" post or asks about ChatGPT, Claude or Perplexity traffic. Compare each tip with the site as it is today, and say which are done, which are worth doing and which to skip.

| Tip | Do this |
| --- | --- |
| Many pages, one per search | Yes, when each page has its own real content. Skip near-empty pages made from a template |
| Many languages | Only after the first language is indexed, with proof of demand and a fluent check. Link the versions with `hreflang` |
| FAQ sections | Yes, as visible text answering real questions, ideally counted from the site's own data with links to the pages it names. Do not promise FAQ results in Google: they [ended in May 2026](https://searchengineland.com/google-to-no-longer-support-faq-rich-results-476957) |
| `llms.txt` | Optional. [Google Search ignores it](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). Never sell it as a fix |
| Easy for AI to read | Content in the HTML without JavaScript, and AI crawlers not blocked. Test with their user agents: `curl -A "GPTBot/1.2"`, `ClaudeBot/1.0`, `PerplexityBot/1.0`, `OAI-SearchBot/1.0` |
| Stop changing the copy | Keep addresses, titles and h1s steady. Daily numbers belong in the body and the description |
| Get mentioned elsewhere | Often the biggest gap on a new site, and only the owner can do it. Suggest places and draft text. Never post for them without a yes |

A post's numbers are one site's story. Do not repeat them as an expected result.
