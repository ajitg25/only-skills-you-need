---
name: daily-video-series
description: >-
  Runs a recurring "Day N" video series (daily update, leaderboard recap,
  changelog reel) with a repeatable skill: day counter, data diff against the
  previous day, scripts that never repeat, and one folder per day. Use when a
  video is produced on a schedule from changing data.
---

# Daily Video Series

## 1. State and folders

- `state.json` in the skill folder: `{ "lastDay": n, "usedOpenings": [], "usedClosings": [] }`. Day N is the argument, or `lastDay + 1`; state it in one line and continue, do not ask.
- One folder per day in the repo: `videos/daily/day-N/` with `Day-N.mp4`, `script.txt`, `caption.txt`. Snapshot the day's data (`snapshots/day-N.json`) so tomorrow can diff against it.
- Commit the mp4 only if the user wants it (about 40 MB per day for 35 s at 1080p; GitHub rejects files over 100 MB).

## 2. Script that is different every day

- Fixed anchors only: brand and "Day N" in the first two lines, the site in the last line.
- Read the last 3 `script.txt` files and the used lists; choose an opening and closing that are not in them and never reuse the same first or last sentence. Rotate a pool and write fresh variants.
- Middle = 2 or 3 data stories from a menu, preferring what changed since yesterday: newest joiner and where they landed, the cutoff rank (for example 10th place), new number one or top-3 swaps, biggest climber, longest streak, totals and milestones, a language story, the tallest item.
- Numbers in words, spelled names for text to speech, no private data.
- **Print the script before recording; display only.** Do not ask for approval or wait.

## 3. Pipeline per day

Data (read-only database or API) -> script -> voiceover -> scripted capture -> assemble -> export -> caption. See `web-app-demo-video` and `heygen-voice-captions-mix`. Finish by updating `state.json` and suggesting the post caption; never post anything.
