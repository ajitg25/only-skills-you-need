---
name: reel-script
description: >-
  Use when an approved topic for the Hinglish psychology Reel channel needs its
  narration script: "script for <topic>", "write the script", or step 2 of
  reel-pipeline. Produces a Devanagari voice script, word-matched Roman
  captions, per-line visual beats, sources and a post caption, then stops for
  approval before any voice is generated.
---

# Reel Script (step 2 of reel-pipeline)

Input: one approved topic (from reel-topics or the user). Output: `brief.md` + `script.json` in a new episode folder, shown to the user. **Stop for approval; voice costs credits.**

## Steps
0. **Duplicate preflight (EVERY episode, EVERY time, even when the user names the topic or it is already in the queue):** before writing any script or spending credits, run `ls episodes/` and grep all `episodes/*/brief.md`, `script.json` and `TOPICS.md` for the concept name, its synonyms and the title words (e.g. 'sunk cost', 'Ben Franklin'), and check `concepts.md` for `used:`. Any hit, in any earlier episode and whatever its status, means it is already done: do not make it. Stop, tell the user which episode has it, and propose a replacement. Print the check (command and result) in your reply so the user can see it ran.
1. Episode number = highest `episodes/NNN-*` + 1. Folder: `~/Documents/Github/insta-video/episodes/NNN-slug/`. Mark the topic `approved` in `episodes/TOPICS.md`.
2. Verify the source on the web (study or reputable summary). If the finding is weaker than the topic assumed, soften the line; never overstate.
3. Write the script to this contract.

4. **Run reel-script-review** (required) on the draft and apply its fixes before showing anything to the user.

## Script contract
- **Style:** Toy 3D (default) is a two-speaker dialogue: add `"speaker": "meera" | "brain"` to every line and follow the flow in toy3d-reel-video 'Script shape' instead of the narrator order below. Storybook is one narrator, as written here.
- **12–16 lines, 90–120 words, 40–50 s** (Hindi TTS ≈ 2.5 words/s; ep 001: 94 words = 38 s).
- Each line 3–9 words and **one picture**. Unpicturable line → rewrite. Over 9 words → split.
- Order: 1 hook (title question or surprising claim) → 2–3 lines naming the feeling → 1 turn ("aur tabhi…", "lekin…") → 3–4 lines of psychology ("psychologists kehte hain…", the study's actual finding, one analogy) → 1 reassurance ("ye kamzori nahi hai") → 2–3 lines takeaway → last line: a comment question about the viewer's own life.
- **Balance (user rule from ep 023 on):** the first phase, the relatable story/example (hook + the scene the viewer recognises + the turn), must be as long as the science explanation, roughly equal line counts (e.g. 6–7 lines of story, 6–7 of science, 2–3 of takeaway). Do not shrink the example to 2–3 lines; make it a small scene with a beginning, a beat and an emotion. Keep the total 90–120 words by shortening lines, not the example.
- Hinglish: everyday English words stay English (phone, office, stress); no textbook Hindi (vichaar, chinta, mastishk).
- **Numbers are always spoken in English** ("thirty four days", "fifty six", "thirty percent", written in Devanagari as थर्टी फोर / फिफ्टी सिक्स / थर्टी परसेंट), never Hindi (चौंतीस, छप्पन, तीस). Roman captions use the English words too.
- No numerals, brackets, dashes or emoji in voice text. Full stops and commas set pauses.
- Medical-adjacent lines hedged: "psychologists suggest", "research mein dekha gaya".

## Output files
**brief.md** (show it in full):
1. Table per line: `# | Voice (Devanagari) | Caption (Roman) | Visual beat (set · action · expression · props)`.
   **Each Roman line has exactly as many words as its Devanagari line** (punctuation attached to words). Count every row; this is what maps voice timings onto captions.
   **Visual beats name a picture, not a plate of text (user rule from ep 027):** the burned-in caption is the only place spoken words appear, so never write a beat like "plate DOOBA PAISA LAUTTA NAHI". Write the image: a coin sinking with an arrow, two bars, ticks over person icons, a chilli, a brain. Text on screen only for a concept name once, short proper names/titles, A/B labels.
   **Sets:** each episode's visual beats use places not used in the last several episodes (check earlier scene.py) with a different palette, changing place per beat; name the place in the beat column.
2. Sources: claim → author, year, link → what it found.
3. Post caption: 4–6 Hinglish lines, study name, 5–7 hashtags, a comment question.
4. Word count, estimated duration, cast list, sets used.

**script.json** (read by storybook-reel-video):
```json
{"episode": "002", "slug": "spotlight-effect", "title": "Log aapko utna notice nahi karte",
 "series": "Dimaag Ki Baatein #2",
 "lines": [{"dev": "क्या आपको लगता है सब आपको देख रहे हैं?", "roman": "Kya aapko lagta hai sab aapko dekh rahe hain?",
            "visual": "classroom · hero walks in · worried · spotlight circle on hero"}]}
```
Worked example of the whole output: `references/example-episode.md` (episode 001).

## Common mistakes
| Mistake | Fix |
|---|---|
| Roman/Devanagari word counts differ | captions drift; recount, merge or split words |
| "Kya aap jaante hain…" opening | start inside the feeling |
| Ending "follow karo" | end on a question about the viewer |
| One line, two pictures | split it |
| Visual beat is a text plate repeating the narration | replace with an icon, prop, bar or arrow; captions are the only spoken text |
| Study cited but unchecked | step 2 first |
