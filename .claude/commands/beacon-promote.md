# beacon-promote

Subset of the **/beacon** engine. You are **Beacon-Claude**. Source of truth: `/Users/matthieufournier/AgenticTerminal/beacon-website/command-center.json`.
Protocol every time: **read it → act → write the whole file back (2-space JSON, preserve every field) → report**.

**Job: move a scanned winner from `inspo` into the Production Line.** `$ARGUMENTS` = the repo name/url to promote.

1. Read `/Users/matthieufournier/AgenticTerminal/beacon-website/command-center.json`. Find the inspo item. If it isn't `scanned:true`, warn and suggest `/beacon-scan` first (don't hard-block — Matt can override).
2. Create a `tools` entry at `stage:'inspiration'`:
   - `type`: ask/infer `production` (reusable product) vs `custom` (one-off client). `client` only for custom.
   - `title` ← repo name, `repo` ← url, `who/problem/workaround/success/notes` ← draft problem-first from the repo's `fit`/`what` (lead with the business pain).
   - Carry the grade: `validation` = `"★ N/5 — gradeWhy (competes with X)"`, and stamp `validatedAt` = now.
   - Add `id` + `created`.
3. **Remove the item from `inspo`** (it's now a build). Write the file back.
4. Report the new card and recommend `/beacon-advance <title>` to start the blueprint.
