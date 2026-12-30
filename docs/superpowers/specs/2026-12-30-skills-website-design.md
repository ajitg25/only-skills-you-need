# Skills website: design

Approved in conversation on 2026-12-30.

## Intent

Let other people find, understand and install the skills in
`ajitg25/only-skills-you-need`, at `https://skills.ajitgupta.online`.

## Goals

- A visitor can find a skill and copy a working install command quickly.
- Pushing a skill to `main` updates the site, with no second copy to maintain.
- Someone opening the GitHub repo sees only skills, not website code.

## Non-goals

- No backend, database, accounts, ratings, payments or install counts at launch.
- No changes to the skills themselves.

## Anti-goals

- Install commands that do not work.
- Presenting other people's skills as Ajit's own.
- Invented numbers, testimonials or social proof.

## Approaches

| Approach | Trade-off |
| --- | --- |
| **Next.js, static pages (picked)** | Fast and crawlable; backend routes can be added later in the same project |
| Vite, like the portfolio | Familiar, but page generation is hand-written and a backend is separate |
| Next.js with a database now | Only pays off with accounts, ratings or payments |

## Decided

- Subdomain `skills.ajitgupta.online`, not `/skills` on the portfolio.
- Site code is in `website/` on a separate `website` branch with its own history.
  `main` has no website files. The branch is still publicly visible.
- Vercel's production branch is `website`, with root directory `website/`.
- `faceless-reel-script-studio` and `x-creator-paid-deals-guide` are not listed.
- The look is shown to Ajit before anything goes live.

## Content

- The build reads skills from `main`. A local path can be used in development.
- A webhook on pushes to `main` triggers a Vercel rebuild.
- The site keeps a small file with each skill's category, short summary and
  visibility. A new skill with no entry still appears, using its own description.
- The build fails if a hidden skill would be published or if no skills are found.

## Pages

- **Home:** headline, picker command (`npx skills add ajitg25/only-skills-you-need`;
  not install-all, which would include unlisted and personal skills), search, category filter, skill list
  with a copy button for each skill.
- **Skill page (`/<name>`):** what it does, when to use it, requirements, install
  command, full SKILL.md, GitHub link, and author and licence for vendored skills.
- **Own-workflow group:** Reel channel skills, `medium-article-writer` and
  `x-paid-promo-finder`, labelled as built for Ajit's own work.
- Sitemap, robots.txt, llms.txt, canonical URLs, social cards and a 404 page.

## Left to the builder

Visual design (subject to review), category names, summaries and Markdown rendering.

## Needs Ajit

- A look at the design before launch.
- One DNS record for `skills` at the domain's DNS provider.
