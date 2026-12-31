# English voice, free and on this Mac

| Engine | Sound | Licence | Use |
|---|---|---|---|
| Chatterbox (default) | neutral English, about 4 words a second, energy setting | MIT | launches for a global audience |
| Maya2, voice `Siddhant` | Indian English, about 3 words a second | Apache-2.0 | when the user asks for it |

Both are installed in the `insta-video` repo under `voice-clone/`. OmniVoice is there too, but its licence forbids commercial use. Never clone a voice for this; the engines' own voices are enough.

```bash
V=~/Documents/Github/insta-video/voice-clone
HF_HUB_OFFLINE=1 $V/.venv/bin/python scripts/voice.py lines.json public/voice                       # Chatterbox
HF_HUB_OFFLINE=1 $V/work/mlx_eval/.venv/bin/python scripts/voice.py lines.json public/voice --engine maya2
```

Two to five minutes, so run it in the background and lay out the reel meanwhile. `HF_HUB_OFFLINE=1` stops it from downloading gigabytes; if a model is missing, ask first.

- 8 to 10 short lines, 50 to 65 words. Lines are read in groups so they flow, then cut apart.
- The script reads a group again when any line is misheard, and cuts off words the model adds at the end.
- The comment word must survive alone: "Comment JOB" was heard as "Comment down", "Comment the word JOB" was not. "Pick" was heard as "Hick", "Choose" was fine. Reword before trying a third time.
- `--retake 2` reads group 2 again. `--energy` is 0.85; lower is calmer.
- Numbers and names it gets wrong: `--say "2027=twenty twenty-seven"`.
