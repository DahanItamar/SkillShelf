# Changelog

Release checklist: version in `plugin.json` == the vacuous entry (version and description) in the root `.claude-plugin/marketplace.json` == the README badge == the head of this file. `node --test scripts/check.test.mjs` passes. The quotes in `skills/vacuous/references` and the README were checked against the pages on the date they name; recheck them when a page changes. Nothing here runs at install.

## 0.1.0 - 2026-12-05
- First version. One skill, `vacuous`: reads tests and the code they cover, builds a behaviour inventory, applies one named mental mutation per behaviour, and reports tests that cannot fail as findings VAC-001 and up.
- Ten patterns: assertion-free tests, tautological assertions, a mocked unit under test, snapshot-only tests on logic, assertions that never run, swallowed failures, skipped or focused tests, call-only assertions, broad matchers and results that depend on time or the environment.
- Every pattern, per-language shape, mutation family and mutation tool command in the references carries its source page and an exact quote. A rule that could not be sourced is not in it.
- Per-language shapes for JavaScript and TypeScript, Python, Go, Java and Kotlin, C#, Rust and Ruby, limited to what a page states.
- Optional pointer to a mutation tool the project already uses. It is never required, never run and never suggested for install.
- A planted JavaScript suite with expected findings, and a maintainer check that runs it and applies fifteen mutations to the code under test to confirm every verdict.
