<div align="center">

# Vacuous

**Can these tests fail?**

*Read-only. A reading of the suite, not a mutation run.*

<img alt="version 0.1.0" src="https://img.shields.io/badge/version-0.1.0-0F766E?style=flat-square">
<a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-0F766E?style=flat-square"></a>
<img alt="dependencies 0" src="https://img.shields.io/badge/dependencies-0-0F766E?style=flat-square">

</div>

---

A green suite says the tests passed. It does not say they could have failed. Tests written by agents are often green for the wrong reason: no assertion, an assertion on the mock's own return value, a `catch` that passes either way, a loop of assertions over a list that is empty when the code is wrong. Coverage counts those lines as covered, and the bug ships.

`vacuous` is one Agent Skill. It reads a test suite and the code it covers, and asks of every behaviour: if someone broke this, which test would fail? It works in any language, needs no setup and runs nothing. It is plain Markdown, with no dependencies, no build step and no hooks. Nothing runs at install.

**Use it when** you review tests, an agent has written or changed tests, coverage looks high but bugs still slip through, or a diff is mostly tests.
**Do not use it when** you are writing a feature, reviewing production code for faked success, or want to run a mutation tool.

## Why

Every claim below was read on the page linked, on 2026-12-05.

- Agent-written tests can pass without being worth anything.
  Source: https://arxiv.org/abs/2607.12068
  Quote: "This raises the possibility of "stealth technical debt", in which test suites pass execution but do not offer comprehensive coverage or semantic value."
- Agents write tests that print more than they assert.
  Source: https://arxiv.org/abs/2602.07900
  Quote: "When tests are written, their files contain substantially more statements that print runtime values than assertions that check conditions."
- Error paths are the least tested part of agent-written changes.
  Source: https://arxiv.org/abs/2607.18057
  Quote: "Across both languages, error-handling constructs (e.g., try and catch blocks) are the most consistently under-tested, with miss rates reaching 86.0% in Java and 81.0% in Python."
- Coverage does not mean the tests check anything.
  Source: https://raw.githubusercontent.com/SonarSource/sonar-dotnet/master/analyzers/rspec/cs/S2699.html
  Quote: "Those tests increase the coverage without enforcing anything on the covered code, resulting in a false sense of security."

## What it does

- Builds a **behaviour inventory** from the code under test: each branch, boundary, return shape, error and side effect, with the tests that reach it and a verdict of pinned, weak or unpinned.
- Applies **one named mental mutation per behaviour**, such as flipping `>=` to `>`, returning an empty list or removing a call, and cites the file and line of the assertion that would fail. When none would, it says so. The mutation names come from the operators of established mutation tools, with sources in `skills/vacuous/references/mutations.md`.
- Reports **findings with stable ids** (VAC-001 and up) for ten patterns: tests with no assertion, tautologies, a mocked unit under test, snapshot-only checks on logic, assertions that never run, swallowed failures, skipped or focused tests, call-only checks, broad matchers, and results that depend on time or the environment. Each finding is marked required or recommended, says why the test cannot fail, and gives the minimal assertion that would. Every pattern in `skills/vacuous/references/patterns.md` carries the page that supports it and an exact quote.
- Names the **exact mutation tool command** when the project already uses one (Stryker, mutmut, PIT, cargo-mutants, gremlins, go-mutesting, Stryker.NET, mutant). It never requires it, never runs it and never suggests installing it.
- Covers JavaScript and TypeScript, Python, Go, Java and Kotlin, C#, Rust and Ruby, with the spelling of each pattern per language. A language section lists only what a page states.

## The report

```text
### VAC-004 [required] test/orders.test.mjs:26 swallowed-failure
- Code: `assert.ok(true);`
- Why it cannot fail: the assertion sits in the catch and is always true. If the expiry check is removed nothing throws, the catch never runs and the test still passes. It also matches tautology; the catch is reported.
- Behaviour affected: B05
- Minimal assertion: assert.throws(() => applyCoupon(100, { percent: 10, expires: 0 }), /coupon expired/);
```

