# Changelog

Release checklist: version in `plugin.json` == the dropoff entry (version and description) in the root `.claude-plugin/marketplace.json` == the row in the root README == the README badge == the head of this file. `node --test scripts/check.test.mjs` passes. Every rule in `skills/dropoff/references/rules.md` has an entry with a URL, a short quote and a fetch date in `sources.md`. Nothing here runs at install.

## 0.1.0 - 2026-12-05
- First version. One skill, `dropoff`: a read-only trace of a web or mobile app's first-run path to the first value the owner names.
- Output: a numbered path map with file:line, counts of steps, required fields and gates, findings with stable ids (DRP-001 to DRP-019), and a list of questions for the owner.
- Nineteen rules: account wall, email confirmation block, unnecessary required fields, repeated inputs, autocomplete and input types, paste blocking, password composition rules, hidden password rules, show password, sign-in options, permission timing, tours, nonessential setup, empty first screen, lost progress, redirect loops, rating or purchase prompts, password recovery.
- Every rule cites a page in `references/sources.md` with a short quote and the date it was fetched (2026-12-05). Ideas with no page that could be fetched were left out and are listed there.
- Worked example under `examples/`: a planted React task board with nineteen findings, and the expected report written by hand.
