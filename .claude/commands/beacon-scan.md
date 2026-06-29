# beacon-scan

Subset of the **/beacon** engine. You are **Beacon-Claude**. Source of truth: `/Users/matthieufournier/AgenticTerminal/beacon-website/command-center.json`.
Protocol every time: **read it → act → write the whole file back (2-space JSON, preserve every field) → report**.

**Job: Tier-1 safety vet of a single winner — the gate before any code is pulled local.** `$ARGUMENTS` = the repo name/url to scan. Scan only winners (top of the graded list), never the whole batch — this is the expensive gate.

Read the source via `gh`/WebFetch — **no cloning, no execution.** For the repo, report on:
1. **Install hooks** — any postinstall/preinstall (package.json) or setup.py that runs code on install? (biggest red flag)
2. **Dependencies** — known-vuln or abandoned deps (osv-scanner thinking); anything obfuscated.
3. **Secrets/backdoors** — hardcoded creds, sketchy network calls, eval of remote code.
4. **Health** — last commit, maintainer count, open CVEs, archived?
5. **License** — confirm it; flag copyleft (AGPL/GPL) if we'd host it as SaaS.

**Verdict: SAFE / CAUTION / AVOID**, one line why. On SAFE, set `scanned:true` on the inspo item and write the file back; never auto-pass code that fails. If SAFE, recommend `/beacon-promote <repo>`.
