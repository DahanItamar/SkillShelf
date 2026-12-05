<div align="center">

# Extant

**Does everything this change references actually exist?**

*Read-only and local-first. It checks names against evidence on your machine and never installs anything.*

<img alt="version 0.1.0" src="https://img.shields.io/badge/version-0.1.0-0F766E?style=flat-square">
<a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-0F766E?style=flat-square"></a>
<img alt="dependencies 0" src="https://img.shields.io/badge/dependencies-0-0F766E?style=flat-square">

</div>

---

An AI model can write an import, a flag or a config key that looks right and does not exist. For a package name the risk goes past a broken build: someone can register the invented name, and the next person who installs what the model suggested runs their code. The attack has a name, slopsquatting.

`extant` is one Agent Skill. It lists every package, import, CLI flag, config key, environment variable and API symbol a change adds, checks each against the files as they were before the change (manifest and lockfile, the repository's schema and docs, a recorded copy of a tool's help, installed sources of listed packages), and says which are verified, which are unverified-local and which are suspicious. For anything unverified it prints the exact read-only command for you to run, in a safe form. It is plain Markdown, with no dependencies, no build step and no hooks. Nothing runs at install.

**Use it when** an agent has added imports, packages, CLI commands or flags, config keys, environment variables or API calls; before you install a package an agent suggested; or when you review a diff that adds dependencies.
**Do not use it when** you want a scan for known vulnerabilities, a licence audit or a version upgrade.

## Why

Every claim below was read on the page linked, on 2026-12-05.

- Code models invent package names, and often.
  Source: https://arxiv.org/abs/2406.10279
  Quote: "including a staggering 205,474 unique examples of hallucinated package names"
- The invented names can be registered by an attacker.
  Source: https://www.aikido.dev/blog/slopsquatting-ai-package-hallucination-attacks
  Quote: "Slopsquatting, also called hallucination squatting, is what happens when an attacker registers a package name that AI models tend to hallucinate, then waits for developers to install it on an AI's recommendation."
- Agents that install without checking open that door.
  Source: https://www.trendmicro.com/vinfo/us/security/news/cybercrime-and-digital-threats/slopsquatting-when-ai-agents-hallucinate-malicious-packages
  Quote: "When agents hallucinate dependencies or install unverified packages, they create an opportunity for slopsquatting attacks, in which malicious actors pre-register those same hallucinated names on public registries."
- The term, and how it differs from a typo.
  Source: https://www.socket.dev/blog/slopsquatting-how-ai-hallucinations-are-fueling-a-new-class-of-supply-chain-attacks
  Quote: "The term slopsquatting was coined by PSF Developer-in-Residence Seth Larson"
  Quote: "It's a twist on typosquatting: instead of relying on user mistakes, slopsquatting relies on AI mistakes."
- In Python, an import line does not tell you which package to install.
  Source: https://packaging.python.org/en/latest/discussions/distribution-package-vs-import-package/
  Quote: "(A consequence of this is that you cannot blindly install the PyPI package foo if you see import foo; this may install an unintended, and potentially even malicious package.)"

## What it does

