---
name: ahref-fixes
description: >-
  Pre-flight SEO audit and Ahrefs Site Audit remediation workflow for any
  website (Next.js/Vercel, Vite/Cloudflare Pages, static/SSR). Use when fixing
  Ahrefs errors, warnings, or notices, or proactively checking a new website
  before crawling to achieve a 100 Health Score, 100 AI Discoverability Score,
  and zero avoidable warnings (redirects, canonicals, sitemap, title/description
  lengths, Open Graph completeness, Schema.org validation, SSR speed, Ahrefs
  project scope/exclusions, and Web Analytics installation).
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
5. **Safe serialization:** Escape `<` (`JSON.stringify(data).replace(/</g, "\\u003c")`) inside `<script type="application/ld+json">`.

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
- Set **Target mode** → **`Domain`** (not `Subdomains`) with canonical host (add trailing `/` if Ahrefs requires it, e.g. `xcreators.pages.dev/` or `www.example.com/`), or use **Import from Google Search Console**.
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

Run these checks against a production build or live URL before running Ahrefs Site Audit:

```bash
# 1. Verify sitemap URLs and canonical routes all return 200 OK (no 301/308/404)
curl -s https://example.com/sitemap.xml | grep -oE '<loc>[^<]+</loc>' | sed 's/<[^>]*>//g' | while read -r u; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$u")
  echo "$code $u"
done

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
