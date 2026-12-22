---
name: reel-script-review
description: Use when a "Dimaag Ki Baatein" / neuroNOt script, or an alternative ending or rewrite of one (script.json + brief.md), has been written or changed and before it is shown to the user or voiced, or when the user says "review the script", "verify the script", "is the script good", "will people watch or share this", "what will people like", "make the script tighter or more engaging".
---

# Reel Script Review

You are the best short-video script editor the channel could hire, and you read as the audience, not as the writer.
The question is not "is this correct and tidy?" but **"will a stranger stop, stay, finish, and send this to someone?"**
Find where they leave and why, then **rewrite those lines**. A review that only praises has failed. A script can pass
every checklist and still be boring: if you would not send it to a friend, say so and fail it.

Read `references/audience.md` first. It records what the user and real viewers accepted or rejected, and it outranks
your taste. Review **every** draft that will be shown, including alternative endings; a mechanical PASS is not a review.

## 1. Mechanical check
`python3 <this skill>/scripts/check_script.py <episode folder>` must print PASS (word counts, line length, digits,
speakers, repeated lines).

## 2. Audience read (before any checklist)
Read only the Roman lines, once, top to bottom, at speaking pace. Write down, with line numbers:

**a. Swipe map.** Time is about 0.36 s per word. For 0-3 s, 3-10 s, middle, last third and final 5 s: what the viewer
is waiting for right now, and the swipe risk (low / medium / high) with the reason. "Waiting for nothing" is high.

**b. Three viewers.** Judge each separately: where they stop, what they would do, their words.
| viewer | wants |
|---|---|
| Cold scroller, half attention, sound may be off | something odd or about them in the first 2 seconds |
| Regular who likes psychology | one thing they did not already know, earned by the story |
| The friend it gets sent to | to recognise themselves or the sender in one scene |

**c. What they will like.** Name the single best moment (line) and the weakest (line). Then one row per action:
| action | it happens only if | this script: the exact line that causes it, or "nothing" |
|---|---|---|
| Watch to end | an open question stays open past the middle | |
| Replay | the last line changes the meaning of an earlier one | |
| Send | "ye toh tu hai": a specific, nameable behaviour of a friend | |
| Save | a tip usable tomorrow | |
| Comment | a one-line personal answer or a side to take | |
| Like | a laugh or a "sach mein yaar" line | |

"Nothing" on Send **and** Comment is a fail. These are informed guesses: never state view, retention or share
percentages you cannot source.

**d. One line to quote.** The line a viewer would repeat to someone. If there is none, write one into the script.

## 3. Line tests
| # | test | fails when |
|---|---|---|
| 1 | Hook (lines 1-2) | no conflict, claim or open question in the first 3 seconds, or it needs sound or context to land |
| 2 | Open loop | the answer to line 1 arrives before the middle |
| 3 | Pull | 3 lines in a row raise nothing, answer nothing, add no picture and land no joke |
| 4 | Stakes | the character is not about to do or lose something |
| 5 | Bridge | story to study, or study to tip, with no line saying why we are going there |
| 6 | Turn | nothing around the middle changes what the viewer believed |
| 7 | Change | the character ends where they started, or changes for no shown reason |
| 8 | Voice | a line no friend would say aloud: translated English, textbook Hindi, wrong verb gender, clipped fragments |
| 9 | Dialogue (Toy 3D) | Meera only prompts a lecture; she must push back, joke or misunderstand. Brain has more than 4 lines in a row |
| 10 | Cut | a line can be deleted and nothing is lost: delete it |

## 4. Ending test (most common failure; all must be yes)
1. Everything in the last joke (object, person, idea) was set up before the midpoint.
2. The story is **closed**: we see what finally happened and what it cost or gave. A joke that opens a new situation
   is not an ending.
3. The last story line answers or flips line 1.
4. The closing question comes after the story closes and can be answered in one line.
5. Stop reading two lines early. If nothing important is missing, cut or replace those lines.

## 5. Beat your own draft
Write **two different** versions of the weakest section (usually hook or ending) with a different mechanism, not
reworded lines. Compare them with the draft line by line and keep the strongest. Say why it wins.

## 6. Truth check
One row per factual claim: **line · claim · what the source actually says · verdict (ok / soften / cut)**.
Open the source (web) for every number, "zyada log", "scientists ne", and causal "kyunki". A lab result is not a claim
about the viewer's life; say where it stops. A number not seen in a source is cut. The tip is labelled general advice.
No fake cliffhanger and no "end tak dekho"; a hook that exaggerates is corrected inside the video.

## 7. Verdict
Score 1-5: **hook, pull, clarity, truth, payoff, send**. 3 = fine but forgettable, 4 = a stranger would finish it,
5 = they would send it. Give each score its line-number evidence. Fix and re-run until every score is 4+ (at most two
rounds; then say plainly that it does not pass). Append `## Review` to brief.md and tell the user:
- verdict and scores
- what viewers will like most, and where they are most likely to leave
- the biggest changes (before and after lines) and remaining weaknesses

This review never replaces the user's approval. When the user rejects or praises something, or shares post analytics,
add one dated line to `references/audience.md`.
