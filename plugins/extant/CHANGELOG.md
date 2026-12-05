# Changelog

Release checklist: version in `plugin.json` == the extant entry (version and description) in the root `.claude-plugin/marketplace.json` == the README badge == the head of this file. `node --test scripts/check.test.mjs` passes. The quotes in `skills/extant/references` and the README were checked against the pages on the date they name; recheck them when a page changes. Nothing here runs at install.

## 0.1.0 - 2026-12-05
- First version. One skill, `extant`: reads a change and lists every package, import, CLI flag, config key, environment variable and API symbol it adds, checks each against local evidence, and reports findings EXT-001 and up.
- Three classes: verified (with the evidence cited), unverified-local, and suspicious (unverified-local with a signal).
- For anything unverified it prints the exact read-only registry command and what to look for. It never installs and never runs a network command without your OK to that exact command.
- Ecosystems: npm, Python, Go, Rust, Ruby, Java and Kotlin, C#. Every rule and command in the references carries its source page and an exact quote.
- A planted change with one invented npm package, one look-alike package, one invented Python import, one flag from another tool and one invented config key, with the expected report, and a maintainer check that applies the change and confirms each item is absent from the local evidence.
