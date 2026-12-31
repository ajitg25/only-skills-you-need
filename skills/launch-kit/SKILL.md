---
name: launch-kit
description: >-
  Use when finished launch videos and their text must be synced to Google Drive ("/launch-kit", "sync my launch videos to
  Drive", "upload the launch kit"), or when the user wants to pick between the older film styles: a 30-second story film, a
  7-second quick hook or a 7-second brand world. Works from inside one project, or on several named projects. For a new
  launch or feature video with a reel and text, use feature-drop.
---

# Launch Kit

One folder per project inside the user's shared Drive folder, holding for each video:

1. the launch (or feature) video, landscape
2. the Shorts version of that same video, `<video>-Shorts.mp4`
3. one Google Doc named `content`, covering every video in the folder

Everything in it carries one message: one problem, one promise, one action.

Asking for the kit is approval to upload to the user's own Drive folder. It is not approval to post, commit or change the project.

When the user asked only for a video, do steps 1 to 3, give them the file and offer the rest. Nothing is uploaded.

## The flow

| Step | A finished video exists | A new video is needed |
|---|---|---|
| 1. Look first | facts, first click, videos | the same |
| 2. Pick and plan | skip | pick one of three films, `BRIEF.md` |
| 3. Video | use the file as it is | make the picked film |
| 4. Short | convert | convert |
| 5. Content | from the video | from the brief |
| 6. Sync | check, then upload | the same |
| 7. Report | links and open points | the same |

## 1. Look first

- **Facts:** README, the live site, and any `SPEC.md` / `REVIEW.md` beside a video (they say which names and numbers are invented). Open the site link: does it work, and does it show what the video shows?
- **First click:** open the link signed out, at phone width. Write down the first thing a visitor can do, in the site's own words (`+ Add a build`, `[Paste YouTube link]`). The last frame, the X first reply and the Shorts description all send people to it.
- **Finished videos:** search the project, a sibling `<project>-launch-video`, `~/Movies` and `~/Downloads` for renders. Take the newest final export, not `raw`, `draft` or a clip in `assets/`. Look at a contact sheet of each.
- **Launch status:** what the user says beats the repo and the site. If a launch is postponed, keep the subject they want and leave dates out.

## 2. Pick and plan

Only for a new video. There are three films. Offer all three in one AskUserQuestion with `multiSelect`, the recommended one first with its reason. Each film they pick becomes its own video in the kit.

| Film | What it is | Skill | Recommend when |
|---|---|---|---|
| **Story film** | 30 seconds. A problem, one real task in the product, proof, a reason to try | `hyperframes`, type launch | the product needs explaining, or its best point is something you watch it do |
| **Quick hook** | 7 seconds. The logo stays still in the middle while 30 set scenes cut around it: Dock, phone, laptop, card wall. Read from the live site. Silent | `viral-hook-launch` | the site is live, the logo is clear, and they want it fast with no questions |
| **Brand world** | 7 seconds. The logo stays still here too, but the scenes are new every time and drawn from the product's own world. A tick on every cut, and a real vertical version | `launch-video` | the brand has its own look or objects, or a quick hook would look like everyone else's |

If the user already named a film, skip the question. If they said "no stops" or "you choose", take the first row that fits and say which.

Then read [references/video-plan.md](references/video-plan.md) and write `<project>/launch-video/BRIEF.md`. A story film needs all of it. The two 7-second films need only the problem, promise, action, first click and claims.

## 3. Video

| Found | Do |
|---|---|
| A finished video | Use that file as it is. Do not make, re-edit or re-render anything. |
| Several videos (launch, features) | Include each one the user named; if none named, the launch video plus finished feature videos. |
| No finished video | Make the picked film with its skill, as below. |

- **Story film**, in `<project>/launch-video/`: write three storylines from the brief, offer them in a single AskUserQuestion, recommended first, then go through to the render without more stops. With "no stops" or "you choose", pick one and say which. Show the real product. After the render, compare the film with the brief: every beat in order, every claim shown, the last frame as written.
- **Quick hook**, in `<project>/launch-video/quick-hook/`: no more questions. Its script guesses the name and the words from the page and can get them wrong (`funbuilds.pages.dev` came out as "Pages"), so set `name` and every word from step 1.
- **Brand world**, in `<project>/launch-video/brand-world/`: ask its questions once, in one message, with your guesses from step 1 filled in. With "no stops", use the guesses. Deal three, pick the best yourself, fix it shot by shot and render.

Invented names, amounts and votes are listed in `REVIEW.md`. The 7-second films end on the name and the address, so their action goes in the content.

Reusing one: look at its last frame. If it promises something other than the first click, leave the video alone and put it in the report.

## 4. Short

- A finished vertical cut already exists: use it, renamed `<video>-Shorts.mp4`.
- Brand world: render it again with `--as tall`, after looking at its tall sheet and tall check.
- Otherwise use the `shorts-converter` skill. Its questions are already answered here: top is the project name and a one-line description, bottom is the site link, colours come from the project's brand. Set `out` to the kit folder. Open the check image.

## 5. Content

Write `content.md` in the kit folder with exactly these headings, one `#` block per video. Then run the `humanizer` skill on the text.

```markdown
# funbuilds launch
## X post
You post a tiny game you made for fun. By day 2 it's buried under everyone else's posts.

I built funbuilds, an arcade for the games and fun things people build and post on X.

What have you built?
## X first reply
Add a build: https://funbuilds.pages.dev
## YouTube Shorts title
I built an arcade for games people post on X 🕹️ #shorts
## YouTube Shorts description
funbuilds collects the games and fun projects people share on X. Play them, or add your own.
https://funbuilds.pages.dev

#indiegame #gamedev #buildinpublic
```

`## Instagram caption` and `## Message to people who comment` are optional; `feature-drop` adds them.

- X post: up to 280 characters, first person, starts with the reader's problem or the fun part, no link (it goes in the reply).
- X first reply: the action in the words of the first click, then the link to the page where it happens.
- Shorts title: under 100 characters, main words first, ends in `#shorts`.
- Description: what it does, the `https://` link, required music credit, at most 3 hashtags. If the video shows invented people, deals or votes, say so in one line.
- Every claim comes from step 1, and one dropped in the brief stays out. Leave out counts that change, or that differ between the video and the site.

## 6. Sync

`<Project>` is the repo name, and the script creates that folder in Drive when it is missing:

```bash
basename -s .git "$(git remote get-url origin)"   # no remote: the project's folder name
```

Kit folder: `~/Movies/launch-kits/<Project>/` with copies of the videos, the Shorts and `content.md`, nothing else.

```bash
node <this skill's folder>/scripts/sync.mjs ~/Movies/launch-kits/<Project>            # check only
node <this skill's folder>/scripts/sync.mjs ~/Movies/launch-kits/<Project> --upload
```

The script checks the content, makes the Google Doc, uploads what is missing and compares checksums.

- It stops if Drive has a folder with nearly the same name: rename the kit folder to match it, or pass `--new` if it really is a different project.
- It keeps any file already in Drive. When one differs, tell the user what would be replaced, and pass `--replace <file name>` only after they agree. They may have edited `content` by hand.
- Setup, once: `rclone config` with a Google Drive remote, and `~/.config/launch-kit.json` holding `{"remote":"gdrive:","folderId":"<id from the Drive folder link>"}`. No config: ask for the folder link.

## 7. Report

Give a table of projects with the folder and doc links the script prints. Then say:

- whether each video was reused or newly made, and that frames were checked but the sound was not heard
- anything in a video that no longer matches the live site, and a last frame that doesn't match the first click
- for a story film: where the hook came from (calls, public reactions or a guess) and which claims were dropped
- for a 7-second film: that it flashes between light and dark, which can harm people sensitive to flashing, and that a quick hook has no sound yet
- what the user still has to do before posting
