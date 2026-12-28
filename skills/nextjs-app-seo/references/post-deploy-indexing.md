# Post-Deploy Indexing

These steps need the site owner's accounts. Give them one step at a time and read their screenshots.

## Google Search Console

1. Add a **Domain property** and verify by DNS TXT record.
2. **Sitemaps** → submit `sitemap.xml`. Expect `Success` and a discovered-page count matching the sitemap.
3. **URL Inspection** needs the full canonical URL (`https://www.example.com/page`). A bare path gives "URL not in property".
4. "URL is unknown to Google" is normal for a new domain. Run **Test live URL**, then **Request indexing** for the key pages (there is a small daily quota).
5. "Processing data, check back in a day or so" is normal on a new property.

## Bing Webmaster Tools

Use **Import from Google Search Console** (copies verification and sitemaps), then URL Submission. Bing also feeds other search and AI products.

## Structured Data Validation

- [Rich Results Test](https://search.google.com/test/rich-results) lists only types eligible for rich results. `WebSite` and `Organization` not appearing is expected; check all types at [validator.schema.org](https://validator.schema.org).
- Google stopped showing FAQ rich results in May 2026 ([notice](https://searchengineland.com/google-to-no-longer-support-faq-rich-results-476957)). Visible FAQ text can still help readers.
- "Missing aggregateRating (optional)" is safe to leave unless real reviews exist.

## Timelines (typical for a new domain, not guaranteed)

| Stage | Time |
| --- | --- |
| Indexed | 2–14 days; faster with sitemap and indexing requests |
| Brand query | 1–3 weeks after indexing |
| Long-tail queries | 2–6 weeks |
| Competitive head term | 1–3+ months |

Say plainly when a seasonal query (e.g. a year-end recap) will peak before a new domain can rank, and lean on social and community traffic.

## After Indexing

- Earn real links: Show HN, relevant subreddits, Product Hunt, DEV, X threads, and a built-in share loop linking back to canonical pages.
- Target differentiating long-tail queries that competitors do not serve.
- Re-inspect after 3–5 days; check `site:domain`, then Performance queries, and refine titles with high impressions and low CTR.
- Run PageSpeed Insights on the live URLs.
