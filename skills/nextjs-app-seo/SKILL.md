---
name: nextjs-app-seo
description: >-
  Implements and verifies technical, on-page, and structured-data SEO for
  Next.js App Router sites (including Next.js 16+ with cacheComponents). Use
  when auditing or optimizing titles, canonical URLs, robots.txt, sitemap.xml,
  web manifest, Schema.org JSON-LD, crawlable navigation links, and hero LCP
  paints, followed by production HTML/XML output verification.
---

# Next.js App Router SEO Optimization & Verification

Implements clean, crawlable technical SEO, canonical hygiene, structured data, and hero LCP fixes for Next.js App Router applications, then verifies the actual rendered production build outputs.

## 1. Version & Codebase Preflight

1. If `AGENTS.md` or `package.json` indicates Next.js `16+` or `cacheComponents: true`, read the installed metadata file-convention docs in `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/` before authoring route files.
2. Audit existing routes in `app/`, root `app/layout.tsx`, navigation links (`Navbar`, `Footer`), hero typography (`Hero`), and `eslint.config.mjs` before editing.

## 2. Metadata Routes (`app/robots.ts`, `app/sitemap.ts`, `app/manifest.ts`)

1. **`app/robots.ts` (`MetadataRoute.Robots`):** Allow `/` (`userAgent: "*"`), set `host` to the canonical origin, and declare `sitemap: "${SITE_URL}/sitemap.xml"`.
2. **`app/sitemap.ts` (`MetadataRoute.Sitemap`):** List every indexable route with `changeFrequency` and relative `priority` (`1.0` root, `0.8–0.9` primary tools/features).
   - **Cache-components pitfall:** Never call `new Date()` for `lastModified` when `cacheComponents: true` is enabled; use an explicit static `"YYYY-MM-DD"` string so prerendering stays deterministic.
3. **`app/manifest.ts` (`MetadataRoute.Manifest`):** Provide `name`, `short_name`, `description`, `start_url: "/"`, `display: "standalone"`, theme/background hexes matching the site palette, and existing icon paths (e.g. `/icon.png`).

## 3. Root Defaults, Per-Route Canonicals & Social Tags

1. **Root `app/layout.tsx`:**
   - Set `metadataBase: new URL(SITE_URL)`, `title: { default: SITE_TITLE, template: "%s · Brand" }`, intent-aligned `description` and `keywords`, plus `openGraph` and `twitter` (`summary_large_image`).
   - Add `robots` directives (`index: true`, `follow: true`) and `googleBot` preview permissions (`"max-image-preview": "large"`, `"max-snippet": -1`, `"max-video-preview": -1`).
2. **Prevent inherited `/` canonical bugs on sub-routes:**
   - Setting `alternates: { canonical: "/" }` in `app/layout.tsx` causes child routes (e.g. `/video`) to inherit `/` as their canonical unless overridden.
   - On every child `app/<route>/page.tsx`, explicitly set `alternates: { canonical: "/<route>" }`, `openGraph.url: "/<route>"`, route-specific `title`, `description`, `openGraph.title`, and `twitter` metadata.

## 4. Safe Reusable JSON-LD Structured Data

Create a shared server helper (e.g. `components/seo/JsonLd.tsx`):

- Parameterize route schemas via typed builders (such as `createWebAppSchema` for web tools with `@type: "WebApplication"`, `applicationCategory`, `operatingSystem: "Any"`, `browserRequirements`, `isAccessibleForFree: true`, `offers`, `description`, and optional `featureList`).
- Serialize with `<` escaped (`JSON.stringify(data).replace(/</g, "\\u003c")`) inside `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />`.
- Render distinct structured data per route (`/` vs `/video`) rather than duplicating inline JSON objects.

## 5. Crawlable Internal Links, Hero LCP & Lint Hygiene

1. **Navbar & Footer links:** Replace plain `<a href="#section">` anchors with Next.js `<Link href="/#section">` so links resolve properly from sub-routes, and expose primary sub-routes (e.g. `<Link href="/video">`) in both header navigation and footer.
2. **Above-the-fold LCP:** Remove initial `opacity: 0` mount animations (such as Framer Motion `initial={{ opacity: 0 }}` on `<h1>` and hero subcopy) so headline copy paints immediately instead of delaying Largest Contentful Paint.
3. **Lint ignores:** Add generated/non-app subdirectories (e.g. promo video builds or static WASM assets) to `globalIgnores` in `eslint.config.mjs`.

## 6. Build & Output Verification Loop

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
import re
for p in [".next/server/app/index.html", ".next/server/app/video.html"]:
    s = open(p).read()
    print(p)
    print("  title:", (re.search(r"<title>(.*?)</title>", s) or [None, None])[1])
    print("  canonical:", (re.search(r"<link rel=\"canonical\" href=\"(.*?)\"", s) or [None, None])[1])
    m = re.search(r"<script type=\"application/ld\+json\">(.*?)</script>", s)
    print("  jsonld:", m.group(1)[:180] + "..." if m else None)
'
```

Confirm each route emits its own exact `<title>`, `<link rel="canonical">`, and JSON-LD payload before finishing.
