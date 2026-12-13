---
name: x-paid-promo-finder
description: >-
  Checks paid creator-deal platforms (Pixero, Directly, Naano, Hyperorganic,
  River, Transformer, PaidPost, Airaa, Slotted, Passionfroot, Tutti, Bandwagon, MadeForCollab, The Belt, Celebex, Gott Creators, Unfair) for open X (Twitter) promo deals for @unfiltered_ajit,
  and reports which are new, open, applied, or closed. Use when the user types
  /x-paid-promo-finder or asks whether there are any paid promo deals for them.
---

# X Paid Promo Finder

Opens each creator-deal platform in the user's already-logged-in Chrome, reads the deals list, and reports what is available. Read-only by default.

## Setup

- Load the `claude-in-chrome` skill first, then use its tools. The user is already signed in; never ask for, type, or store credentials.
- X handle: `@unfiltered_ajit`.

## Platforms (check in this order)

| Platform | URL | Trust |
|---|---|---|
| Pixero | https://pixero.ai/for-creators | ok |
| Directly | https://directly.so/for-creators | ok |
| Naano | https://naano.com/creator | ok |
| Hyperorganic | https://creators.hyperorganic.ai | ok |
| River (Hackmamba) | https://river.hackmamba.io/ | ok |
| Transformer | https://transformer.gg/ | ok |
| PaidPost | https://paidpost.net/for-creators | ok |
| Airaa | https://app.airaa.xyz/ | ok |
| Slotted | https://creators.slotted.si/ | ok |
| Passionfroot | https://workspace.passionfroot.me/ | **yellow, user marked caution; report but flag** |
| Tutti | https://tutti.so/ | **yellow, user marked caution; report but flag** |
| Bandwagon | https://bandwagon.works/ | **yellow, user marked caution; report but flag** |
| MadeForCollab | https://www.madeforcollab.com/creators | **yellow, user marked caution; report but flag** |
| The Belt | https://thebelt.lol/ | **yellow, user marked caution; report but flag** |
| Celebex | https://celebex.notpeople.ai/creator/pools | **yellow, user marked caution; report but flag; always check Pools** |
| Gott Creators | https://gottcreators.com/creators | **red, user marked it bad; report but flag** |
| Unfair | https://unfair.so | **red, user marked it bad; report but flag** |

The source of truth for this list is the hidden `/creator` page in the portfolio repo (`src/components/Creator.tsx`). If the user adds a platform there or says so, update this table.

## Pixero layout (known)

- Tabs: Deals, Earnings, Profile.
- Deals tab has sections such as "Waiting on the brand" (applied, brand picks) and "Closed (n)" (e.g. "Not picked").
- A deal detail shows: brand, platform (X post), your rate, post-at time, launch date, "The launch" (which post to quote), "About the product", and a deadline for changing the rate. Buttons: Withdraw, Change rate.
- Open, unapplied deals appear in the list without an "Applied" label. Applied ones read "Applied · brand picks <Brand> · $<rate>".

## Celebex layout (known) - keep an eye on Pools

- Sidebar: Profile & accounts, Lists, Deals, Open offers, Pools, Earnings, Notifications.
- **Pools** (`/creator/pools`) is the one to watch. These are brand campaigns open to many creators: post by the rules, send the link, every counted post earns a place. Always open it, and also check Deals and Open offers.
- A pool shows: name (e.g. "Picsart · creator pool, season 2"), badge (e.g. "Open to everyone", meaning nothing to join), brand, date range, view goal, what counts (@handle, #hashtag, keyword), and prize tiers (#1 $1,000, #2 $800, ...).
- In the report, list each pool with: name, brand, dates, days left, what counts as a post, top prizes, whether it is open to everyone. Call out any pool that is new since the last check or ends within 3 days.

Other platforms: open the page, find the deals/opportunities/campaigns list, and read it; adapt to whatever layout appears.

## Procedure

1. For each platform, open the URL in a new tab and wait for the list to load.
2. If a login wall or error shows, record "needs login" or "unreachable" and move on. Do not attempt to sign in.
3. Read every deal: brand, rate, post date/time, what the post must do, apply or rate-change deadline, and status (new/open, applied, picked, not picked, closed).
4. Summarize for the user.

## Output

One table per platform, then a short list at the end:

- **Needs action now:** open deals not yet applied, soonest deadline first.
- **Applied, waiting:** brand, rate, deadline to change rate.
- **Picked:** brand, post time, quote-post target.
- **Closed / not picked:** one line each.

Keep it brief. Always include rate and deadline. Mention if a platform had nothing.

## Rules

- Read-only. Never click Apply, Withdraw, Change rate, or submit any form unless the user explicitly asks for that specific deal.
- Do not post to X or contact brands.
- Do not save deal details to memory; they go stale quickly.
- Flag the Gott Creators result as a platform the user marked red.