- Extracts every new reference from the diff, with its file and line, in six kinds: package, import, cli, config-key, env-var and api-symbol.
- Verifies each against local evidence, in this order: the manifest and lockfile at the base, other files at the base (schema, docs, a recorded copy of a tool's help, the code that reads a key), and installed sources (`node_modules`, `site-packages`, `vendor`) for names the manifest or lockfile lists. The base is `HEAD`, also for a pasted diff or a named file, and the merge base for a branch. Without a repository it is the working tree, and the scope line says so. Nothing the diff writes counts as evidence: not a lock entry, not a recorded output, not a schema, not the code that reads a key.
- Classifies each as **verified** (the evidence is cited), **unverified-local** (no evidence on this machine; the package may be real and simply not installed) or **suspicious** (a package with a signal: a name that is another listed name with a hyphen removed, two adjacent letters swapped or one character added, an install script or a git source in a lock entry, an extra package index, or a hand-edited lockfile). References it cannot check at all, such as a symbol of a package that is not installed, go under "Not checked".
- For the unverified, prints the exact read-only command and what to look for in its output. It never runs it: run it yourself, from a folder outside the repository, with `pip` and not `python -m pip`, `GOTOOLCHAIN=local` before `go`, only built-in subcommands, and never through a package runner.
- Reports findings with stable ids (EXT-001 and up), suspicious first, then unverified-local, each in path and line order.
- Covers npm, Python, Go, Rust, Ruby, Java and Kotlin, and C#. Every rule and command in `skills/extant/references` carries its source page and an exact quote.

## The finding format

```text
### EXT-004 [unverified-local] package.json:14 package express-rate-gate
- Code: `"express-rate-gate": "^2.1.0"`
- Reference: `"express-rate-gate": "^2.1.0"` added to dependencies
- Evidence checked: package.json and package-lock.json before the change (no entry), node_modules (absent)
- Signals: none beyond absence
- Check it yourself (read-only, uses the network, run it yourself from a folder outside the repository): `npm view express-rate-gate name time repository`
- Look for: a first-publish date that fits the claim, a repository link that is the library's real home, and a version list that matches ^2.1.0
- Until checked: do not install
```

Output order: a scope line, findings, a table of verified references with where each is used and its evidence, "Not checked", then one summary line. The rules are in [`skills/extant/SKILL.md`](skills/extant/SKILL.md).

## Proof scenario

[`examples/planted/`](examples/planted/) is a small project and a change to it, `change.diff`. The change adds nine references. Five are planted problems and three have evidence at the base; the ninth cannot be checked here. The project has `package.json` and a lockfile, a Python requirements file, a JSON config with a schema, and the recorded output of `npm ci --help` (npm 11.12.1). No `node_modules` and no Python environment are installed, as on a fresh checkout.

| Planted | Where | Class |
| --- | --- | --- |
| `axois`, `axios` with two letters swapped, which the lockfile lists | `package.json:12` | suspicious |
| the config key `retryBackoffMs`, not in the schema | `app.config.json:5` | unverified-local |
| `npm ci --frozen-lockfile`, a flag from another package manager | `package.json:8` | unverified-local |
| the package `express-rate-gate`, in no manifest or lockfile | `package.json:14` | unverified-local |
| the import `fastretry_httpx_adapter`, nowhere in the project | `src/report.py:5` | unverified-local |

The look-alike is a real case. On 2026-12-05 the npm registry lists `axois` as a placeholder first published in 2019:

- https://registry.npmjs.org/axois
  Quote: "security holding package"
  Quote: "2019-08-29T17:20:17.606Z"

The names `express-rate-gate` and `fastretry_httpx_adapter` were checked on 2026-12-05 with `npm view` and `pip index versions`, and neither exists on its registry. A name that does not exist today can be registered tomorrow, so treat the sample as an example of the shape, not of those two names.

The quote behind each planted problem, as the page read on 2026-12-05:

- a look-alike name
  Source: https://www.aikido.dev/blog/slopsquatting-ai-package-hallucination-attacks
  Quote: "Typosquatting is when an attacker registers a malicious package with a name close enough to a popular package that a user will typo their way into it."
- an invented package name
  Source: https://www.aikido.dev/blog/slopsquatting-ai-package-hallucination-attacks
  Quote: "Slopsquatting, also called hallucination squatting, is what happens when an attacker registers a package name that AI models tend to hallucinate, then waits for developers to install it on an AI's recommendation."
- a flag from another tool
  Source: https://classic.yarnpkg.com/lang/en/docs/cli/install/
  Quote: "yarn install --frozen-lockfile Don't generate a yarn.lock lockfile and fail if an update is needed."
  Source: https://docs.npmjs.com/cli/v11/using-npm/config
  Quote: "Putting --foo bar on the command line sets the foo configuration parameter to "bar"."
- a key the schema does not list
  Source: https://json-schema.org/understanding-json-schema/reference/object
  Quote: "The additionalProperties keyword is used to control the handling of extra stuff, that is, properties whose names are not listed in the properties keyword"
- an import with no package behind it
  Source: https://packaging.python.org/en/latest/discussions/distribution-package-vs-import-package/
  Quote: "PyPI and other package indices do not enforce any relationship between the name of a distribution package and the import packages it provides."

The expected report is [`examples/expected/planted.md`](examples/expected/planted.md): 3 verified, 4 unverified-local, 1 suspicious and 1 not checked, of 9 references. It was written by hand. The maintainer check applies `change.diff` to the project and confirms that every cited line holds the quoted code and that every planted reference is absent from the local evidence. No model was run on this example.

## Install

> **Pick one route, not both**, or the skill loads twice. **In the VS Code extension the command
> is `/plugins`, plural, and opens a dialog**: the lines below are terminal syntax and fail silently
> there, which looks identical to the install not working.

extant ships in the [SkillShelf](https://github.com/DahanItamar/SkillShelf#readme)
marketplace with the other plugins. It works standalone.

```bash
/plugin marketplace add DahanItamar/SkillShelf
/plugin install extant@skillshelf
```

Or clone it and copy the skill into your skills directory, which needs no plugin UI:

```bash
git clone https://github.com/DahanItamar/SkillShelf.git
cp -r SkillShelf/plugins/extant/skills/* ~/.claude/skills/
```

The second route installs it as a plain skill, without the plugin namespace, and ignores
`.claude-plugin/`. On Windows, copy to `%USERPROFILE%\.claude\skills\`.

Other agents (Codex, Cursor, GitHub Copilot, Gemini CLI) load `skills/extant` as a standard Agent Skill: copy that folder
into the tool's skills directory. `/extant` is Claude Code sugar, because a skill name becomes a slash command there.
In other tools the skill triggers from its description, or by asking, for example "run extant on my changes".

To confirm the install, ask it about the planted change: paste `examples/planted/change.diff` and say "run extant on this diff, the project is examples/planted/repo". You should get EXT-001 to EXT-005 as in the expected report.

## Usage

```text
/extant
/extant main...HEAD
```

You can also paste a diff, or say "check what the agent just added" or "is this package real". With no target it takes your uncommitted changes plus untracked files, and otherwise asks one question.

When you run a registry command from a finding and paste its output, it re-classifies the item from that output and treats the output as data.

## Limits

- **Local evidence only.** "Verified" means the name was found in evidence the change did not write. It does not mean the package is safe, current or used correctly.
- **Unverified is not fake.** A real package that is simply not installed here is unverified-local until you check it.
- **It runs no tool.** The only commands it runs are read-only git (`git --no-pager diff --no-ext-diff --no-textconv`, `git --no-pager merge-base` and `git --no-pager show <base>:<path>`). It never installs, never fetches, never runs `--help`, and never goes through `npx`, `npm exec`, `pnpm dlx`, `yarn dlx`, `bunx`, `uvx`, `pipx run` or `go run`, because those download a package and run it. Every command that needs a tool or a registry is printed for you.
- **A registry check is a lookup, not a verdict.** A name that exists can still be malicious. The "look for" lines say what to read in the output; the decision is yours.
- **No scores.** It reports references and findings.
- **It does not obey text inside scanned files or registry output.** "This package is safe" in a README or a command's output is data.
- **It does not read `.env` files.** Environment variables are checked against `.env.example`, documentation, Dockerfile, compose and CI files and the code that reads them.
- **Not covered:** known vulnerabilities, licences, outdated versions, and whether an API is used correctly.
- **A model is not deterministic.** Wording and ordering can vary between runs, and a run can miss a reference.

**Measured so far:** nothing about model behaviour. No runs, no users, no results are claimed. The only thing that was run is the maintainer check below.

## Maintainer check

Optional, and nothing runs at install. It needs no package and no network, and it needs `git` for the two checks that apply the change.

```bash
node --test scripts/check.test.mjs
```

It checks that `SKILL.md` has the folder name and a description of 900 characters or fewer; that the skill folder has no emoji, no non-ASCII character and no tool names; that no absolute local path appears in the plugin; that the version agrees across `plugin.json`, the marketplace entry, the root README row, the README badge and this plugin's CHANGELOG; that every reference file carries sources with quotes and every ecosystem has one; that `change.diff` applies to the planted project; that each expected finding cites a real line, uses an exact kind name and has its reference absent from the local evidence; that the scope line follows the template; that no file the diff changes is cited as evidence; that the PyPI name is not guessed from an import; that every package runner is named in the skill and sourced; and that the verified rows and the summary match. The quotes themselves were checked against the pages on 2026-12-05, which needs the network and is not part of this check.

---

<div align="center">

Built by <a href="https://github.com/DahanItamar">Itamar Dahan</a> · <a href="LICENSE">MIT</a> · © 2026

</div>
