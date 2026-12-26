---
name: anti-slop-web
description: >-
  Design, copy, layout, and engineering guardrails for building websites and
  web apps that look intentionally crafted instead of generic AI-generated slop.
  Use whenever creating, redesigning, or reviewing landing pages, marketing
  sites, dashboards, portfolios, or web UIs to avoid cliché gradients, fake
  social proof, hollow hype copy, broken shells, and cookie-cutter templates.
  Also use for a UI slop audit or cleanup of an existing app: "looks
  AI-generated", "make it look professional", too many cards, badges, icons or
  words.
---

# Anti-Slop Web Guardrails

Practical rules to keep websites and web apps looking deliberately designed and authentic rather than generic AI output.

**The main test:** every visible element must justify its existence. When a screen looks unfinished, remove or regroup things before adding a card, gradient or animation.

**Auditing, cleaning up or redesigning an existing app?** Read [references/ui-slop-audit.md](references/ui-slop-audit.md) first. It covers the order of work, what needs the user's approval, and how to verify and report.

## 1. Visual & Layout Restraint

1. **Ban default AI palettes and glow spam:**
   - Do not default to dark `#0f172a` backgrounds with purple/indigo-to-pink/cyan gradients, glowing radial aura blobs behind every card, or neon borders.
   - Pick a disciplined palette: 1 base canvas tone (warm paper, crisp neutral, or deep ink), 1 elevated surface tone, 1 hairline border tone, and 1 primary accent color (plus semantic success/warning/error only where needed).
2. **Break the cookie-cutter section template:**
   - Do not automatically stamp out: `pill badge + centered H1 + 2 buttons -> 3 identical icon-in-box cards -> 3-tier pricing -> fake testimonials -> gradient CTA banner`.
   - Structure sections around what the product actually is: lead with a live interactive preview, real demo, or concrete workflow when applicable.
   - Vary section cadence and card density; avoid wrapping every text group in a card with border + shadow + rounded icon box.
3. **Typography and spacing discipline:**
   - Establish clear scale and contrast between headings, body (`15px–17px`, max line length `60ch–72ch`), and metadata. Use few sizes, and the same size for information of equal importance.
   - Use `tabular-nums` in the body font for numbers, timers and prices, and align them in tables. Keep `font-mono` for machine-readable content (code, commands, identifiers) unless the brand already uses it on buttons or badges.
   - Take spacing from the existing tokens, not arbitrary margins and padding.
   - Keep radii and shadows consistent across the entire app (one radius scale, subtle elevation instead of heavy drop shadows).
4. **Functional icons and zero decorative clutter:**
   - Do not put a `✨` sparkle icon, status dot, or pill badge above every section heading.
   - Use at most one small contextual badge only where it conveys real state or mode, and use icons for navigation, actions, or clear visual anchors rather than decoration.
   - Reserve badges for exceptions, warnings and states that need attention. Do not badge ordinary metadata or default states.
   - No pulsing dots, coloured left borders as accents, decorative eyebrow labels, needless uppercase or zero-padded numbering (`01 · LAUNCH`).
   - Use one icon library with one size and stroke scale. Use real brand logos for integrations, with accessible names.
5. **Fewer containers:**
   - No cards inside cards or nested borders. Use spacing first and the fewest borders that still show the structure.
   - Remove KPI tiles, counters, timestamps, charts and share controls that lead to no decision or action.
   - Charts that stay must be accurate: no decorative smoothing, and isolated data points stay visible.
6. **Hierarchy and use of space:**
   - Give each screen one dominant element and make its main task obvious. Aim for one filled primary action per view; make secondary and destructive actions look different.
   - Keep related items close, put larger gaps between groups, and place controls beside the content they affect.
   - Keep the main content and action above the fold on a 14-inch laptop. Cut oversized headers and padding.
   - Use the shared page container. Use the available width before wrapping or truncating, and drop maximum widths that only create empty space (keep them for long text).
   - Align headings, labels, buttons and columns. Give sibling controls the same height.

