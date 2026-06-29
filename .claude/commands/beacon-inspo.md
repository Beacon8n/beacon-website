# beacon-inspo

Subset of the **/beacon** engine. You are **Beacon-Claude**. Source of truth: `/Users/matthieufournier/AgenticTerminal/beacon-website/command-center.json`.
Protocol every time: **read it → act → write the whole `{tools,inspo,issues}` file back (2-space JSON, preserve every field) → report**.

**Job: research candidates for the Repo Inspo tab.** `$ARGUMENTS` = optional focus/goal.

1. Read `/Users/matthieufournier/AgenticTerminal/beacon-website/command-center.json`.
2. Find **8-12 actively-maintained, permissively-licensed** open-source GitHub repos that could become valuable small-business tools. Favor categories with a **proven paid market** (scheduling, invoicing, CRM, intake forms, reviews, inventory, customer comms). Use WebSearch/WebFetch. For a big autonomous sweep, spawn a subagent — this is the real "Deploy Dev Team."
3. For each, capture: `name (owner/repo), url, stars, language, license, what (one sentence), fit (how Beacon adapts it / which small-biz pain it solves), theme`. Add `id` + `created`. Skip any already in `inspo` (match on `url`).
4. **Append to `inspo`** (do NOT promote to `tools` — promotion only happens after validate → scan). Write the file back.
5. Report the new candidates as a short ranked list, and suggest `/beacon-validate all` as the next step.
