---
name: nextjs-app-seo
description: >-
  Implements and verifies technical, on-page, social-card, and structured-data
  SEO for Next.js App Router sites (including Next.js 16+ with
  cacheComponents). Use when optimizing titles, canonical URLs, robots.txt,
  sitemap.xml, web manifest, per-route OpenGraph/Twitter cards, crawlable
  FAQ/HowTo content with Schema.org JSON-LD, internal links, and hero/wrapper
  LCP paints, dynamic profile indexability (soft-404s, thin or mock pages), AI
  crawler access (llms.txt), duplicate analytics tags, production HTML/XML and
  live HTTP verification, and post-deploy Google Search Console / Bing indexing.
---

# Next.js App Router SEO Optimization & Verification

Implements clean, crawlable technical SEO, canonical hygiene, dedicated social cards, synced FAQ/HowTo/Breadcrumb structured data, and LCP fixes for Next.js App Router applications, then verifies the actual rendered production build outputs.

## 1. Version & Codebase Preflight

1. If `AGENTS.md` or `package.json` indicates Next.js `16+` or `cacheComponents: true`, read the installed metadata file-convention docs in `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/` (including `robots.md`, `sitemap.md`, `manifest.md`, and `opengraph-image.md`) before authoring route files.
2. Audit existing routes in `app/`, root `app/layout.tsx`, navigation links (`Navbar`, `Footer`, CTAs), hero typography (`Hero`), client route wrappers (`AnimatePresence`), and `eslint.config.mjs` before editing.

3. **Audit the live deployment before editing** and record observed findings:
   - Request a nonexistent dynamic URL (e.g. `/user/definitely-not-real-999`). `200` with `index, follow` is a soft-404.
   - Check what the sitemap actually lists: seed/mock rows and empty (zero-activity) profiles should not be there. Compare against the database.
   - Search the raw HTML for `<div hidden id="S:`. Real content streamed into hidden nodes behind a skeleton is unclear to non-JS crawlers.
   - Confirm `robots.txt` does not block assets that pages advertise (e.g. `Disallow: /api/` also blocking `/api/og/`).
4. **Map one page to each search intent.** Put the primary query in the homepage `<title>` and `<h1>` (a brand slogan alone does not rank), add distinct guide pages for real intents (e.g. `/<product>-2026`, `/how-it-works`, `/data-and-privacy`, `/stats`) with original grounded content, and link them from the homepage and footer. Keep the existing brand name.

## 2. Metadata Routes (`app/robots.ts`, `app/sitemap.ts`, `app/manifest.ts`)

1. **`app/robots.ts` (`MetadataRoute.Robots`):** Allow `/` (`userAgent: "*"`), set `host` to the canonical origin, and declare `sitemap: "${SITE_URL}/sitemap.xml"`.
   - If you disallow `/api/`, explicitly allow public image routes used by `og:image` or `<img>` (e.g. `/api/og/`).
   - For AI discovery, permit `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Claude-SearchBot`, `Googlebot`, `Bingbot`, and `Applebot` on public pages, and serve `app/llms.txt/route.ts` with plain Markdown (what it is, pricing, method, FAQ, key URLs).
2. **`app/sitemap.ts` (`MetadataRoute.Sitemap`):** List every indexable route with `changeFrequency` and relative `priority` (`1.0` root, `0.8–0.9` primary tools/features).
   - **Cache-components pitfall:** Never call `new Date()` for `lastModified` when `cacheComponents: true` is enabled; use an explicit static `"YYYY-MM-DD"` string so prerendering stays deterministic.
3. **`app/manifest.ts` (`MetadataRoute.Manifest`):** Provide `name`, `short_name`, `description`, `start_url: "/"`, `display: "standalone"`, theme/background hexes matching the site palette, and existing icon paths (e.g. `/icon.png`).

## 3. Root Defaults, Per-Route Canonicals & Social Cards

1. **Root `app/layout.tsx`:**
   - Set `metadataBase: new URL(SITE_URL)`, `title: { default: SITE_TITLE, template: "%s · Brand" }`, intent-aligned `description` and `keywords`, plus `openGraph` and `twitter` (`summary_large_image`).
   - Add `robots` directives (`index: true`, `follow: true`) and `googleBot` preview permissions (`"max-image-preview": "large"`, `"max-snippet": -1`, `"max-video-preview": -1`).
