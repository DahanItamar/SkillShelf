# Changelog

Release checklist: version in `plugin.json` == the storepass entry (version and description) in the root `.claude-plugin/marketplace.json` == the row in the root README == the README badge == the head of this file. `node --test scripts/check.test.mjs` passes. Every rule in `skills/storepass/references/rules.md` has an entry with a URL, a short quote and a fetch date in `sources.md`. Nothing here runs at install.

## 0.1.0 - 2026-12-05
- First version. One skill, `storepass`: a read-only pre-submission check of a mobile project against App Store and Google Play review.
- Nineteen checks (STP-001 to STP-019): purpose strings, required reason APIs and the privacy manifest, tracking and the ATT prompt, SDKs that need a manifest, privacy label and Data safety cross-check, payments outside store billing, subscription disclosure and restore, equivalent login, account deletion, placeholder content, reviewer access, minimum functionality, target API level, restricted and background-location permissions, exported components, version and build numbers, privacy policy link.
- Each finding has the id, severity (blocker, likely, advice), the official guideline or policy name and file:line evidence.
- Drafts: reviewer notes with placeholder credentials, and a privacy-answers table built only from project evidence.
- After a rejection: `references/rejections.md` maps a guideline number or message text to a rule and a fix.
- Every rule cites an official page in `references/sources.md` with a short quote and the date it was fetched (2026-12-05). Rules without a page we could fetch were left out.
- Worked example under `examples/`: a planted Expo project with native iOS and Android files, fifteen planted findings, and the expected report written by hand.
