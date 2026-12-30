# Skills Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** A static site at skills.ajitgupta.online where people find and install the skills.

**Architecture:** Before each build, a script gets the skills from `main` (or a local folder). A small library turns them into typed data, joined with a hand-written catalog. Next.js prerenders every page.

**Tech Stack:** Next.js App Router, TypeScript, plain CSS, gray-matter, react-markdown, remark-gfm, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-30-skills-website-design.md`

## Global Constraints

- All site code is in `website/` on branch `website`; `main` is never modified.
- Site URL: `https://skills.ajitgupta.online`. Repo: `ajitg25/only-skills-you-need`.
- Per-skill command: `npx skills add ajitg25/only-skills-you-need --skill <name>`.
- Never published: `faceless-reel-script-studio`, `x-creator-paid-deals-guide`.
- No backend, invented numbers or testimonials.
- Nothing is deployed before Ajit has seen the design.

## Review Focus

- A new skill with no catalog entry still gets a page (Task 1 test).
- A hidden skill never reaches pages, search, sitemap or llms.txt (Tasks 1 and 3).
- Relative links in SKILL.md open the file on GitHub, not a 404 (Task 1 test).
- A search with no matches says so and offers a reset (Task 2 check).
- Clipboard access is refused: the command stays visible and selectable (Task 2 check).

### Task 1: Skill data

**Files:** `website/scripts/sync-skills.mjs`, `website/lib/catalog.ts`, `website/lib/skills.ts`, `website/lib/skills.test.ts`

**Produces:**
- `type Skill = { name; summary; description; category; personal: boolean; credit?: { author; url; license }; body: string }`
- `loadSkills(dir?: string): Skill[]`, `getSkill(name: string): Skill | undefined`
- `installCommand(name?: string): string`, `resolveSkillLink(name: string, href: string): string`

- [ ] Write failing tests: hidden names absent; uncatalogued skill uses its own description and category `Other`; empty folder throws `No skills found`; `resolveSkillLink('a','./references/x.md')` is `https://github.com/ajitg25/only-skills-you-need/blob/main/skills/a/references/x.md`; absolute and `#` links unchanged; exact install commands.
- [ ] Implement. Sync copies from `SKILLS_REPO_DIR` when set, otherwise shallow-clones `main`; output is git-ignored.
- [ ] `npm test` passes; commit.

### Task 2: Pages and design

**Files:** `website/app/{layout,page,not-found}.tsx`, `website/app/[skill]/page.tsx`, `website/app/globals.css`, `website/components/{SkillBrowser,CopyCommand}.tsx`

**Consumes:** Task 1 functions.

- [ ] Home: picker command, search over name, summary and description, category filter, list, own-workflow group.
- [ ] Skill page: summary, description, command, rendered SKILL.md, GitHub link, credit. Unknown names return 404.
- [ ] `npm run build` passes; check desktop and phone widths, keyboard use, no-match search and refused clipboard in a browser; commit.

### Task 3: Search engines and AI crawlers

**Files:** `website/app/{sitemap,robots}.ts`, `website/app/llms.txt/route.ts`, `website/app/opengraph-image.tsx`, `website/scripts/check-build.mjs`

- [ ] Canonical URL, title, description and social card on every page.
- [ ] `check-build.mjs` fails if a hidden skill name has a page or is in the sitemap or llms.txt, or if a listed skill has no page.
- [ ] Build and check pass; commit. **Stop: show Ajit the design.**

### Task 4: Launch (after Ajit approves the look)

- [ ] Push `website`; create the Vercel project with root `website/` and production branch `website`.
- [ ] Skip builds for `main` pushes, and confirm they leave no failed check on `main` commits.
- [ ] Add the domain; give Ajit the exact DNS record.
- [ ] Create a deploy hook for `website` and a GitHub push webhook to it; confirm a push to `main` rebuilds the site.
- [ ] Check live pages, a real single-skill install, and HTTPS. Link the site from the portfolio.
