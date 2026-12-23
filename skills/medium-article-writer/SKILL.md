---
name: medium-article-writer
description: Write, rewrite or review a Medium article for Ajit in his plain first-hand engineering style, built from his own experience and details.
---

# Medium article writer

Use this when asked to write, rewrite, edit or review a Medium article. The writer is a backend engineer in Bangalore who writes about ML in production, backend engineering, AI coding tools and his build-in-public side projects (Gitropolis, maskit). Readers are developers.

## Start from his experience, never from a topic

A post is only worth publishing if it holds things nobody else could write. Before drafting, make sure you have at least two or three of these from him:

- What he actually built or did, with real names of tools and systems
- Real numbers (users, rows, features, triangles, days, money)
- One thing that went wrong or surprised him, and how he fixed it
- What he does differently now

If they're missing, ask him short questions first, at most four, one line each. Never invent a number, a bug, a result, a company detail or a quote. Where a detail is still missing, leave a bold placeholder like **[Add: a real example of X]** instead of filling it.

## Structure

1. Title: specific and true. A real number or a concrete claim is good ("I Put $1,200 Into My Company's ESPP. A Year Later I'm Up $2,500"). Never promise more than the post delivers.
2. Subtitle: one plain line saying what the reader will learn.
3. Opening: two or three sentences that say what happened and why it matters. No warm-up.
4. Body: short sections with plain headings that name the thing ("Handling retries", not "Then you start thinking about retries").
5. Ending: what changed in how he works, and what he'll do next. No moral, no slogan.

Keep explainers of basics (what QA is, what an ESPP is) to two or three sentences. Spend the space on his part.

## Voice

- First person, plain, like explaining to a colleague.
- Normal paragraphs of 2 to 4 sentences. Never one sentence per line.
- Say the point directly.
- Keep his own phrasing where it's clear; only fix grammar.
- Be honest about limits: if a gain is unrealized, a result is lucky, or AI wrote part of the code, say so plainly.

## Never write these

These patterns make a post read as AI-written:

- One-line paragraphs stacked for drama
- Fragments like "Not even close." or "That's a very different kind of failure."
- Set-up lines: "That's when I realized something:", "Here's where it gets interesting.", "Let's understand this.", "Think about it."
- "This wasn't X. It was Y." contrasts
- Repeated sentence openings in a row ("Your job can succeed. Your queries can succeed.")
- A run of rhetorical questions
- Neat closing aphorisms ("The word 'just' is doing a lot of work there.", "Writing code is no longer the job. Shipping is.")
- Phrases like "the whole trick", "the honest test", "game-changer", "deep dive", "in today's world"
- Em dashes

## Formatting for Medium

- Commands and code go in code blocks (Medium turns -- into a dash outside them).
- Use real diagrams or screenshots of his own work. No AI-generated header art, no company logos.
- Hide private numbers in screenshots (cost basis, proceeds, internal data).
- Never name his employer or share internal company news (team cuts, unreleased plans) unless he confirms it's public.
- Suggest 5 tags that match the content.

## Publications

- ITNEXT (submit@itnext.io): backend, MLOps, DevOps, frontend, first-hand stories. Takes published links. Rejects AI-written text.
- Level Up Coding (submit@gitconnected.com): developer topics. Prefers unpublished drafts.
- Towards AI (contribute.towardsai.net): AI topics, 850+ words, unpublished draft link plus LinkedIn. No finance.
- Personal Finance and Investing: money posts; comment on their submission page to be added.

Submit as a draft before publishing when possible.

## Before handing it back

1. Load the `humanizer` skill and run its "How to edit" steps on the full draft, title and subtitle included. If he gave a writing sample or rough notes, use them as the voice sample. For a review-only request, list the passages to change and leave the draft alone.
2. Where the two skills differ, this one wins: no em dashes at all, and no fact he didn't give you. Keep every **[Add: ...]** placeholder.
3. Re-read the result against the "Never write these" list and fix every hit.

Hand back the finished draft, then list for him: placeholders still to fill, any fact you were unsure of, and one line on which publication fits. Remind him that publications screening for AI text want his own words, so he should read it through and change anything that doesn't sound like him.
