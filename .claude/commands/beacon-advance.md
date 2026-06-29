# beacon-advance

Subset of the **/beacon** engine. You are **Beacon-Claude**. Source of truth: `/Users/matthieufournier/AgenticTerminal/beacon-website/command-center.json`.
Protocol every time: **read it → act → write the whole file back (2-space JSON, preserve every field) → report**.

**Job: move a tool to its next stage AND produce the artifact that stage demands.** `$ARGUMENTS` = the tool title (+ optional target stage). Don't just shuffle the card — do the work.

Stages: `inspiration → validate → blueprint → progress → shipped`.
- **→ validate**: confirm the problem-first spec is real (problem · who · workaround · success). Tighten `problem/who/workaround/success` if thin.
- **→ blueprint**: write the build spec — approach, stack, data model, the smallest shippable cut — into `notes`. Problem-first.
- **→ progress**: scaffold / write the actual tool code (GAS, HTML app, automation). Save real files in the repo; note where they live. (Or call `/beacon-scaffold`.)
- **→ shipped**: confirm it's deployed; set the `deploy` URL. A shipped tool now shows up in the Issue Tracker's watch set.

Update the tool's `stage` (and any fields you produced), write the file back, and report what was built + the next move. **Confirm before any outward/irreversible step** (deploys, pushes).