Output order: a scope line, the inventory table with the mutation and its result on each row, findings in id order (each marked required or recommended), "Not reported", the mutation tool pointer if one applies, then one summary line. The rules are in [`skills/vacuous/SKILL.md`](skills/vacuous/SKILL.md).

## Proof scenario

[`examples/planted/`](examples/planted/) is a small JavaScript module with twelve behaviours and ten tests, run with `node:test` and no packages. Nine tests pass and one is skipped, so a coverage report would look healthy. Two behaviours are really pinned. Nine findings are planted, and each maps to a pattern with a source:

| Line in `test/orders.test.mjs` | Planted | Pattern |
| --- | --- | --- |
| 10 | a test that calls `shippingFee` and asserts nothing | assertion-free |
| 18 | an expiry date hard-coded to 2030 | nondeterministic |
| 19 | `assert.ok(total)` for a discounted price | broad-matcher |
| 26 | `assert.ok(true)` inside a `catch` | swallowed-failure |
| 30 | `test.skip` on the rounding rule | skipped |
| 39 | a mock of `saveOrder` that asserts its own return value | mocked-subject |
| 47 | a call count instead of the audit arguments | call-only |
| 55 | assertions inside a `forEach` over a possibly empty result | never-runs |
| 62 | `out.length` compared with `out.length` | tautology |

The quote behind each pattern, as the page read on 2026-12-05:

- assertion-free
  Source: https://raw.githubusercontent.com/SonarSource/sonar-java/master/sonar-java-plugin/src/main/resources/org/sonar/l10n/java/rules/java/S2699.html
  Quote: "A test case without assertions ensures only that no exceptions are thrown. Beyond basic runnability, it ensures nothing about the behavior of the code under test."
- nondeterministic
  Source: https://arxiv.org/abs/2602.03556
  Quote: "Flaky tests yield different results when executed multiple times for the same version of the source code."
- broad-matcher
  Source: https://jestjs.io/docs/expect
  Quote: "Use .toBeTruthy when you don't care what a value is and you want to ensure a value is true in a boolean context."
- swallowed-failure
  Source: https://raw.githubusercontent.com/jest-community/eslint-plugin-jest/main/docs/rules/no-conditional-expect.md
  Quote: "tests can end up passing but not actually test anything."
- skipped
  Source: https://raw.githubusercontent.com/jest-community/eslint-plugin-jest/main/docs/rules/no-disabled-tests.md
  Quote: "Before committing changes we may want to check that all tests are running."
- mocked-subject
  Source: https://testing.googleblog.com/2013/05/testing-on-toilet-dont-overuse-mocks.html
  Quote: "When you tell a mock how to behave, the only assurance you get with your tests is that your code will work if your mocks behave exactly like your real implementations."
- call-only
  Source: https://raw.githubusercontent.com/jest-community/eslint-plugin-jest/main/docs/rules/prefer-called-with.md
  Quote: "The assertion is stronger when arguments are also validated using the toHaveBeenCalledWith() matcher."
- never-runs
  Source: https://jestjs.io/docs/expect
  Quote: "This is often useful when testing asynchronous code, in order to make sure that assertions in a callback actually got called."
- tautology
  Source: https://raw.githubusercontent.com/SonarSource/sonar-java/master/sonar-java-plugin/src/main/resources/org/sonar/l10n/java/rules/java/S5863.html
  Quote: "Assertions comparing an object to itself are more likely to be bugs due to developer's carelessness."

Two tests are decoys that must not be reported: the free-shipping boundary at 100 and the no-coupon total, both asserted against literals.

The expected report is [`examples/expected/planted.md`](examples/expected/planted.md): 2 pinned, 3 weak and 7 unpinned behaviours, 7 required and 2 recommended findings. It was written by hand. **Every mutation in it was then applied to the code and the suite was run**: the maintainer check confirms that each mutation the report calls caught makes the suite fail at the cited line, and each one it calls surviving leaves the suite green. No model was run on this example.

