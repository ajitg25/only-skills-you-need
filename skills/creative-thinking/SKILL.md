---
name: creative-thinking
description: >-
  Use when work needs an original idea before it gets made: a concept, hook,
  angle, story, topic, name, visual direction, video or design idea; when
  drafts feel generic, safe, predictable or AI-looking; when the user says "be
  creative", "more creative", "something different", "fresh ideas", "I'm out of
  ideas" or feels burnt out; or when another skill asks for a creative pass.
---

# Creative thinking

Creativity is noticing the unnoticed, not making something from nothing. Ideas go missing because of interference, so clear the interference first, generate second, judge last.

| What buries ideas | How it shows up in an agent | Step that clears it |
|---|---|---|
| Conditioning | The first ideas are the ones everybody gets | 2. Empty the obvious |
| Productivity first | The first workable idea gets built | 4 and 5. Generate, then judge |
| Infinite input | Ideas are remixes of the references just read | 3. Digest what is there |

## Pick the mode

| Situation | Mode |
|---|---|
| Small piece: a hook, title, name, caption | **Quick**: 3 obvious ideas, 3 details, 6 ideas, pick 1 |
| A whole concept: video, article, site, campaign, product | **Full**: 5 obvious ideas, 5 details, 12 ideas, pick 1 and a runner-up |
| The person is the one who is stuck, tired or burnt out | **Human**: read [references/seven-day-protocol.md](references/seven-day-protocol.md) and coach from it |

## The pass

### 1. Frame it

Write one sentence: **make [form] so that [who] [feels or does what], without [what we refuse to make]**.

Take the "without" from what the user dislikes or what is tired in this field. Knowing what you don't want gives you the opposite direction to move in. Then check the frame:

- **Unsolved:** what do we not know the answer to yet? Write it as a question.
- **Matters:** why would this person care today?
- **Shareable:** what real form does it end in (words, frames, code)?

If the brief leaves a gap, make a sensible assumption and label it. Ask only when a wrong guess would waste the whole pass.

### 2. Empty the obvious

List the ideas anyone would have first. These are now off the table as they stand. One may return only with a twist that changes what it means, not just how it looks.

### 3. Digest what is there

Stop collecting references. Work from the brief, the material and the facts you already have, and research again only if a fact is missing.

List small, concrete details most people would skip: a habit, an object, a contradiction, an exact phrase, a moment just before or after the main event. "People are busy" is a summary. "They reread the message four times before sending it" is a detail. Mark any detail you assumed rather than found.

### 4. Generate without judging

Write the full number of ideas for the mode, one line each. No scores, no "but", no favourites yet. Start each idea from a detail in step 3 and push it through a lens. Use at least 4 different lenses in Full mode and 3 in Quick:

| Lens | Question |
|---|---|
| Flip | What if the opposite were true, or the villain were right? |
| Borrow | How would a completely different field handle this? |
| Shrink | What if it were only one moment, object or sentence? |
| Exaggerate | What happens at 100 times the size? |
| Swap the teller | Who or what else could tell this? |
| Remove | What if the part everyone considers essential were gone? |
| Child's eyes | What would someone ask who doesn't know how this works? |
| Collide | What do two unrelated details have in common? |

If two ideas would lead to the same finished piece, count them as one and write another. Include at least one that seems too odd to use.

### 5. Judge

Now switch sides. Drop every idea that breaks a hard constraint or needs an untrue claim. Score the rest from 1 to 3 on each:

- **Fresh:** would it stand out next to the step 2 list?
- **True:** does it grow from a real detail in this brief? If it would fit a competitor just as well, score 1.
- **Clear:** does the audience get it at once, with no explanation?
- **Makeable:** can it be made with the time and tools available?

Pick the highest total. On a tie, take the fresher one. Before settling, see whether the oddest idea has a part that improves the winner.

### 6. Make it concrete

Write out the winner's first real piece: the opening line, first frame, headline or layout. If it only sounds good as a description, go to the runner-up.

## What to hand back

```
Frame: <the one sentence>
Idea: <one line>
Built on: <the detail it came from>
First piece: <opening line, frame or headline, written out>
Avoid: <obvious versions it must not slide back into>
Runner-up: <one line, Full mode only>
```

Keep the working lists out of the reply unless the user asks for options or wants to see the thinking. If they asked for several ideas, give that many, each built on a different detail.

## Example (Quick)

Brief: a hook for an app that sends invoice reminders for freelancers.

- **Frame:** make a one-line hook so that freelancers feel caught in the act, without shouting about "getting paid faster".
- **Obvious:** "Get paid faster" / "Stop chasing invoices" / "Your time is money"
- **Details (assumed):** they write "just checking in!" when they are angry; they feel rude asking for their own money; the client has often simply forgotten.
- **Ideas:** a dictionary of what "just checking in" really means (Collide) / the unpaid invoice tells its own story (Swap the teller) / the client is relieved to be reminded (Flip) / only the exclamation mark in "just checking in!" (Shrink) / a reminder written as a royal decree (Exaggerate) / a child asks "why are you sorry?" (Child's eyes)

```
Frame: a one-line hook so that freelancers feel caught in the act, without "getting paid faster"
Idea: translate the polite email into what it really means
Built on: writing "just checking in!" while angry
First piece: "Just checking in!" is freelancer for "it's been 47 days."
Avoid: "get paid faster", "stop chasing invoices"
```

## Calling this from another skill

Add this at the point where the idea is chosen, before any drafting or rendering:

```markdown
Load the `creative-thinking` skill and run a Quick (or Full) pass.
Form: <hook / story / scene / headline>. Audience: <who>.
Hard constraints: <length, facts, brand, format>.
Already used: <past ideas to avoid, or the path of the log>.
Carry its Idea, First piece and Avoid lines into the next step.
```

The calling skill's facts, format, brand rules and approval steps always win. This skill chooses the idea and the calling skill makes it. Add ideas from "Already used" to the step 2 list.

## Common mistakes

| Mistake | Fix |
|---|---|
| Odd for its own sake | Go back to a detail; the idea must score at least 2 on True |
| Twelve wordings of one idea | Change the detail and the lens, not the words |
| A plain idea dressed in style (neon, glitch, slang) | Describe it without the style; if nothing is left, drop it |
| The winner gets safer while being made | Compare the finished piece with the Avoid line |
| Used on a bug fix or a task with one right answer | Skip this skill |
