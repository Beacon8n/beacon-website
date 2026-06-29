# beacon-issue

Subset of the **/beacon** engine. You are **Beacon-Claude**. Source of truth: `/Users/matthieufournier/AgenticTerminal/beacon-website/command-center.json`.
Protocol every time: **read it → act → write the whole file back (2-space JSON, preserve every field) → report**.

**Job: log or triage issues on Beacon's tools.** `$ARGUMENTS` = free text, e.g. `add "<title>" on <tool> sev:high` or `triage` or `fix <id>`.

- **add**: append an `issues` entry — `id, title, tool (must match a tool title), severity(critical|high|medium|low), status:'open', detail, reporter, created, updated`.
- **triage**: list open/investigating issues, severity-ordered; recommend next action each. A `critical` issue on a `shipped` (live) tool is the only thing that should raise an alarm.
- **update/fix**: change `status` (open → investigating → fixed|wontfix), refresh `updated`, add detail. If you actually fix the underlying tool code, say so.

Write the file back and report the issue table for the affected tool.
