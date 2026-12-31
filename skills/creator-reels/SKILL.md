---
name: creator-reels
description: >-
  Makes a vertical 9:16 Instagram Reel or YouTube Short from scratch for the user's own products and, later, personal or
  vlog reels: fast cuts on the beat, big type, the real product on screen, background music, plus the Instagram caption
  and the Shorts title and description. Use for "make a reel for my product", "insta reel", "YouTube short for my launch",
  "flashy / high energy reel", "reel like this one", "write the caption and Shorts title for this reel". Not for resizing
  a finished video (shorts-converter), a launch video together with its reel (feature-drop), or the Hinglish psychology channel (reel-*).
---

# Creator Reels

One reel, one message, one action. Output: a finished 1080x1920 MP4 and `post.md` with the posting text.

| Kind | Status | Read |
|---|---|---|
| Product launch or feature | proven | this file |
| Personal or vlog | not made yet | "Personal and vlog reels" below |

## 1. Look first

- **The user's earlier videos.** Find their recent MP4s, make a contact sheet of the two closest ones, and match that energy. "Same way as before" means these.
- **A reference reel**, if given: open it, seek through it and draw 24 to 30 frames on one sheet. Name what makes it work (story, joke, camera move, pace), not only its look.
- **The live product** at phone width, signed out. Recheck every number against today's data, because old briefs go stale.

## 2. Settle the message

- Keep one subject. If the user names five features, lead with the one they stress and drop the rest. When they narrow it ("just focus on X"), cut everything else.
- The user's own story is the script. Use their words for the pain.
- Defaults unless they say otherwise: **music, no voiceover**, high energy, 15 to 20 seconds.
- Write a claims list: each line on screen, and where it comes from. Watch these:
  - "$" is not always USD: Canada, Singapore and Australia write it too.
  - "All" is rarely true. Count, then say "166 show the pay".
  - A top figure needs "up to", with the full range beside it.
  - Remote does not mean open to every country. Put limits like that in the caption.
- State the plan in a few lines and build. Stop to ask only about spending, or a fact only the user has.

## 3. Shape

Pick the music first; it decides the length and the cuts. For a 140 BPM track, one beat is 0.43 s:

| Beats | Job |
|---|---|
| 0-4 | The pain, readable on frame 0. One realistic shot, then push into it |
| 4-8 | The pain gets worse: a wall of one phrase, a second dead end, one word ("Enough.") |
| 8-12 | **The drop.** The promise in giant type, one line per beat |
| 12-16 | The real product: one tap, one result, one number |
| 16-23 | Proof: real items, one per beat, the biggest last and held for two |
| 23-30 | How it works, then "Free.", "No login." if true |
| 30-32 | Build: one shape grows until it fills the frame |
| 32-end | Name, promise and address on the last hit, held 2 s or more |

- Frame 0 is the thumbnail: the full hook is already there. Never black, never only a logo.
- A new solid brand-colour field on each cut. Type slams in within 0.2 s, then stays still.
- Fill the lower third with moving texture (a repeated symbol in a slightly darker tint). Large flat gaps look unfinished.
- Put a dark gradient behind white text on a photo.

## 4. Build

```bash
cp -R <this skill>/starter <project>/launch-video/<name>-reel && cd <project>/launch-video/<name>-reel && npm install
```

- `src/kit.tsx`: `beats(bpm)`, `Slam`, `Knock`, `Wall`, `Fill`, `Reel`. `src/Reel.tsx`: an example cut list to rewrite.
- Put the brand's bold font at `public/font.ttf`, the logo in `public/`, music at `public/music.wav`.
- **Music:** `media-use` skill, `--type bgm`, asking for feel, tempo and "instrumental". Take one with a clear final hit. Get its tempo and beat times with `hyperframes beats <file> --json`, and set `BPM` in `src/Reel.tsx`.
- **Effects:** the `media-use` skill has bundled hits, whooshes, clicks and pops in `audio/assets/sfx/`. One per visible action.
- **Product screens:** `node scripts/capture.mjs <url> public/<name>.png [--full] [--select "css=value"] [--until "text"]`. It opens the page as a phone at 3x. Capture before and after states, then draw the finger yourself.
  - Read the site's own analytics code first. Use its opt-out if it has one, so recording does not add to the user's numbers.
  - Pass `--until` with text that appears only when the results are in, then look at the picture: without it a filtered list can be caught still loading.
  - Wait for `load`, not `networkidle`: a page with a live connection never goes idle.
  - The script hides floating badges and bot-check boxes in the picture only. Never click a bot check.
- **A realistic shot:** one generated still, pushed into with code, is enough and costs little. Ask for the phone or screen "plain solid black", then draw on it. Check the account's plan and balance first. Price video clips before making any, and ask.

Text stays inside x 80 to 1000 and y 250 to 1250; below y 1100 stay left of x 880. The apps cover the rest.

## 5. Render and check

```bash
npx tsc --noEmit
npx remotion render src/index.tsx Reel out/draft.mp4 --scale=0.5 --crf=24   # look at this one first
npx remotion render src/index.tsx Reel out/raw.mp4 --crf=16
node scripts/finish.mjs out/raw.mp4 out/<name>-reel.mp4
```

`finish.mjs` sets the sound to about -14 LUFS with safe peaks, counts full-screen flashes and writes `sheet.png`. Open the sheet and fix until:

- every word reads at thumbnail size, and nothing is cut off or under the apps' buttons
- no frame looks empty
- flashes stay at 3 per second or fewer, which matters for people with photosensitive epilepsy
- every number matches the claims list

You cannot hear the music. Say so, and ask the user to play it once.

## 6. Posting text

Always make this with the reel, or alone when the user has a finished one. Write `post.md` beside the video in the shape in [references/post-text.md](references/post-text.md), run the `humanizer` skill on it, and print it in the reply in separate code blocks.

## 7. Hand over

Give the full path and open the folder. Then list what to know before posting: limits the reel leaves out, the date the numbers were read, licences to check (free plans of image, voice and music tools often forbid promotional use), and credits spent. Do not post it unless asked.

Add the upload steps for Instagram: post it as a Reel, keep its own sound on, and pick the cover at a named second. Choose the frame with the promise in the middle, because the profile grid trims the top and bottom. Say where the link goes (see post-text.md).

## Personal and vlog reels

No recipe yet. Steps 1, 5, 6 and 7 apply. Use the user's real footage and voice, never a generated version of them. After the first one they approve, write down here what worked.
