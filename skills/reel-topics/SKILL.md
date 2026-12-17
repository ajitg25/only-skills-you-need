---
name: reel-topics
description: >-
  Use when the user wants topic ideas for the next faceless Reel or Short on the
  Hinglish "why do humans do X" psychology channel ("Dimaag Ki Baatein"):
  "next topic", "topic ideas", "what should the next video be", or step 1 of
  reel-pipeline. Produces a 5-topic shortlist and stops for approval.
---

# Reel Topics (step 1 of reel-pipeline)

Output: **5 topics, then stop.** No script, no voice, nothing generated until the user picks one.

## Channel profile (default; user can override)
Everyday human psychology, *why/how do we...* · "Your mind, explained in 45 seconds, in simple Hindi" · Hinglish (voice Devanagari, captions Roman) · Instagram Reels 9:16, 40–55 s · series "Dimaag Ki Baatein #N" · pillars: relatable behaviour (R), famous experiments (E), relationships & social (S), habits & focus (H).

## Steps
1. Read `~/Documents/Github/insta-video/episodes/TOPICS.md`. Never repeat a title or a concept already there (any status).
   **Strict duplicate check (mandatory, show the result in the shortlist):** also `ls episodes/` and grep every `episodes/*/brief.md`, `script.json` and TOPICS.md for the concept name, its synonyms and the title words (e.g. 'sunk cost', 'Ben Franklin'). Any hit in ANY earlier episode, even one not marked in `concepts.md` or still unposted, means the topic is already done: drop it. Treat a near-identical angle as a repeat too (e.g. overthinking vs rumination), and say so if you keep a close one. Never trust `concepts.md` alone: mark `used: NNN` from TOPICS.md first (episodes 001-015 were not marked, which let a duplicate through).
2. **Trend research (mandatory, never skip, never answer from memory).** Find what is working *right now* and write findings to `episodes/TRENDS.md` (dated block, with URLs). Run searches in parallel:
   - **WebSearch** (`mode: "extended"` for the first query, "standard" for the rest): "Hinglish psychology reels viral", "psychology shorts Hindi most viewed this month", "psychology facts reel trending", "why do we ... shorts viral <current month>", plus Reddit/X chatter on what people are asking about their minds this week.
   - **YouTube Shorts**: search the Shorts tab for Hindi/Hinglish psychology; note top titles, view counts, upload age, channel size. Use `mcp__claude-in-chrome__*` (load via ToolSearch) to open youtube.com/results?search_query=...&sp=EgIQCQ%253D%253D (Shorts filter, sorted by view count / this month). Read titles + views with get_page_text.
   - **Instagram**: public pages only; search Reels / hashtags (#psychologyfacts #hindipsychology #dimaag) in Chrome if the user is logged in. If login-walled or blocked, say so, do not guess, and lean on YouTube + web results.
   - **Our own results**: if the user has numbers for earlier episodes (views, watch time, saves), read them or ask once; weight concepts/pillars/hooks that beat our average.
   Extract per source: topic, hook wording, format, views vs channel size (outlier = small channel, big views), age. Outliers matter more than raw views. Record 5-10 "what is working" patterns and any rising topics (news, exam season, festival, a viral term).
3. Pick from `references/concepts.md` (rows without `used:`), **ranked by the trend evidence from step 2**, not just pillar balance. Prefer: concept with proven outlier demand > pillar used least in the last 5 episodes > others. Topics found in research that are not in the bank: map them to a real named concept with a findable source, or drop them; add the good ones to the bank with a `trend:` note (source URL + date).
4. Write 5 topics across at least 3 pillars, each in exactly this table:

| field | content |
|---|---|
| Title | Hinglish question a viewer would say: "Raat ko hi overthinking kyun hoti hai?" |
| Hook (0-3 s) | first spoken line; inside the feeling or a surprising claim; borrow the *pattern* of a working hook, never copy a creator's words |
| "That's me" | the everyday moment the viewer recognises |
| Concept + source | one named concept + study to verify (author, year) |
| Takeaway | one small thing to try |
| Visual beats | 3 picturable moments (place, action, prop) the storybook kit can build |
| Pillar · risk | pillar letter; `safe` or what needs care |
| Trend evidence | 1-2 lines + URL: what in step 2 supports this topic (or "bank only, no trend signal") |

5. One-line recommendation (which first, why, citing the trend evidence). Append all five to TOPICS.md as `suggested` with today's date. **End the turn.**

## A good topic
Everyone has felt it (bed, phone, friends, exams, office, family) · one concept explainable with one analogy · a findable source · happens somewhere drawable (bedroom, office, street, classroom, group chat) · evergreen.

## Never suggest
Dark psychology/manipulation · diagnosis or treatment claims · self-harm, abuse, trauma detail · myths (10% brain, left/right brain people, 21-day habits, learning styles, goldfish attention) · unsourced statistics ("90% log...").

## Sets the storybook kit already has (cheapest topics to animate)
Night bedroom with bed, desk, window and thought clouds · daytime office with coworkers · psychologist's study with notice board · painted European town square (art pack). New places cost more build time; flag it in "Visual beats".
