---
name: reel-video-review
description: Use when a "Dimaag Ki Baatein" / neuroNOt episode has scene stills and an approved script but no voice yet, before any ElevenLabs credits are spent, or when the user says "review the video", "check the frames", "will this work on mute", "are the visuals strong or catchy".
---

# Reel Video Review (silent, before voice)

Judge the reel the way a muted scroller sees it: **frames plus captions, nothing else.** A voice cannot rescue a picture
that shows nothing, and every change is free until the voice is generated.

## 1. Build the silent cut
Render one still per script line (the video skill's stills step), then:

`~/.cache/stickman-studio/venv/bin/python <this skill>/scripts/silent_cut.py <episode folder> [stills folder]` (the Python with Pillow)

It writes `check/silent_sheet.jpg` (every shot with its caption, in order) and `check/silent.mp4` (captions timed at
reading speed, no audio). It fails if the still count differs from the line count.

## 2. Look, then judge
Open the sheet and **look at every frame**. Judge only what is visible; do not use the `visual` notes in script.json or
brief.md, because the viewer never sees what was intended.

**a. Pictures-only story.** Cover the captions: write in 3-4 sentences what happens. Compare with the script. Every
turn you could not see is a shot to fix.

**b. Shot table**, one row per frame:
| # | what I actually see | what the caption says | picture adds something / only repeats / contradicts / unclear |

**c. Catch.** Frame 1 alone: would a stranger stop, and what question does it raise? If none, propose a different frame 1.

**d. Flow.** Mark: 3 or more shots in a row with the same place and framing; a turn with no visible change; a key prop
or face that is small, hidden or under the caption; a final frame that does not show how it ended.

**e. Story.** Read the captions under the frames. Say where a muted viewer leaves and why, and name the strongest shot.

## 3. Verdict
Score 1-5 with shot numbers as evidence: **first frame, clarity on mute, variety, story, ending.** 4 = holds a muted
stranger. Any score under 4: give the fix per shot (new action, prop, framing or place; a line change only if no picture
can carry it), re-render those stills and review again, at most two rounds. A changed line goes back through
reel-script-review and the user.

## 4. Gate
Show the user the sheet, `silent.mp4`, the scores, what was fixed and what is still weak. **Generate no voice until they
approve.** Predictions about viewers are informed guesses; never state retention figures. Real verdicts go into
reel-script-review's `references/audience.md`.

Timing here is estimated, so pacing and lip movement are checked again on the final render.
