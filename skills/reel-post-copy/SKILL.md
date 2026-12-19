---
name: reel-post-copy
description: >-
  Use when a finished episode of the Hinglish psychology Reel channel ("Dimaag Ki Baatein") needs its posting text:
  Instagram caption, YouTube Shorts title and description ("write the caption", "post copy", "youtube title",
  "description for shorts"), or step 4 of reel-pipeline after final_mix.mp4 exists.
---

# Reel Post Copy (step 4 of reel-pipeline)

Input: `episodes/NNN-slug/brief.md` (script + sources). Output: two files in the episode folder, `instagram.md` and
`youtube.md`, in the exact shapes below. Worked example: `references/example-005.md` (both files of episode 005).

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

## Steps
1. Read brief.md (script, sources, takeaway, comment question) and the episode README's music.
2. Write both files to the shapes above. Reuse the script's own lines and picture words; don't invent new claims.
3. Check: no Cyrillic/odd Unicode slipped in (`python3 -c` scan for `[Ѐ-ӿ]`), 5 hashtags each, credit line present,
   title ≤ 60 chars. Show both files to the user.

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
