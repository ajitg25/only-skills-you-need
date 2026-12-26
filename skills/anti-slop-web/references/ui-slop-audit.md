# UI slop audit for an existing app

Use this to clean up or redesign an app that already works. Keep its functionality, business logic, API contracts, database schema, auth, permissions and brand identity. The rules to judge against are in `../SKILL.md`; this file is the order of work.

## 1. Understand before judging

- Name the product's purpose, its audience and the main task of each screen.
- Read the source and look at the rendered pages. Source alone hides hierarchy, density and overflow problems.
- Inventory the shared components, tokens and page container before proposing new ones. Note duplicates that do the same job.
- Capture "before" screenshots at 1440, 1280, 1024, 768 and 390px. Record the data and state used so the "after" shots can match.

Measure the inconsistency so the priorities rest on counts (set the paths for the project):

```bash
SRC="app components src"
grep -rhoE 'text-\[[0-9.]+(px|rem)\]' $SRC 2>/dev/null | sort | uniq -c | sort -rn   # one-off and tiny type
grep -rhoE '#[0-9a-fA-F]{6}\b' $SRC 2>/dev/null | sort | uniq -c | sort -rn          # hardcoded colours
grep -rhoE 'rounded(-[a-z0-9]+|-\[[^]]+\])?' $SRC 2>/dev/null | sort | uniq -c | sort -rn
grep -rho '<button' $SRC 2>/dev/null | wc -l                                         # hand-styled buttons
grep -rnE 'uppercase|tracking-\[|animate-pulse|Sparkles|border-l-[24]' $SRC 2>/dev/null
grep -rnE 'outline: *none|outline-none' $SRC 2>/dev/null                             # missing focus styles
```

A match is a lead to check, not proof of a problem.

Also read the status text on each screen and trace it to its data. Strings such as "Synced", "All systems OK" or "18 queued" are often hardcoded. Connect them to real data or remove them.

## 2. Write the audit

Go page by page. For each issue record: what is wrong, why it affects the user, the proposed fix, and whether the fix belongs in a shared component. Order by user impact:

1. Blocks or misleads: broken controls, fake data, unreadable text, no keyboard access.
2. Hides the main task: weak hierarchy, competing primary actions, content pushed below the fold.
3. Noise: extra copy, cards, badges, icons, decoration.
4. Inconsistency between sibling pages.

## 3. Decide what needs approval

- **Go ahead** with small, clearly justified fixes.
- **Stop and ask** before a major redesign. Look at professional references for the same kind of product (Mobbin or similar, if available), then show three options that differ in structure, not just colour. Give the benefits and trade-offs of each, recommend one and wait for the choice.
- Critique your own design before showing it, then do a second pass and remove whatever still has no clear purpose.

## 4. Implement

- Fix shared components first, then apply them to every sibling page.
- Work in small steps that can each be reviewed.
- Delete the styles, imports, state and logic the removed elements leave behind. Check that nothing else uses them first.
- Do not add a new design system, a dependency, mock data or decoration to make the app look premium.
- Do not remove useful functionality for the sake of a simpler look, touch unrelated features, change infrastructure or deploy.

## 5. Verify

- Test the affected buttons, menus, forms, filters and keyboard paths.
- Check the loading, empty, populated, error and disabled states.
- Take "after" screenshots at the same widths with the same data. Check for overflow, clipping, misalignment and layout shift.
- Run the project's type check, lint, build and relevant tests.
- Never claim visual verification without having looked at the rendered screens. Say which screens or states you could not check.

Then ask of every screen:

1. Can the user understand it within five seconds?
2. Can they see their next action immediately?
3. Can anything else go without making it less useful? If so, simplify again.

## 6. Report

Scale this to the size of the work. For a full audit, cover:

- page-by-page findings and the prioritised issue list
- elements removed, with before and after copy
- components simplified, merged or reused, and obsolete code deleted
- before and after screenshots, and the widths checked
- test, lint, type check and build results
- open issues that need the user's design decision

For each significant change, say what was wrong, why it mattered, what changed and how it was verified.
