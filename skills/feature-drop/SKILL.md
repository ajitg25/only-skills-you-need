---
name: feature-drop
description: >-
  One short command for a full launch: from a one-line script or a feature, makes (1) a high-energy widescreen launch video,
  (2) a separate full-screen 9:16 reel with an English voiceover from a free local engine and a "Comment WORD to get the link"
  ending, and (3) the X, Instagram and YouTube Shorts posting text. Use for "/feature-drop", "/feature-drop <script>",
  "launch this feature", "make a launch video", "feature video for this project", "make the video, the reel and the content", "do all three". When a finished launch video is given,
  makes only the reel and the text. Not for one plain reel (creator-reels), resizing a video (shorts-converter), syncing an
  existing kit to Drive (launch-kit), or a 7-second logo film (viral-hook-launch, launch-video).
---

# Feature Drop

One command, three things, two questions: the script before anything is made, and Google Drive at the end.

| | Made | Ends on |
|---|---|---|
| 1 | Launch video, 1920x1080, 25 to 30 s, music only | web address and the site's own first button |
| 2 | Reel, 1080x1920, 20 to 25 s, music and voice | "Comment WORD to get the link", **no address in any frame** |
| 3 | `post.md`: X, Instagram and Shorts text | X: link in the first reply. Reel: "Comment WORD" |

The launch video goes to X. The reel goes to both Instagram and YouTube Shorts, one file for both. Voice is fixed: always in the reel, never in the landscape video, unless the user says otherwise for that video.

Input is the user's script, in any spelling, or only a feature name. No script: write one from the live product, in the shape below, and say so. Apart from the two questions, stop only about spending, a download, or a fact only the user has.

Folders, so the user only ever opens one:

```
<project>/launch-video/
  FINAL/    <name>-launch.mp4, <name>-reel.mp4, <name>-post.md   nothing else
  source/   <name>-film/, <name>-reel/                           code, music, screens
```

Never replace an older video in `FINAL`: a new version gets a new name, unless the user asks to replace it.

## 1. Facts first

- Look at the live site and the user's last videos. Match their energy.
- Fix the script's grammar and keep its words and order. List each claim with its source in `BRIEF.md`; drop or soften what cannot be shown.
- Find one real number that proves the main line ("411 new jobs found in one day") and put its date on screen.
- Check who can see what: crop out photos, unread counts, browser bars, email addresses and other people's names. Ask for or use the user's own screenshot when the result shows up in a private account, such as an inbox. Do not draw a fake one.

## 2. Script, and wait for a yes

Before any music, voice, screens or code, show the user in one message:

- **Landscape video:** the words on screen, scene by scene, with rough seconds
- **Reel:** every spoken line, and the comment word
- the claims with their numbers and dates, and anything invented

Then ask one question: make it, or change something? Change it and show it again until they say yes. A script the user wrote still gets shown, because grammar, claims and the reel's lines change. Skip this only if the user says "no stops" for that video.

## 3. Launch video

```bash
mkdir -p <project>/launch-video/{FINAL,source}
cp -R <this skill>/starter/film <project>/launch-video/source/<name>-film && cd "$_" && npm install && mkdir -p public/ui out
```

`src/Film.tsx` is a full example to rewrite scene by scene; its text belongs to another product. Needs in `public/`: `music.wav`, `logo.svg`, the brand font (named in `Film`), the sounds listed in `sfx`, and screens in `ui/`.

- **Music first.** `media-use` skill, type `bgm`, three searches, pick the one with a short build, a hard drop and a clear last hit. Measure the drop and last hit from the sound itself; the beat list alone misses them. Write both in the comment on top.
- **Shape:** hook with everything on frame 0, a 3-2-1 countdown into the drop, the promise, the number, the old way (2 scenes), the turn, the real product (click, choose, type, confirm), the result, the action, "Free." and "No login." if true, name and button on the last hit.
- **Screens:** adapt `scripts/shots.mjs`. It opens the live page, blocks its sign-up and visit counting, types `you@example.com` and saves one picture per letter. Nothing is saved or sent.

## 4. Reel

Its own layout, never the film cropped. `starter/reel`, same steps, screens taken at 390 x 844. Main words between y 250 and 1250.

- **No link anywhere**, also not inside a screenshot. End: "COMMENT", the word at the largest size, a comment box typing it, "TO GET THE LINK", an arrow down. One short word that fits the product (JOB, SHIP, PLAY).
- **Voice:** see [references/voice.md](references/voice.md). Free, local, no cloning.
- Put the start beat of each line in `lineAt`, then move the scene cuts to the spoken words. The music steps back by itself while the voice speaks.
- Too long: take whole bars out of the middle of the music so its last hit lands on "send you the link".

## 5. Render and check, both videos

```bash
npx tsc --noEmit && npx remotion render src/index.tsx <Film|Reel> out/draft.mp4 --scale=0.4 --crf=26   # look at this one first
npx remotion render src/index.tsx <Film|Reel> out/raw.mp4 --crf=16 && node scripts/finish.mjs out/raw.mp4 out/<name>-<launch|reel>.mp4
mv -n out/<name>-<launch|reel>.mp4 ../../FINAL/   # after the checks below
```

Open `out/sheet.png`, and the last frame at full size: a web address wider than its box gets cut off there. Text inside a coloured box goes through `fit()`. Flashes stay at 3 a second or fewer. Transcribe the finished reel and compare it with the script, which shows if the music hides the voice. You cannot hear it: say so.

## 6. Posting text

Write `FINAL/<name>-post.md`, following `creator-reels/references/post-text.md`, with these changes:

- Instagram action is "Comment WORD and I'll send you the link". No "link in bio", no address in the caption.
- Add the message to send people who comment (link, the first two steps, one question), and a short public reply.
- YouTube has no private messages: its description carries the link, and its first comment points to the channel page.
- X post, for the launch video: up to 280 characters, first person, starts with the reader's problem, ends with one question, no link and no hashtags. X first reply: the site's first button in its own words, then the link.
- Three Shorts titles, the first up to 60 characters.

Run `humanizer` on it and print each block in the reply, ready to copy.

## 7. Hand over

The `FINAL` folder and its three files, what is invented, the date of the numbers, licences (music, voice), and that the user has to answer every "WORD" comment by hand unless they set up an automatic reply. Do not post, commit or upload unless asked.

## 8. Google Drive, optional

After every hand over, end with one question: upload these to Google Drive? Upload only after a yes to that question. No answer or a no means nothing is uploaded, and it is not asked again for that video.

Copy, never move, into `~/Movies/launch-kits/<Project>/` and use `launch-kit` step 6 (check first, then `--upload`):

- `<name>-launch.mp4` keeps its name; the reel becomes `<name>-launch-Shorts.mp4`
- `content.md` gets one `# <name>` block per landscape video in that folder, with the headings `X post`, `X first reply`, `Instagram caption`, `Message to people who comment`, `YouTube Shorts title` and `YouTube Shorts description`. Keep the blocks already there.