2. **Prevent inherited `/` canonical bugs on sub-routes:**
   - Setting `alternates: { canonical: "/" }` in `app/layout.tsx` causes child routes (e.g. `/video`) to inherit `/` as their canonical unless overridden.
   - On every child `app/<route>/page.tsx`, explicitly set `alternates: { canonical: "/<route>" }`, `openGraph.url: "/<route>"`, route-specific `title`, `description`, `openGraph.title`, and `twitter` metadata.
3. **Dedicated per-route OpenGraph & Twitter cards:**
   - Extract shared OG layout JSX into one helper (e.g. `components/seo/OgCardTemplate.tsx` returning `ImageResponse`) rather than duplicating card code across routes.
   - Add route-specific `app/<route>/opengraph-image.tsx` and re-export `{ default, alt, size, contentType }` from `app/<route>/twitter-image.tsx` so secondary tool pages do not fall back to the root card when shared.

## 4. Safe Reusable JSON-LD & Shared FAQ/HowTo Content

1. **Single source of truth for copy & schema:** Keep FAQ entries and workflow steps in a shared typed module (e.g. `lib/faq-data.ts`) that feeds both visible React sections and server JSON-LD builders so rendered page text never drifts from structured data.
2. **Crawlable FAQ UI (`components/landing/Faq.tsx`):** Render a reusable `<FaqSection>` with native semantic `<details>` and `<summary>` elements so all answers are present directly in SSR HTML without requiring client JS clicks.
3. **Structured data helper (`components/seo/JsonLd.tsx`):**
   - Provide typed builders: `createWebAppSchema` (`WebApplication`), `createFaqSchema` (`FAQPage`), `createHowToSchema` (`HowTo`), and `createBreadcrumbSchema` (`BreadcrumbList` for sub-routes).
   - Serialize with `<` escaped (`JSON.stringify(data).replace(/</g, "\\u003c")`) inside `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />`.
   - Attach route-specific schemas on each page (e.g. `WebApplication` + `FAQPage` + `HowTo` on `/`; `WebApplication` + `FAQPage` + `BreadcrumbList` on `/video`).

## 5. Crawlable Internal Links, Semantic Landmarks & LCP Hygiene

1. **Navbar, Footer & CTA cross-links:** Replace plain `<a href="#section">` anchors with Next.js `<Link href="/#section">` so links resolve cleanly from sub-routes; expose primary sub-routes (`/video`) and `#faq` across header, footer, and CTA blocks (`FinalCta`), and add descriptive landmarks (`<nav aria-label="Primary">`, `<nav aria-label="Footer">`).
2. **Above-the-fold LCP (hero + route wrappers):**
   - Remove initial `opacity: 0` mount animations on primary `<h1>` and hero subcopy so headlines paint immediately.
   - Watch client route shells wrapped in `<AnimatePresence>` (e.g. `<AnimatePresence initial={false} mode="wait">` and no `initial={{ opacity: 0 }}` on the landing `<motion.div>`) so sub-route `<h1>` copy renders at full opacity on initial hydration.
3. **Lint ignores:** Add generated/non-app subdirectories (e.g. promo video builds or static WASM assets) to `globalIgnores` in `eslint.config.mjs`.

## 6. Canonical Domain, Dynamic Pages & Indexability

1. **One canonical origin:** Define `SITE_URL` in one module (env override, production custom domain as the default; never fall back to a `*.vercel.app` slug). Redirect apex to `www` (or the reverse) with `308`. A platform alias may still answer `200`; its canonical must point at the custom domain, or redirect it.
2. **Real 404s:** Call `notFound()` for unknown entities and add `app/not-found.tsx`.
3. **Remove route-level `loading.tsx` on indexable routes:** it makes SSR emit a skeleton with the real content in `<div hidden>`, and streaming can commit a `200` before `notFound()` runs. Keep client-side navigation progress UI instead.
4. **One indexability predicate** (e.g. `isIndexableProfile()` in `lib/seo/`), unit tested, shared by page `robots` metadata, `sitemap.ts`, and `llms.txt`. Mock, seed, or empty profiles get `noindex, follow`.
5. **Canonical URL shape:** when moving to a new path (e.g. `/user/<name>` to `/user/<name>/<year>`), `308` the old one and update every internal link.
6. **Query-parameter views** (`?mode=`, `?focus=`): canonical to the clean URL plus `noindex, follow`. Give canvas/WebGL pages a server-rendered text summary.
7. **Site name in Google (required):** the homepage has exactly one `WebSite` node with `name`, `url` and an `alternateName` list that ends with the site's own lowercase address, `openGraph.siteName` equals `name`, and the `<title>` contains it. Otherwise results can show the host's name, such as "Vercel". Check with `node ~/.claude/skills/ahref-fixes/scripts/site-name.mjs <live URL or .next/server/app/index.html>`; for a wrong name already in Google, follow "Site name in Google" in the `ahref-fixes` skill.
8. **Schemas:** homepage `WebSite`, `Organization`, `SoftwareApplication`/`WebApplication`; profiles `ProfilePage` + `BreadcrumbList`. Never invent `aggregateRating` or reviews to clear an "optional field" warning.
9. **Images:** explicit `width`, `height`, and descriptive `alt` on avatars and share-card previews.

