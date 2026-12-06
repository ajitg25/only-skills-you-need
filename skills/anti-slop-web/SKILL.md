---
name: anti-slop-web
description: >-
  Design, copy, layout, and engineering guardrails for building websites and
  web apps that look intentionally crafted instead of generic AI-generated slop.
  Use whenever creating, redesigning, or reviewing landing pages, marketing
  sites, dashboards, portfolios, or web UIs to avoid cliché gradients, fake
  social proof, hollow hype copy, broken shells, and cookie-cutter templates.
---

# Anti-Slop Web Guardrails

Practical rules to keep websites and web apps looking deliberately designed and authentic rather than generic AI output.

## 1. Visual & Layout Restraint

1. **Ban default AI palettes and glow spam:**
   - Do not default to dark `#0f172a` backgrounds with purple/indigo-to-pink/cyan gradients, glowing radial aura blobs behind every card, or neon borders.
   - Pick a disciplined palette: 1 base canvas tone (warm paper, crisp neutral, or deep ink), 1 elevated surface tone, 1 hairline border tone, and 1 primary accent color (plus semantic success/warning/error only where needed).
2. **Break the cookie-cutter section template:**
   - Do not automatically stamp out: `pill badge + centered H1 + 2 buttons -> 3 identical icon-in-box cards -> 3-tier pricing -> fake testimonials -> gradient CTA banner`.
   - Structure sections around what the product actually is: lead with a live interactive preview, real demo, or concrete workflow when applicable.
   - Vary section cadence and card density; avoid wrapping every text group in a card with border + shadow + rounded icon box.
3. **Typography and spacing discipline:**
   - Establish clear scale and contrast between headings, body (`15px–17px`, max line length `60ch–72ch`), and metadata (`font-mono` + `tabular-nums` for numbers, timers, dimensions, and prices).
   - Keep radii and shadows consistent across the entire app (one radius scale, subtle elevation instead of heavy drop shadows).
4. **Functional icons and zero decorative clutter:**
   - Do not put a `✨` sparkle icon, status dot, or pill badge above every section heading.
   - Use at most one small contextual badge only where it conveys real state or mode, and use icons for navigation, actions, or clear visual anchors rather than decoration.

## 2. Authentic Copy & Zero AI Writing Tells

1. **Ban hollow AI hype words:**
   - Never use filler buzzwords in headings, CTAs, or descriptions: `supercharge`, `revolutionize`, `elevate`, `seamless`, `unlock`, `game-changer`, `next-gen`, `streamline`, `empower`, `effortless`, `cutting-edge`, `unleash`, `tapestry`, `delve`.
   - Write direct, specific copy that states what the tool does, how it works, and what output the user gets.
2. **Clean punctuation (no emdash overload):**
   - Avoid emdashes (`—`) in UI copy, labels, subtitles, and microcopy. Prefer plain commas, colons, periods, or concise separate sentences.
3. **No fake social proof or placeholder personas:**
   - Never invent `"10,000+ teams"`, `"4.9/5 stars"`, fake customer quotes (`Sarah K., Product Lead at Acme`), or unverified company logo strips.
   - Never ship `Lorem ipsum`, `John Doe`, `example.com` copy in visible UI, or hardcoded mock stats presented as real usage.

## 3. Interaction, Motion & Component Craft

1. **No dead UI shells:**
   - Every visible button, tab, filter, search box, toggle, and form must actually do something. Remove unimplemented controls instead of leaving `onClick={() => {}}` or `href="#"` placeholders.
   - Always implement explicit empty, loading, disabled, and error states for async or user-input flows.
2. **Purposeful, LCP-safe motion:**
   - Never hide above-the-fold `<h1>` headings or hero copy behind `initial={{ opacity: 0 }}` mount animations (it delays Largest Contentful Paint and flashes blank content).
   - Keep transitions short (`150ms–250ms ease-out`), avoid continuous floating/bouncing idle loops, and respect `prefers-reduced-motion`.
3. **Consistent UI primitives:**
   - Reuse one shared button/input/card/badge system across every page rather than mixing ad-hoc Tailwind styles on one-off buttons.

## 4. Accessibility, Responsiveness & Hygiene

1. **Mobile + desktop integrity:**
   - Ensure layouts hold cleanly at `375px` mobile and `1280px+` desktop with zero horizontal overflow, no clipped headings, and comfortable touch targets (`>= 36px`).
2. **Semantic HTML and keyboard access:**
   - Use landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), a single `<h1>` per page, real `<button>`/`<a>` elements (no clickable `<div>` without keyboard support), visible `:focus-visible` outlines, and `>= 4.5:1` contrast on body text.
3. **Clean boilerplate:**
   - Strip template leftovers (unused default SVGs, demo routes, commented-out blocks, `console.log` debug statements) before finishing.

## 5. Pre-Ship Anti-Slop Audit

Run a quick check over `app/` and `components/` (or `src/`) before committing:

```bash
grep -rnE "supercharge|revolutionize|elevate|seamless|unlock|game-changer|next-gen|streamline|empower|effortless|unleash|Lorem ipsum|Acme|John Doe|href=\"#\"" app components src 2>/dev/null || true
```

Also verify:
- No `—` emdashes sneaking into UI copy unless genuinely required.
- Hero `<h1>` and primary CTA are immediately visible without waiting on fade-in timers.
- Every visible control works end-to-end, and `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass cleanly.
