<div align="center">

# Dropoff

**Where do new users get stuck before they get value?**

*A read-only trace of your app's real first-run path, from the front door to the first moment of value you name.*

<img alt="version 0.1.0" src="https://img.shields.io/badge/version-0.1.0-0F766E?style=flat-square">
<a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-0F766E?style=flat-square"></a>
<img alt="dependencies 0" src="https://img.shields.io/badge/dependencies-0-0F766E?style=flat-square">

</div>

---

Users sign up and do not come back. Too many drop off at the sign-up form. The cause is usually in code you already have: an account asked for before anything is shown, a confirmation email that blocks the app, six required fields, a tour with no skip, a permission asked on launch, a first screen with nothing to click. `dropoff` is one Agent Skill that reads the routes, forms, guards and first screen, walks the path a new user must take, and tells you what it asks of them and on which line.

It is plain Markdown. No dependencies, no build step, no hooks. Nothing runs at install.

**Not for:** how screens look, generic loading, empty and error states, legal consent and privacy law, marketing copy, analytics setup, app store submission checks such as permission strings and privacy forms. Dropoff is about the first-run path and its friction. The one empty screen it checks is the first screen after sign-up.

## What it does

- Asks what the first value is, in one sentence, unless you already said. If no answer can be had it prints the moment it assumed and asks you instead of reporting every rule that depends on it.
- Reads the real code of a web or mobile app: routes, screens, forms, auth flow, redirects, guards, onboarding steps and the first screen after sign-up.
- Prints a numbered path map. Each step has the file:line that renders or enforces it, the inputs the user must fill, and the gate on it (account, email confirmation, mandatory profile, tour, permission prompt, paywall).
- Prints three counts: steps, required fields, gates before first value. It gives no limit and no score, because no source gives one.
- Reports findings with stable ids, DRP-001 to DRP-019. Each has a severity (**required** or **recommended**), file:line evidence, why it costs users with a short quote from the source, and the smallest code fix.
- Ends with a list of questions only you can answer: eight rules have one, for example whether the first value needs an identity or which setup questions the product reads. When the code shows the condition the finding is raised and the question is printed too; when it cannot, only the question is printed.
- Names the platform and quotes only sources that speak to it. A rule or part of a rule with no source for that platform is listed as not checked on that platform.
- Cites a source for every rule. [`sources.md`](skills/dropoff/references/sources.md) has the page URL, a quote copied from it and the date it was fetched. A rule with no page that could be fetched was not included.
- Is read-only. It edits nothing unless you name one fix.

## The rules

| Id | Checks | Reference |
|---|---|---|
| DRP-001 | Account required before any value | web.dev, Nielsen Norman Group, Apple, Baymard |
| DRP-002 | Email confirmation blocks first use | GOV.UK Design System |
| DRP-003 | Sign-up asks for more than it needs | web.dev, Android |
| DRP-004 | Email or password typed twice | web.dev |
| DRP-005 | Sign-up and sign-in fields do not name their purpose | WCAG 1.3.5, web.dev |
| DRP-006 | Email and phone fields use the wrong input type | web.dev |
| DRP-007 | Pasting into the password field is blocked | WCAG 3.3.8, OWASP, NIST, web.dev |
| DRP-008 | Password composition rules or a short maximum | NIST, OWASP, web.dev |
| DRP-009 | Password rules shown only after a failed submit | web.dev, Nielsen Norman Group, Android, Baymard |
| DRP-010 | No way to show the password | web.dev, Nielsen Norman Group |
| DRP-011 | Sign-up offers fewer ways in than sign-in | web.dev, Apple, Android |
| DRP-012 | Permission asked before the feature that needs it | web.dev, Apple, Nielsen Norman Group, Android |
| DRP-013 | Mandatory tour without a skip | Nielsen Norman Group, Apple, Android |
| DRP-014 | Nonessential setup required before first value | web.dev, Apple, Nielsen Norman Group |
| DRP-015 | First screen is empty with no next action | Nielsen Norman Group |
| DRP-016 | Progress lost when the user goes back or exits | GOV.UK, Android |
| DRP-017 | Redirect loop between sign-in and the app | RFC 9110 |
| DRP-018 | Rating or purchase prompt before first value | Nielsen Norman Group, Apple |
| DRP-019 | No password recovery path from sign-in | web.dev, Android |

Four rules are **required**: a cited standard or security requirement is not met, or the path cannot be completed. The rest are **recommended**: the path can be completed and the page advises against the shape. DRP-008 is required for a composition rule and recommended when the only failure is a maximum length below 64 characters.

