---
name: faceless-reel-script-studio
description: >-
  Use when making faceless Reels, Shorts or TikToks and the user needs topic ideas, a narration
  script, a script review, a check that the video works on mute, or the captions and titles to post
  it: "give me reel ideas", "write a 45 second script", "is this script good", "will people watch
  this", "write the caption". Any niche, any language.
---

# Faceless Reel Script Studio

Takes a short faceless video from idea to ready-to-post text: topics, script, tough review, mute check, post copy. Stop for the user's approval after topics and after the script, because voice and rendering cost money.

## Setup, first use only

Ask in one message, then save the answers to `channel.md` in the user's project folder:

1. Niche and the promise in one line ("money habits explained in 45 seconds")
2. Spoken language, and the caption language or script if different
3. Platforms, target length, one narrator or two speakers
4. Topics to avoid
5. Where episodes live (default `episodes/NNN-slug/`)

Later sessions read `channel.md` and skip the questions.

## Step 1. Topics

1. List earlier episodes and `topics.md`. Drop any idea whose concept, synonym or title was already used, and show that this check ran.
2. Search for what works now in this niche: titles, hook wording, views compared with channel size, age. A small channel with big views is the strongest signal. If a site is blocked, say so instead of guessing.
3. Give 5 topics, each with every field:

| Field | Content |
|---|---|
| Title | a question or claim a viewer would say aloud |
| Hook | the first spoken line |
| "That's me" | the everyday moment the viewer recognises |
| Idea and source | one named idea, and the source that supports it |
| Takeaway | one small thing to try |
| Visual beats | 3 moments that can be drawn or filmed |
| Evidence | what in the search supports it, with a link, or "no trend signal" |

4. Recommend one and say why. **Stop until the user picks.**

## Step 2. Script

Open the source first. If it says less than the topic assumed, soften the line.

- **Length:** 12 to 16 lines for 40 to 50 seconds. Start at 2.5 spoken words a second, then use the real speed of the user's voice.
- **Lines:** 3 to 9 words, one picture each.
- **Order:** hook, a small scene with a character who wants something, a turn, the explanation, the tip, then how the scene ended, and a question about the viewer's life.
- **Balance:** the scene gets about as many lines as the explanation.
- **Words:** what a friend would say aloud. Write numbers as words in voice text.
- **Visual beats:** name an image (a coin sinking, two bars), because captions already show the words.

Write `brief.md` (line table, sources, word count) and `script.json`:

```json
{"title": "Why you check your phone at red lights",
 "lines": [{"voice": "The light turns red.", "caption": "The light turns red.",
            "visual": "car at night, red glow on hands, phone on seat"}]}
```

`voice` and `caption` differ only when the caption uses another script or spelling. Keep the same number of words in both, so voice timings map onto captions. Add `"speaker"` to each line for two speakers.

## Step 3. Review

Run `python3 scripts/check_script.py <episode folder>` from this skill's folder. It must print PASS.

Then follow [references/review.md](references/review.md): read as a stranger, find where people leave, rewrite those lines, check every claim, score it. Show the user the final script and scores. **Stop until the user approves.**

## Step 4. Mute check

Before paying for voice, put one still per line in order with its caption. Judge only what is visible:

- With captions covered, can you tell the story? Every turn you cannot see is a shot to fix.
- Does frame 1 raise a question by itself?
- Are there 3 shots in a row with the same place and framing?
- Is a key face or prop small, hidden or under the caption?
- Does the last frame show how it ended?

## Step 5. Post copy

Follow [references/post-copy.md](references/post-copy.md) for Instagram, YouTube Shorts, TikTok and X.

## Rules

- Every number and "studies show" needs a source that was opened. Otherwise cut it.
- Never predict views, retention or income.
- Health, money and legal lines stay general and hedged.
- Borrow the pattern of a working hook, never another creator's words.
- Log what the user accepts and rejects in `channel.md`. It outranks this skill's defaults.
