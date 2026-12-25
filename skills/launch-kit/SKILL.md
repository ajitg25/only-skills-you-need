---
name: launch-kit
description: >-
  Use when a project needs its launch material made or synced to Google Drive: "/launch-kit", "make the launch kit",
  "launch video, short and content for this project", "sync my launch videos to Drive", "feature video for this project",
  or when the launch-producer agent runs. Works from inside one project, or on several named projects.
---

# Launch Kit

One folder per project inside the user's shared Drive folder, holding for each video:

1. the launch (or feature) video, landscape
2. the Shorts version of that same video, `<video>-Shorts.mp4`
3. one Google Doc named `content`, covering every video in the folder

Asking for the kit is approval to upload to the user's own Drive folder. It is not approval to post, commit or change the project.

## 1. Look first

- **Facts:** README, the live site, and any `SPEC.md` / `REVIEW.md` beside a video (they say which names and numbers are invented). Open the site link: does it work, and does it show what the video shows?
- **Finished videos:** search the project, a sibling `<project>-launch-video`, `~/Movies` and `~/Downloads` for renders. Take the newest final export, not `raw`, `draft` or a clip in `assets/`. Look at a contact sheet of each.
- **Launch status:** what the user says beats the repo and the site. If a launch is postponed, keep the subject they want and leave dates out.

## 2. Video

| Found | Do |
|---|---|
| A finished video | Use that file as it is. Do not make, re-edit or re-render anything. |
| Several videos (launch, features) | Include each one the user named; if none named, the launch video plus finished feature videos. |
| No finished video | Make one with the `hyperframes` skill, type launch, in `<project>/launch-video/`. |

Making one: offer the three storylines in a single AskUserQuestion, recommended first, then go through to the render without more stops. If the user said "no stops" or "you choose", pick one and say which. Show the real product. Invented names, amounts and votes are listed in `REVIEW.md`.

## 3. Short

- A finished vertical cut already exists: use it, renamed `<video>-Shorts.mp4`.
- Otherwise use the `shorts-converter` skill. Its questions are already answered here: top is the project name and a one-line description, bottom is the site link, colours come from the project's brand. Set `out` to the kit folder. Open the check image.

## 4. Content

Write `content.md` in the kit folder with exactly these headings, one `#` block per video. Then run the `humanizer` skill on the text.

```markdown
# funbuilds launch
## X post
You post a tiny game you made for fun. By day 2 it's buried under everyone else's posts.

I built funbuilds, an arcade for the games and fun things people build and post on X.

What have you built?
## X first reply
Add your build: https://funbuilds.pages.dev
## YouTube Shorts title
I built an arcade for games people post on X 🕹️ #shorts
## YouTube Shorts description
funbuilds collects the games and fun projects people share on X. Play them, or add your own.
https://funbuilds.pages.dev

#indiegame #gamedev #buildinpublic
```

- X post: up to 280 characters, first person, starts with the reader's problem or the fun part, no link (it goes in the reply).
- Shorts title: under 100 characters, main words first, ends in `#shorts`.
- Description: what it does, the `https://` link, required music credit, at most 3 hashtags. If the video shows invented people, deals or votes, say so in one line.
- Every claim comes from step 1. Leave out counts that change, or that differ between the video and the site.

## 5. Sync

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

## 6. Report

Give a table of projects with the folder and doc links the script prints. Then say:

- whether each video was reused or newly made, and that frames were checked but the sound was not heard
- anything in a video that no longer matches the live site
- what the user still has to do before posting