## A finding

```text
### DRP-007  required  src/pages/SignUp.tsx:46
- Anchor: `onPaste={(e) => e.preventDefault()}`
- Source: sources.md#DRP-007
- Evidence: `src/pages/SignUp.tsx:46` (`onPaste={(e) => e.preventDefault()}`), `src/pages/SignUp.tsx:48` (`onPaste={(e) => e.preventDefault()}`)
- Why: both password inputs cancel paste, so a password manager's copied value cannot be entered. Quote: "Allow users to paste into the username, password, and MFA fields."
- Fix: delete both `onPaste` handlers.
```

Output order: scope and first value, path map with counts, findings, "Ask the owner", checks not reported, one summary line. No score.

## Proof scenario

[`examples/planted/`](examples/planted/) is a small React app, a task board called Tidyboard, with a deliberately bad first run: an account wall around a board that stores its tasks in the browser, a confirmation email that blocks the app, a sign-up form with eight required fields and a repeated email and password, paste blocked, a composition rule and a 16-character cap, rules shown only after a failed submit, no show-password control, no Google button where sign-in has one, a six-slide tour with no skip, two required setup questions the board never reads (a third, a colour theme, is not checked on web), two permission prompts and a rating request the moment the first screen opens, an empty first screen with nothing to click, answers lost when the user goes back, a redirect loop for an expired session and no forgot-password link. That is 19 findings on 7 steps, 11 required fields and 7 gates. Eight questions only the owner can answer are listed. Run it as `/dropoff first value: a user creates their first task`.

[`examples/expected/findings.md`](examples/expected/findings.md) is the expected report. **It was written by hand from reading the files, not recorded from a model run.** A real run can differ in wording and order.

## Install

> **Pick one route, not both**, or the skill loads twice. In the VS Code extension the command is `/plugins`, plural, and opens a dialog: the lines below are terminal syntax.

```bash
/plugin marketplace add DahanItamar/SkillShelf
/plugin install dropoff@skillshelf
```

Or copy the skill folder into your tool's skills directory:

```bash
git clone https://github.com/DahanItamar/SkillShelf.git
cp -r SkillShelf/plugins/dropoff/skills/dropoff ~/.claude/skills/
```

Other agents (Codex, Cursor, GitHub Copilot, Gemini CLI) load `skills/dropoff` as a standard Agent Skill: copy that folder into the tool's skills directory. `/dropoff` is Claude Code sugar; elsewhere the skill triggers from its description, or by asking, for example "run dropoff on this app".

## Usage

```text
/dropoff
/dropoff first value: a user creates a first project
```

The slash command is where the tool supports skill commands. Or say "why do users drop off at sign-up?" or "review our onboarding".

## Limits

- **A reading, not a measurement.** It cannot see analytics, funnels, backend rules, email delivery or real users, and it never says how many users a finding costs.
- **Sources have their own reach.** Baymard's figures describe online checkout, the GOV.UK page is written for government services, and the Apple and Android pages describe their platforms. Eight rules carry a `Reach:` line, and a finding copies it so you can weigh it. A finding also quotes only a page that speaks to your platform: on the web, the theme step of DRP-014 and refresh in DRP-016 are listed as not checked.
- **HTML only for two rules.** DRP-005 and DRP-006 are about HTML attributes; native form attributes are reported as not checked.
- **No thresholds.** No page gave a limit for slides, steps or fields, so counts are reported and never rated.
- **Pages move.** The quotes in `sources.md` were fetched on 2026-12-05.
- **Not legal advice.** It does not judge consent or privacy law.
- **A model is not deterministic.** Wording and ordering can vary between runs. Nothing about model behaviour has been measured.

## Maintainer check

Optional. Needs no packages and no network.

```bash
node --test scripts/check.test.mjs
```

It checks the frontmatter, that rules and sources list the same ids in the same order, that each source has a URL, a quote and a fetch date, that each expected finding sits on its line in the planted app with a severity its rule allows and a quote that is in a source line covering the report's platform, that the Ask lines match the rules that have one, that the path map counts match the summary line and the planted code, that the skill folder has no emoji, tool names or local paths, and that the versions agree with the marketplace and the root README.

---

<div align="center">

Built by <a href="https://github.com/DahanItamar">Itamar Dahan</a> · <a href="LICENSE">MIT</a> · © 2026

</div>
