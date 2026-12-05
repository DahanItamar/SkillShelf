<div align="center">

# Storepass

**Will this build pass App Store and Google Play review?**

*A read-only check of your real project before you submit. A reading, not a promise of approval.*

<img alt="version 0.1.0" src="https://img.shields.io/badge/version-0.1.0-0F766E?style=flat-square">
<a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-0F766E?style=flat-square"></a>
<img alt="dependencies 0" src="https://img.shields.io/badge/dependencies-0-0F766E?style=flat-square">

</div>

---

Store review rejections usually come from a short list of causes that sit in files you already have: a missing or vague permission string, an undeclared API in the privacy manifest, a third-party login with no Sign in with Apple, no way to delete an account, a web checkout for digital goods, an Android target level that moved. `storepass` is one Agent Skill that reads the project, finds those, and tells you the guideline and the line.

It is plain Markdown. No dependencies, no build step, no hooks. Nothing runs at install.

**Not for:** privacy-law or consumer-law compliance (what your privacy policy must say, consent under any law), store listing copy, ASO and marketing. Storepass covers the review process and the store forms: purpose strings, privacy manifests, the privacy label and Data safety answers, payments rules, login, account deletion, permissions, target API level, reviewer notes.

## What it does

- Detects the platforms and stack from the files (iOS, Android, Expo, React Native, Flutter, Capacitor, Cordova, Unity, Godot) and lists every file it read.
- Runs 19 checks with stable ids, STP-001 to STP-019. Each finding gives the id, a severity (**blocker**, **likely**, **advice**), the official guideline or policy name, and file:line evidence.
- Drafts reviewer notes with demo-account fields as placeholders and steps to each feature.
- Drafts the privacy answers (App Privacy label and Play Data safety) from what the project shows. For an SDK it points to the vendor's disclosure; it never states what the SDK collects.
- After a rejection: paste the message and it maps it to the guideline, the rule and the exact fix, and drafts a short factual reply.
- Cites a source for every rule. [`sources.md`](skills/storepass/references/sources.md) has the page URL, a short quote copied from it, and the date it was fetched. A rule with no fetchable official page was not included.
- Is read-only. It edits nothing unless you name one fix, and it never asks for credentials.

## The checks

| Id | Checks | Reference |
|---|---|---|
| STP-001, 002 | Purpose strings missing or vague | Apple 5.1.1(ii) |
| STP-003 | Required reason APIs and the privacy manifest | Apple privacy manifest docs |
| STP-004 | Tracking SDKs against the ATT prompt | Apple 5.1.2(i) |
| STP-005 | SDKs on Apple's manifest list | Apple SDK requirements |
| STP-006 | Privacy label and Data safety against the SDKs and permissions | Apple App Privacy, Play Data safety |
| STP-007 | Digital goods outside store billing | Apple 3.1.1, Play Payments |
| STP-008 | Subscription disclosure and restore | Apple 3.1.2(c), 3.1.1 |
| STP-009 | Third-party login without an equivalent option | Apple 4.8 |
| STP-010 | In-app account deletion | Apple 5.1.1(v), Play account deletion |
| STP-011 | Placeholder and temporary content | Apple 2.1(a) |
| STP-012 | Reviewer access and demo account | Apple 2.1(a), Play app access |
| STP-013 | Minimum functionality, web wrapper (advice only) | Apple 4.2 |
| STP-014 | Android target API level | Play target API requirement |
| STP-015 | Restricted Android permissions | Play permissions policy |
| STP-016 | Background location | Play background location, Apple 5.1.5 |
| STP-017 | Exported components | Android 12 requirement |
| STP-018 | Version and build numbers | Play versionCode, App Store Connect |
| STP-019 | Privacy policy link | Apple 5.1.1(i), Play Data safety |

## A finding

```text
### STP-009  blocker  Guideline 4.8
- Where: src/LoginScreen.tsx:5 (Google sign-in), :9 (Facebook sign-in); app.json has no usesAppleSignIn
- What: Both logins set up the primary account; no Sign in with Apple or other equivalent service is offered.
- Source: sources.md#STP-009
- Fix: add Sign in with Apple, or name the guideline exception that applies.
```

Output order: scope and files read, findings, "Ask the owner" (facts that live in a console), reviewer notes draft, privacy answers draft, one summary line. No score.

## Proof scenario

[`examples/planted/`](examples/planted/) is a small Expo project with native iOS and Android files and 15 planted problems: a missing camera key, two vague location strings, undeclared required-reason APIs, an ATT call with no usage key, four SDKs Apple lists, an empty collected-data array, a web checkout for a subscription with no price and no restore, Google and Facebook login with no Sign in with Apple, no account deletion, lorem ipsum with a placeholder privacy link, a low target API level, SMS and storage permissions, background location, and components with an intent filter and no `exported`. Four questions only the owner can answer are listed (tracking SDKs, storefronts, reviewer access, last build numbers).

[`examples/expected/findings.md`](examples/expected/findings.md) is the expected report. **It was written by hand from reading the files, not recorded from a model run.** A real run can differ in wording and order.

## Install

> **Pick one route, not both**, or the skill loads twice. In the VS Code extension the command is `/plugins`, plural, and opens a dialog: the lines below are terminal syntax.

```bash
/plugin marketplace add DahanItamar/SkillShelf
/plugin install storepass@skillshelf
```

Or copy the skill folder into your tool's skills directory:

```bash
git clone https://github.com/DahanItamar/SkillShelf.git
cp -r SkillShelf/plugins/storepass/skills/storepass ~/.claude/skills/
```

Other agents (Codex, Cursor, GitHub Copilot, Gemini CLI) load `skills/storepass` as a standard Agent Skill: copy that folder into the tool's skills directory. `/storepass` is Claude Code sugar; elsewhere the skill triggers from its description, or by asking, for example "run storepass on this project".

## Usage

```text
/storepass
/storepass ios/ android/
```

The slash command is where the tool supports skill commands. Or say "check this build before I submit", or paste a rejection message.

## Limits

- **A reading, not a prediction.** A clean report is not approval; a finding is not a rejection.
- **It cannot see the consoles.** App Store Connect, TestFlight, Play Console, signed builds and your server are invisible to it. Those facts are asked, not guessed.
- **Policies move.** The quotes in `sources.md` were fetched on 2026-12-05. The Android target level and its dates change every year; the skill compares today's date with the live page.
- **Blocker means the cited page says so.** It does not mean this reviewer will.
- **Not legal advice.** It does not judge whether a privacy policy or consent flow meets any law.
- **A model is not deterministic.** Wording and ordering can vary between runs. Nothing about model behaviour has been measured.

## Maintainer check

Optional. Needs no packages and no network.

```bash
node --test scripts/check.test.mjs
```

It checks the frontmatter, that rules and sources list the same ids, that each source has a URL and a quote, that each expected finding sits on its line in the planted project with a severity its rule allows, that the skill folder has no emoji, tool names or local paths, and that the versions agree with the marketplace and the root README.

---

<div align="center">

Built by <a href="https://github.com/DahanItamar">Itamar Dahan</a> · <a href="LICENSE">MIT</a> · © 2026

</div>
