---
name: reel-script-review
description: Use when a "Dimaag Ki Baatein" / neuroNOt script (script.json + brief.md) has been written or changed and before it is shown to the user or voiced, or when the user says "review the script", "verify the script", "is the script good", "make the script tighter or more engaging".
---

# Reel Script Review

Act as the channel's toughest script editor. The writer is attached to the draft; you are not. Your job is to find what
makes a viewer swipe away and what is not true, then **rewrite those lines**. A review that only praises has failed.

## 1. Mechanical check
`python3 <this skill>/scripts/check_script.py <episode folder>` must print PASS (word counts, line length, digits,
speakers, repeated lines).

## 2. Cold read
Read only the Roman lines, top to bottom, as a viewer who has never seen the channel. Then answer, quoting line numbers:

| # | test | fails when |
|---|---|---|
| 1 | Hook (lines 1–2) | no conflict, claim or open question in the first 3 seconds |
| 2 | Pull | a stretch of 3 lines neither raises a question, answers one, adds a picture nor lands a joke |
| 3 | Bridge | the move from story to study (or study to tip) happens with no line saying why we are going there |
| 4 | Turn | nothing around the middle changes what the viewer believed |
| 5 | Meaning | the viewer cannot say in one sentence what this changes for them |
| 6 | Payoff | the ending does not answer or flip the opening |
| 7 | Voice | a line no friend would say aloud: translated English, textbook Hindi, broken grammar, wrong verb gender |
| 8 | Dialogue (Toy 3D) | Meera only asks "kyun?/matlab?" as a prompt for a lecture; she should push back, joke or misunderstand. Brain has more than 4 lines in a row |
| 9 | Cut test | a line can be deleted and nothing is lost: delete it |

**Story tests (retention on Reels and Shorts).** All must pass:
- **Open loop:** line 1 is something the viewer must see explained ("Maine tumhari Goa trip delete kar di"), and the answer is not given until past the middle.
- **Stakes:** the character is about to do or lose something because of this (say no to friends, throw something away). No decision at risk = no story.
- **Change:** the character ends somewhere different from where they started, and the change comes from what they learnt.
- **Callback:** a detail from the start returns in the last lines.
- **Comment pull:** the closing question asks for a memory or choice the viewer can type in one line.
Aim for retention honestly: no fake cliffhanger, no "end tak dekho", and a hook that exaggerates must be corrected inside the video.

## 3. Truth check
Make a row per factual claim: **line · claim · what the source actually says · verdict (ok / soften / cut)**.
Open the source (web) for every number, "zyada log", "scientists ne", and causal "kyunki". A lab result is not a claim
about the viewer's life; say where it stops. A number not seen in a source is cut. The tip is labelled as general advice.

## 4. Verdict
Score 1–5: hook, pull, clarity, truth, payoff. Fix and re-run steps 1–3 until every score is 4+ (at most two rounds; then
show what is still weak). Append `## Review` to brief.md: scores, claim table, what changed and why. Tell the user the
scores, the two or three biggest changes and any remaining weakness. This review never replaces the user's approval.

## Lines the user has rewritten
Clipped, clever fragments get rewritten. Each line should be a whole sentence a person would really say aloud:
"Maine! Kal se nayi main. Gym pakka." became "Maine lagaya! Kal se main Gym jaungi."

