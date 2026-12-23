---
name: shorts-converted
description: Use when a finished landscape or square video must become a vertical 9:16 YouTube Short, Instagram Reel or TikTok without re-editing it, with a title above and a link or call to action below. Triggers include "/shorts-converted <video link>", "convert this video to shorts", "make a shorts version", "same video in vertical".
argument-hint: <video link or file path>
---

# Shorts Converted

The video itself stays as it is: same cuts, speed, captions and sound, scaled to fit the frame. Only the space above and below is designed, and **the user chooses what goes there**.

## 1. Get the video

| Input | Do |
|---|---|
| File path | Use it. If several files match, take the finished export, not a raw clip. |
| Direct link to a video file | Download it with `curl -L` into a new empty folder. |
| YouTube, X or other page link | Needs `yt-dlp`. If it is missing, ask before `brew install yt-dlp`, or ask for the original file, which has better quality. Convert only videos the user made or may reuse. |
| Nothing | Ask for the link or path. |

Then look before asking: probe it, view 4 to 6 frames, and read any `caption.txt`, `script.txt` or README beside it. Take names, links and claims from there. Never invent a link or a claim.

## 2. Ask once

Skip any question the user's message already answers. If they said "you choose" or "same as last time", choose and say what you chose. Otherwise ask everything in **one** AskUserQuestion call, with real drafts written for this video and your pick first, marked "(Recommended)". The user can type their own text under "Other".

1. **Top:** 3 options, each a name plus a one-liner, e.g. `Gitropolis / Your GitHub year as a tower in the snow`. Vary the angle: what it is, a hook or question, the result.
2. **Bottom:** the website, the @handle, a call to action such as "Follow for part 2", or nothing.
3. **Look:** 2 or 3 themes that suit the frames.
4. **YouTube text:** "Do you need a title and description to post this on YouTube?" Yes (Recommended) or No. If the user said "you choose", treat it as yes.

Keep the name under about 14 characters and the one-liner under about 42. The script shrinks longer text to fit, so it gets harder to read on a phone.

## 3. Convert

Write `config.json` in the scratchpad, then run `node <this skill's folder>/scripts/convert.mjs config.json`.

```json
{
  "video": "/abs/path/Launch.mp4",
  "title": "Gitropolis",
  "tagline": "Your GitHub year as a tower in the snow",
  "link": "gitropolis.space",
  "theme": "christmas"
}
```

- `theme`: `midnight`, `light`, `christmas` (light string, snow) or `party` (confetti).
- `colors`: override `bg`, `bg2`, `title`, `tagline`, `pill`, `pillText` to match the video's brand.
- `decor`: `none`, `christmas` or `confetti`, to mix with any theme.
- `extraHtml`: absolutely positioned HTML or SVG for a one-off touch such as a logo, on a 1080x1920 page.
- `out`: default is `<name>-Shorts.mp4` beside the source. Set it when the source is a download. Existing files are kept unless `overwrite` is true.

The script keeps text inside the margins and leaves the bottom 400 px clear, because Shorts puts its own title and buttons there.

## 4. Check and hand over

- Open the `sheet` image it prints. Text must be readable and clear of the edges, and the colours must suit the video.
- `audio` should be `identical`, or `re-encoded to AAC` when the source was not AAC.
- Over 3 minutes, YouTube does not treat it as a Short. Tell the user and ask before trimming.
- "Already vertical" means there is nothing to convert. Say so.

Give the full path and open its folder. Say that you checked frames but cannot hear the sound. Do not upload or post it.

## 5. YouTube text, if the user said yes

Print it in the reply itself, in the terminal, not only in a file. Use one code block each so it can be copied as it is:

- **Title:** under 100 characters, the main words first, ending in `#shorts`.
- **Description:** one or two plain lines on what the video shows, then the link with `https://`, any music or asset credit, and 3 hashtags at most.
- **Tags:** 8 to 12, separated by commas.

Use only facts, links and credits found in step 1 or given by the user. After the blocks, add one line: links in Shorts descriptions usually are not clickable, so the link should also be on the channel profile.

If the user said no, leave this out and do not offer it again.