## 2. Authentic Copy & Zero AI Writing Tells

1. **Ban hollow AI hype words:**
   - Never use filler buzzwords in headings, CTAs, or descriptions: `supercharge`, `revolutionize`, `elevate`, `seamless`, `unlock`, `game-changer`, `next-gen`, `streamline`, `empower`, `effortless`, `cutting-edge`, `unleash`, `tapestry`, `delve`.
   - Write direct, specific copy that states what the tool does, how it works, and what output the user gets.
2. **Clean punctuation (no emdash overload):**
   - Avoid emdashes (`—`) in UI copy, labels, subtitles, and microcopy. Prefer plain commas, colons, periods, or concise separate sentences.
3. **No fake social proof or placeholder personas:**
   - Never invent `"10,000+ teams"`, `"4.9/5 stars"`, fake customer quotes (`Sarah K., Product Lead at Acme`), or unverified company logo strips.
   - Never ship `Lorem ipsum`, `John Doe`, `example.com` copy in visible UI, or hardcoded mock stats presented as real usage.
   - Status text ("Synced", "18 queued") must come from real data.
4. **Say less:**
   - Remove every sentence users can finish the task without, including intro paragraphs, repeated headings, sublabels and slogans. Show each fact once per page.
   - Give each input one clear label. Add helper text only when it is needed to complete the field or recover from an error.
   - Name the action on buttons: `Create project`, not `Submit`.
   - Use one term per concept across the app, in the customer's words. Keep database and engineering terms out of customer screens.
   - Avoid "X, not Y" slogans and strings of unrelated facts joined by dots or pipes. Separate them with layout.
   - Put optional explanations in accessible tooltips. Never hide essential information there.

## 3. Interaction, Motion & Component Craft

1. **No dead UI shells:**
   - Every visible button, tab, filter, search box, toggle, and form must actually do something. Remove unimplemented controls instead of leaving `onClick={() => {}}` or `href="#"` placeholders.
   - Always implement explicit empty, loading, disabled, and error states for async or user-input flows.
   - Never show an empty state while data is loading. Use one skeleton that matches the final layout, with no chained skeletons or loading flashes.
   - An empty state explains why it is empty. Add an action button only if the user can fix it. Hide sections that do not apply to this user.
   - Give clear feedback after an action and prevent duplicate submissions.
2. **Purposeful, LCP-safe motion:**
   - Never hide above-the-fold `<h1>` headings or hero copy behind `initial={{ opacity: 0 }}` mount animations (it delays Largest Contentful Paint and flashes blank content).
   - Keep transitions short (`150ms–250ms ease-out`), avoid continuous floating/bouncing idle loops, and respect `prefers-reduced-motion`.
3. **Consistent UI primitives:**
   - Reuse one shared button/input/card/badge system across every page rather than mixing ad-hoc Tailwind styles on one-off buttons.
   - Check for an existing component before creating one, and fix problems at the shared source so sibling pages match.
   - Keep hover, focus, selected, disabled and error states consistent. They must not shift the layout, so do not change font weight on selection if it moves things.
4. **Navigation and lists:**
   - Make navigable rows clickable across their full area, with a cue visible before hover. Keep row actions, keyboard access and text selection working.
   - Show the summary before the detail, and collapse long lists behind a specific "Show more".
   - Keep tabs, filters, sorting and pagination in the URL so refresh and sharing restore the view.
   - Never nest modals. Use a drawer, inline interaction or separate page.

## 4. Accessibility, Responsiveness & Hygiene

1. **Mobile + desktop integrity:**
   - Check layouts at `1440`, `1280`, `1024`, `768`, `390` and `375px`, with zero horizontal overflow, no clipped headings, and comfortable touch targets (`>= 36px`).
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
- Each screen passes: understood within five seconds, next action obvious, nothing left to remove.
- You looked at the rendered screens, not just the code, before calling it done.
- Every visible control works end-to-end, and `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass cleanly.
