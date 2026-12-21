---
name: reel-post-copy
description: >-
  Use when a finished episode of the Hinglish psychology Reel channel ("Dimaag Ki Baatein") needs its posting text:
  Instagram caption, YouTube Shorts title and description, X post ("write the caption", "post copy", "youtube title",
  "description for shorts"), or step 4 of reel-pipeline after final_mix.mp4 exists.
---

# Reel Post Copy (step 4 of reel-pipeline)

Input: `episodes/NNN-slug/brief.md` (script + sources). Output: three files in the episode folder, `instagram.md`, `youtube.md` and `x.md`, in the exact shapes below. Worked example:
`references/example-005.md` (instagram + youtube of episode 005). The Drive sync uploads an episode only when all three exist.

## Voice (both platforms)
- Casual Hinglish in Roman script, how a friend talks. Short sentences. Same channel voice in every episode.
- **Open on the everyday moment** the viewer recognises ("Bedroom se uthe, kitchen gaye, fridge khola..."). Never open with
  "Did you know", "Kya aap jaante hain", "In this video", or the concept name.
- One first-person line per Instagram caption ("Mere liye jo kaam karta hai...", "Mera desi jugaad: ...").
- **Honest about the science:** name the concept once; if the brief's sources are mixed or hedged, say so in plain words
  ("Honest note: is pe research mixed hai."). No numbers the brief did not verify; no "scientists proved".
- 1–2 emojis per caption, placed where a person would put them. No 🔥🤯💯, no "mind-blowing", "game changer", "must watch".
- End on the episode's comment question about the viewer's own life, then "👇" (Instagram) or "Comment karo." (YouTube).
- Avoid AI tells: no em-dash chains, no "Let's dive in", no rhetorical triplets, no "Remember:" sign-offs.

**No episode number** in the title, caption, description or cover (user rule from ep 031). The `# NNN` file heading is internal.
The title is a full, plain question that states the problem.

## instagram.md
```
# NNN · Instagram caption

<hook: the everyday moment, 1–2 lines, one emoji at most>

<what is going on: 2–4 sentences, concept named once, the study told as a tiny story, no citation brackets>

<takeaway: the tip from the script, with one first-person line; a numbered list only if there are 2 tips>

<comment question> 👇

#dimaagkibaatein #<concept> #psychologyhindi #<topic> #<topic>      (exactly 5)

---
Music: "Investigations" & "Morning" by Kevin MacLeod (incompetech.com), CC BY 4.0. SFX: Kenney & OpenGameArt (CC0).
```
Length 90–170 words before the hashtags.

## youtube.md
```
# NNN · YouTube Shorts

**Title:** <the episode's Hinglish title question, ≤ 60 characters> <optional 1 emoji> #Shorts

**Description:**
<1–2 line hook / reassurance>

<the finding with Author (Year) for each source in brief.md, 2–4 sentences; add the counter-study if the brief has one>

<tip, 1 line>

<comment question> Comment karo.

Dimaag Ki Baatein

Music: "Investigations" & "Morning" by Kevin MacLeod (incompetech.com), CC BY 4.0. SFX: Kenney & OpenGameArt (CC0).

#Shorts #psychology #<concept> #hindi #<topic>      (exactly 5)
```
If the episode used other music, change the credit line to what `mix.py`/`sfx.json` used (CC BY needs the credit).

## x.md (free, unverified X account: 280 characters per post)
```
# NNN · X post

**Post** (attach final_mix.mp4):
<one post, 280 characters or fewer>

**Reply** (post it under the first one):
<source or concept line, then the Music/SFX credit line>. Reply also 280 or fewer.
```
**Hard rule: it must read like a normal person typing, never like AI.** This is the user's explicit, permanent rule.
- Write it fresh for X. Do not shorten the Instagram caption. Different opener, different rhythm, same facts.
- Lowercase sentence starts are fine. Plain words, one thought, one concrete detail from the episode (the scene or the study).
- No hashtags, no "thread", no "👇", no "Let's dive in", no "Did you know", no "Here's why", no "Remember:".
- No em dashes, no rhetorical triplets, no tidy moral at the end, no motivational sign-off. 0 emojis (1 only if a person would).
- Don't open every episode the same way or end every one on a question. A question is fine when it comes naturally.
- Honest hedges stay ("pakka nahi", "research mixed hai"). No number the brief did not verify.
- Keep the verbs gender neutral (no "karta hoon" / "karti hoon").
- Source and music credit go in the reply, not the post (CC BY needs the credit).
- Check: both parts ≤ 280 characters, no `#`, no `—`.

## Steps
1. Read brief.md (script, sources, takeaway, comment question) and the episode README's music.
2. Write all three files to the shapes above. Reuse the script's own lines and picture words; don't invent new claims.
3. Check: no Cyrillic/odd Unicode slipped in (`python3 -c` scan for `[Ѐ-ӿ]`), 5 hashtags in instagram and youtube, credit line
   present everywhere, title ≤ 60 chars, x.md within 280 and slop-free. Show the files to the user.

## Common mistakes
| Mistake | Fix |
|---|---|
| Caption restates the concept like a textbook | start in the moment, explain with the study as a story |
| Percentages or "studies prove" | only what brief.md verified; hedge words the script used ("aksar", "shaayad") |
| Hashtag wall | exactly 5 |
| Credit line dropped | CC BY music requires it on every post |
| Same opener every episode | the hook comes from this episode's own scene |

## Cover
The episode's `cover.jpg` (made in storybook-reel-video step 10) is posted with the copy: Instagram "Edit cover" → `cover.jpg`; YouTube Shorts custom thumbnail. If it is missing, go back to that step before declaring the episode ready to post.