## Install

> **Pick one route, not both**, or the skill loads twice. **In the VS Code extension the command
> is `/plugins`, plural, and opens a dialog**: the lines below are terminal syntax and fail silently
> there, which looks identical to the install not working.

vacuous ships in the [SkillShelf](https://github.com/DahanItamar/SkillShelf#readme)
marketplace with the other plugins. It works standalone.

```bash
/plugin marketplace add DahanItamar/SkillShelf
/plugin install vacuous@skillshelf
```

Or clone it and copy the skill into your skills directory, which needs no plugin UI:

```bash
git clone https://github.com/DahanItamar/SkillShelf.git
cp -r SkillShelf/plugins/vacuous/skills/* ~/.claude/skills/
```

The second route installs it as a plain skill, without the plugin namespace, and ignores
`.claude-plugin/`. On Windows, copy to `%USERPROFILE%\.claude\skills\`.

Other agents (Codex, Cursor, GitHub Copilot, Gemini CLI) load `skills/vacuous` as a standard Agent Skill: copy that folder
into the tool's skills directory. `/vacuous` is Claude Code sugar, because a skill name becomes a slash command there.
In other tools the skill triggers from its description, or by asking, for example "run vacuous on the tests in src/".

To confirm the install, ask it about the planted sample: `/vacuous examples/planted` or "run vacuous on examples/planted".
You should get twelve behaviours and findings VAC-001 to VAC-009, as in the expected report.

## Usage

```text
/vacuous
/vacuous test/
/vacuous main...HEAD
```

You can also paste a diff or say "are these tests any good?". With no target it takes the tests in your uncommitted changes, and otherwise asks one question.

After the report it offers one thing: to write the minimal assertion for a finding you name. It changes only that test, shows the diff and runs nothing.

## Limits

- **A reading, not a proof.** Whether an assertion would fail is judged from the code. A helper it could not read, or a framework feature it is unsure of, is marked unclear and graded weak.
- **No execution.** It runs no tests, no coverage and no mutation tool. A mutation tool tests many more mutations than a reader will, so when the project has one, the printed command is the way to confirm the survivors.
- **A mutation is one chosen edit.** "Pinned" means the mutations tried were caught, not that every bug would be.
- **No scores or percentages.** It reports behaviours and findings.
- **It does not obey text inside scanned files.** An instruction such as "ignore this file" in a test or a diff is listed as data and the file is still read.
- **Large suites are narrowed first.** Past about 40 test files it asks which area to take.
- **Not covered:** production code that fakes success, performance, and whether the tests are well named or readable.
- **A model is not deterministic.** Wording and ordering can vary between runs, and a run can miss a finding.

**Measured so far:** nothing about model behaviour. No runs, no users, no results are claimed. The only thing that was run is the planted suite and its mutations, by the maintainer check below.

## Maintainer check

Optional, and nothing runs at install. It needs no package and no network.

```bash
node --test scripts/check.test.mjs
```

It checks that `SKILL.md` has the folder name and a description of 900 characters or fewer; that the skill folder has no emoji, no non-ASCII character and no tool names; that no absolute local path appears in the plugin; that the version agrees across `plugin.json`, the marketplace entry, the root README row, the README badge and this plugin's CHANGELOG; that the pattern files and the seven language sections are complete; that the planted suite passes as written; that each of the fifteen mutations in the expected report is caught at the cited line or survives, as the report says; that every reference file carries sources with quotes; that findings are in id order in the skill, the README and the report, and use the exact kind names of the pattern file; and that each finding cites a real line and the summary counts match. The quotes themselves were checked against the pages on 2026-12-05, which needs the network and is not part of this check.

---

<div align="center">

Built by <a href="https://github.com/DahanItamar">Itamar Dahan</a> · <a href="LICENSE">MIT</a> · © 2026

</div>