## 7. Analytics & Verification Tags

1. **Do not double-load GA4.** Direct `gtag.js` plus a GTM container holding a Google tag for the same `G-` ID counts pageviews twice. Check the published container without opening the GTM UI:
   ```bash
   curl -s "https://www.googletagmanager.com/gtm.js?id=GTM-XXXXXXX" | grep -oE '"function":"__[a-z_]+"|G-[A-Z0-9]{8,12}' | sort | uniq -c
   ```
   Keep one path. If dropping GTM, confirm the container holds nothing else, and that GA4 Enhanced measurement is enabled.
2. **Conversion events** through one typed helper (search, entity viewed with search/AI/social referrer class, share clicked, primary CTA). Wrap calls so ad blockers cannot throw.
3. Support optional `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` / `NEXT_PUBLIC_BING_SITE_VERIFICATION` through root `verification` metadata (unneeded with DNS verification or Bing's Search Console import).

## 8. Build & Output Verification Loop

Run after the final edit:

```bash
npm run build
npx tsc --noEmit
npm run lint
```

- **Stale cache / generated types pitfall:** If `next build` hits a stale `.next/cache` or Turbopack CSS loader process error, remove `.next` (`rm -rf .next`) and run `npm run build` again to regenerate `.next/types` (`LayoutProps`, etc.) before running `npx tsc --noEmit`.
- **`next/font/google` note:** Production `npm run build` requires network access (or cached font assets) when downloading Google Fonts during build.

Inspect the actual rendered build outputs under `.next/server/app/` instead of assuming metadata merged correctly:

```bash
head -n 40 .next/server/app/robots.txt.body .next/server/app/sitemap.xml.body .next/server/app/manifest.webmanifest.body
python3 -c '
import json, re
for p in [".next/server/app/index.html", ".next/server/app/video.html"]:
    s = open(p).read()
    print("=== " + p + " ===")
    print("  title:", (re.search(r"<title>(.*?)</title>", s) or [None, None])[1])
    print("  canonical:", (re.search(r"<link rel=\"canonical\" href=\"(.*?)\"", s) or [None, None])[1])
    print("  og:image:", (re.search(r"<meta property=\"og:image\" content=\"(.*?)\"", s) or [None, None])[1])
    print("  twitter:image:", (re.search(r"<meta name=\"twitter:image\" content=\"(.*?)\"", s) or [None, None])[1])
    lds = re.findall(r"<script type=\"application/ld\+json\">(.*?)</script>", s)
    print("  jsonld types:", [json.loads(x).get("@type") for x in lds])
    print("  faq count:", len(re.findall(r"<summary[^>]*><span>(.*?)</span>", s)))
'
```

Confirm each route emits its own exact `<title>`, `<link rel="canonical">`, route-specific `og:image`/`twitter:image`, expected JSON-LD `@type` list, and SSR FAQ count before finishing.

### Live HTTP matrix

Dynamic routes are not all in `.next/server/app/`, so also run `npx next start -p 3100` (and repeat against production after deploy):

| Request | Expect |
| --- | --- |
| Each static page | `200`, unique title/description/`<h1>`/canonical, no `<div hidden id="S:` |
| Real, non-empty profile | `200`, `index, follow`, `ProfilePage` + `BreadcrumbList` |
| Mock or empty profile | `200`, `noindex, follow` |
| Nonexistent profile | `404` |
| Legacy URL and apex domain | `308` to canonical |
| Query-parameter view | clean canonical, `noindex, follow` |
| `/sitemap.xml`, `/robots.txt`, `/llms.txt`, OG image routes | `200`, production origin, only indexable URLs |

If Turbopack fails inside a sandbox, build with `npx next build --webpack`. Finish by updating the README (live URL, routes, indexability rules, env vars).

## 9. Post-Deploy Indexing

After production is verified, follow [`references/post-deploy-indexing.md`](./references/post-deploy-indexing.md) for Search Console, Bing, rich-result validation, realistic timelines, and launch links.
