---
name: cloudflare-ddos-guard
description: >-
  Use when a website or app on Cloudflare Pages or Workers should be protected
  from DDoS attacks, bot floods or surprise bills: "protect my site", "secure
  this website", "are we safe from DDoS", before launching a new pages.dev
  site, when the 100,000 requests a day limit runs out (error 1027), or when
  static files seem to use up Workers or Pages Functions requests.
---

# Cloudflare DDoS Guard

**Core idea:** static files are free and unlimited; every request that runs server code counts. So let server code run only where it is needed, and make sure a flood can stop a feature but never create a bill.

This is a settings job. **Do not change logic, UI, timers, polling, caching or features.** If one of those is a risk, list it as an optional idea with its trade-off and leave the decision to the user.

## Facts to work from

Limits and prices change: check them in the Cloudflare docs (add `/index.md` to a docs URL for plain text) before quoting them.

- Any public site can be attacked, on any plan, with or without a domain. The plan only decides the cost.
- **Workers Free:** 100,000 requests a day, shared by every project on the account, reset at 00:00 UTC. Past it server code stops, with no Workers bill.
- **Workers Paid:** every request that reaches the code is billed, even if the code rejects it. A spending limit reacts late, so it is not a hard cap.
- Rate limits or Turnstile inside the code protect the data, not the quota or the bill.
- WAF and rate limiting rules need a domain on Cloudflare. They cannot be added to `*.pages.dev`.
- An outside database or AI service has its own quota and its own bill.

## Steps

### 1. Measure what runs server code

Build the project, then run (in this skill's folder):

```bash
node scripts/audit.mjs <project-dir> <build-output-dir>
```

It prints the routing in force and how many static files run server code. Never judge this from the folder layout: a single dynamic file such as `functions/[handle]/page.js` makes Cloudflare's generated routing cover `/*`, the whole site. A `_worker.js` build (for example OpenNext) with no `_routes.json` does the same.

Also read the server code and note:
- public endpoints that cost money (AI, email, SMS) and have no login
- endpoints that query the database on every call
- how often one open tab calls the API: `100,000 / calls per hour` = tab-hours until the daily limit is gone

### 2. Tell the user the plan, then wait for a yes

Say what is exposed, what you will change, and what stays exposed. Ask whether the account is on Workers Free or Paid if you cannot see it, and whether they have a domain.

### 3. Fix the routing

Put `_routes.json` in the build output: in `public/` if the framework copies that folder, otherwise write it at the end of the build script. `exclude` wins over `include`; `*` matches across slashes.

| Site | Rule |
|---|---|
| Static pages plus some functions | `include` only the function paths |
| Every page is server-rendered | `include: ["/*"]`, `exclude` the hashed build folder, e.g. `/_next/static/*`, `/_astro/*` |
| Only `functions/api/*` files | Usually right already. Confirm with the audit and change nothing |
| No server code | Nothing to do |
| Workers with static assets (not Pages) | Assets are served first by default. Check `run_worker_first` is not wider than needed |

```json
{ "version": 1, "include": ["/api/*", "/*/profile", "/*/profile/"], "exclude": [] }
```

Cover each function path with and without the trailing slash. Exclude only files the site already serves publicly: excluding a build file that returns 404 today would expose it. New functions must be added to `include`, so say that in the file's `description`.

### 4. Prove nothing changed

Run the project's own tests and build, run the audit again, then compare old and new:

```bash
node scripts/compare.mjs <old-url> <new-url> / /about /api/thing /a/profile /unknown /assets/app.js
```

- Use **one build, copied twice**, with and without the new `_routes.json`. Two separate builds differ anyway: Next.js puts a new build ID in every page.
- Serve the copies with `wrangler pages dev <dir> --port N`, from a temporary folder. Stop those servers by process id afterwards.
- Include every page type, a real asset of each kind, an unknown path, and each function path. Avoid paths that write data.
- `VARIES` means the old version differs from itself between two loads, so it is not caused by the change. Any `DIFF` must be explained or fixed before going live.
- No flood or load testing on live sites.

### 5. Go live, only after the user says so

A push to the production branch usually deploys. Ask first, wait for the deployment to finish, then check the live pages, assets and APIs. Ask the user to test sign-in, because you cannot.

### 6. Hand over what only the user can do

- Workers & Pages > project > Settings > Runtime > **Fail open** for sites with static pages, so they stay up when the limit runs out. Keep **Fail closed** where server code guards private pages.
- On Free: stay there, and do not upgrade during an attack.
- On Paid: move to Free if the traffic fits; otherwise set a spending limit and an email alert.
- With a domain: a WAF rule and a rate limit in front of `/api/*`, "Under Attack" mode when needed, and a redirect from `pages.dev`, or attackers go around the rules.

End with what is still exposed. With no domain, a flood on an API path or a server-rendered page can still pause server features on **every** project of the account until 00:00 UTC. Never say the site is "DDoS-proof".

## Other hosts

The scripts and `_routes.json` are only for Cloudflare Pages. Elsewhere use the same order: find what is billed per request, serve static files without code, check the host's spending cap in its docs, then put a firewall in front.
