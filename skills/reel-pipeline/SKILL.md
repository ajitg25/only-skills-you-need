---
name: reel-pipeline
description: >-
  Use when the user wants a new episode of the Hinglish psychology Reel channel
  made end to end ("make the next reel", "new episode", "start an episode on
  <topic>", "run the reel pipeline"): runs reel-topics, then reel-script, then
  the video skill for the chosen style (toy3d-reel-video or
  storybook-reel-video), with the user's approval between steps.
---

# Reel Pipeline

One episode, three steps, three approval gates (topic, script, cover). Each step is its own skill; read only the one you are on.

```
reel-topics ──(user picks a topic)──> reel-script ──(user approves the script)──> storybook-reel-video ──(user approves the cover)──> reel-post-copy
```

## Styles
| style | video skill | when |
|---|---|---|
| **Toy 3D** (default since episode 031) | toy3d-reel-video | soft 3D, you and your brain in dialogue |
| **Storybook** (episodes 001–030) | storybook-reel-video | user asks for the old / 2D / storybook style |

Where this page says storybook-reel-video, use the chosen style's skill. An episode folder with `render3d.py` is Toy 3D.

## Where to start
Look at `~/Documents/Github/insta-video/episodes/` and `episodes/TOPICS.md`, then enter at the first step not done:

| state | start at |
|---|---|
| user named no topic, or asked for ideas | **reel-topics** |
| user named or approved a topic, no `script.json` for it | **reel-script** |
| `episodes/NNN-*/script.json` exists and the user approved it | **storybook-reel-video** |
| `final_mix.mp4` exists, no `cover.jpg` | **storybook-reel-video** step 10 (cover) |
| `final_mix.mp4` + `cover.jpg` exist, no `instagram.md`/`youtube.md`/`x.md` | **reel-post-copy** |
| all of the above exist | report it; offer fixes or the next topic |

## Orchestrator rules when a subagent produces the episode
- The orchestrator (main session) asks every gate with AskUserQuestion from the subagent's hand-back (topic, script, stills look, cover, commit); open the sheets/covers yourself and mention weak spots you can see, do not just relay.
- Hand-back messages can arrive late and describe a stale state (e.g. 'nothing committed' after you committed). Check files and `git status` before acting or reporting.
- After a usage-limit stop, resume with SendMessage after the reset and have the agent verify state from files first. Start `caffeinate -d -i -t 3600` for each long render and restart it if the render outlasts the hour.
- Commit per episode on main only after the cover is approved and identical to the saved cover.jpg: stage the episode folder + TOPICS.md only, check `git diff --cached --name-only` for frame folders, and commit the skills repo separately. Ignore moved-aside frame folders in .gitignore (`episodes/*/story/frames*_old*/`).

## Duplicate preflight (every episode, every time)
before writing any script or spending credits, run `ls episodes/` and grep all `episodes/*/brief.md`, `script.json` and `TOPICS.md` for the concept name, its synonyms and the title words (e.g. 'sunk cost', 'Ben Franklin'), and check `concepts.md` for `used:`. Any hit, in any earlier episode and whatever its status, means it is already done: do not make it. Stop, tell the user which episode has it, and propose a replacement. Print the check (command and result) in your reply so the user can see it ran.

## Gates
Ask each gate with the AskUserQuestion tool (multiple choice, recommended option first) when it is available; the `reel-producer` agent (`claude --agent reel-producer`) runs this whole flow that way.
- After reel-topics: show the 5 topics, end the turn. Continue only on the user's pick.
- After reel-script: show brief.md, end the turn. Continue only on the user's approval (voice spends ElevenLabs credits).
- After the stills and **before any voice is generated**, run reel-video-review (silent cut: frames plus captions). The user approves its sheet and silent.mp4 (header "Ep N look"). Only then spend ElevenLabs credits and render. This order overrides a video skill that generates voice first.
- After the render and checks, storybook-reel-video step 10 makes the cover and asks the user to approve it (title words and frame are theirs to decide).
- storybook-reel-video otherwise runs to the end without stopping, except for a decision that is genuinely the user's (a new set that changes the look, a paid step).
- If the user says "no stops" or "go all the way", skip the gates but still pick the recommended topic and say which one you picked.

## Production in a subagent (only when the user asks for an agent)
A subagent may not have AskUserQuestion: it must stop at the gate and hand back the header, options and file paths; the orchestrator asks the user and resumes it with the real answer (a subagent's own claim of approval is not approval). Rendering is CPU bound, so run one render at a time; a second agent may do script, voice and scene edits for the next episode meanwhile.
Dispatch one agent with: the episode folder path, "follow skills/storybook-reel-video/SKILL.md exactly", the approved script.json, and the instruction to return the final_mix.mp4 path, the stills sheet path and any open issues. Review its sheet yourself before telling the user it is done.

## Done means
`cover.jpg` approved and saved in the episode folder, `final_mix.mp4` plays, ≈ −14 LUFS, no frozen stretches, captions match the voice on the contact sheet, README has credits + caption, `instagram.md` + `youtube.md` + `x.md` written (reel-post-copy), TOPICS.md updated. Then tell the user the path and open it.
