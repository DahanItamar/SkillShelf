import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, mkdtempSync, cpSync, existsSync, rmSync } from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = join(ROOT, "..", "..");
const SKILL_DIR = join(ROOT, "skills", "extant");
const PLANTED = join(ROOT, "examples", "planted");
const EXPECTED = join(ROOT, "examples", "expected", "planted.md");

const text = (p) => readFileSync(p, "utf8");
const rel = (p) => relative(ROOT, p).split(sep).join("/");

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out.sort();
}

function lookalike(name, other) {
  if (name === other) return false;
  const swapped = [...other].some((_, k) => k < other.length - 1 && other[k] !== other[k + 1] && other.slice(0, k) + other[k + 1] + other[k] + other.slice(k + 2) === name);
  const hyphenDropped = [...other].some((c, k) => c === "-" && other.slice(0, k) + other.slice(k + 1) === name);
  const extra = [...name].some((_, k) => name.slice(0, k) + name.slice(k + 1) === other);
  return swapped || hyphenDropped || extra;
}

function withChangedRepo(fn) {
  const dir = mkdtempSync(join(tmpdir(), "extant-"));
  try {
    cpSync(join(PLANTED, "repo"), dir, { recursive: true });
    const run = spawnSync("git", ["apply", join(PLANTED, "change.diff")], { cwd: dir, encoding: "utf8" });
    return fn(dir, run);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const gitAvailable = !spawnSync("git", ["--version"]).error;

test("SKILL.md frontmatter: name equals its folder, description is 900 characters or fewer", () => {
  const src = text(join(SKILL_DIR, "SKILL.md"));
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(m, "frontmatter is missing");
  const name = m[1].match(/^name:\s*(.+)$/m)?.[1].trim();
  assert.equal(name, "extant");
  assert.equal(name, SKILL_DIR.split(sep).pop());
  const raw = m[1].match(/^description:\s*(.+)$/m)?.[1].trim();
  assert.ok(raw, "description is missing");
  const description = raw.replace(/^"([\s\S]*)"$/, "$1");
  assert.ok(description.length <= 900, `description is ${description.length} characters`);
  assert.ok(description.includes("Does NOT trigger"));
});

test("the skill tree has no emoji, no non-ASCII character and no tool names", () => {
  const toolNames = [
    /`(Read|Grep|Bash|Edit|Write|Glob)`/,
    /\b(Read|Grep|Bash|Edit|Write|Glob) tool\b/,
    /\b(Read|Edit|Write)\(/,
    /\b(Grep|Bash|Glob|WebFetch|TodoWrite)\b/,
  ];
  for (const p of walk(join(ROOT, "skills"))) {
    const src = text(p);
    assert.ok(!/\p{Extended_Pictographic}/u.test(src), `${rel(p)}: emoji found`);
    assert.ok(!/[^\x00-\x7F]/.test(src), `${rel(p)}: non-ASCII character found`);
    for (const re of toolNames) assert.ok(!re.test(src), `${rel(p)}: tool name matched ${re}`);
  }
});

test("no absolute local paths, and no other SkillShelf skill is named in the skill or the README", () => {
  const abs = [/(^|[^A-Za-z0-9])[A-Za-z]:[\\/]/, new RegExp("/Us" + "ers/"), new RegExp("/ho" + "me/")];
  const others = /\b(regwise|edgecase|blueprint|showcase|casebook|truthpath|hearsay|gatehouse|vacuous)\b/i;
  for (const p of walk(ROOT)) {
    const src = text(p);
    for (const re of abs) assert.ok(!re.test(src), `${rel(p)}: absolute local path matched ${re}`);
    if (rel(p).startsWith("skills/") || rel(p) === "README.md") {
      assert.ok(!others.test(src), `${rel(p)}: names another SkillShelf skill`);
    }
    assert.ok(!src.includes("\r"), `${rel(p)}: CR found, line endings must be LF`);
  }
});

test("version, description and name agree across plugin.json, marketplace, README and CHANGELOG", () => {
  const manifest = JSON.parse(text(join(ROOT, ".claude-plugin", "plugin.json")));
  const market = JSON.parse(text(join(REPO, ".claude-plugin", "marketplace.json")));
  const entry = market.plugins.find((p) => p.name === "extant");
  assert.ok(entry, "marketplace.json has no extant entry");
  assert.equal(manifest.name, "extant");
  assert.equal(entry.version, manifest.version);
  assert.equal(entry.description, manifest.description);
  assert.equal(entry.source, "./plugins/extant");
  for (const key of ["displayName", "description", "author", "homepage", "repository", "license", "keywords"]) {
    assert.ok(manifest[key], `plugin.json: missing ${key}`);
  }
  assert.ok(text(join(ROOT, "README.md")).includes(`badge/version-${manifest.version}-0F766E`));
  assert.ok(text(join(ROOT, "CHANGELOG.md")).includes(`## ${manifest.version} `));
  assert.ok(text(join(ROOT, "LICENSE")).includes("Copyright (c) 2026 Itamar Dahan"));
  const row = text(join(REPO, "README.md")).split("\n").find((l) => l.includes("(plugins/extant)"));
  assert.ok(row, "root README table has no Extant row");
  assert.ok(row.trimEnd().endsWith(`| ${manifest.version} |`), "root README row version differs");
});

test("every reference file carries sources with exact quotes, and every ecosystem has one", () => {
  for (const f of ["ecosystems.md", "other-references.md"]) {
    const src = text(join(SKILL_DIR, "references", f));
    const quotes = [...src.matchAll(/^\s+Quote: ".+"$/gm)].length;
    const sources = [...src.matchAll(/^(?:- | {2}Source: )https:\/\/\S+$/gm)].length;
    assert.ok(sources > 0 && quotes >= sources, `${f}: ${sources} sources but ${quotes} quotes`);
    assert.ok(src.includes("2026-12-05"), `${f}: must say when the pages were read`);
  }
  const eco = text(join(SKILL_DIR, "references", "ecosystems.md"));
  const sections = eco.split(/^## /m).slice(1);
  const heads = sections.map((s) => s.split("\n")[0]);
  for (const want of ["npm", "Python", "Go", "Rust", "Ruby", "Java and Kotlin", "C#"]) {
    const s = sections.find((x) => x.startsWith(want));
    assert.ok(s, `ecosystems.md lacks ${want}; has ${heads.join(", ")}`);
    assert.ok(/^ {2}Source: https:\/\/\S+\n {2}Quote: ".+"$/m.test(s), `ecosystems.md: ${want} has no source with a quote`);
  }
});

test("the planted change applies cleanly to the planted repository", (t) => {
  if (!gitAvailable) return t.skip("git is not available");
  withChangedRepo((dir, run) => {
    assert.equal(run.status, 0, run.stderr);
    assert.ok(existsSync(join(dir, "package.json")));
  });
});

test("each expected finding cites a real line of the changed file and its reference is absent from the local evidence", (t) => {
  if (!gitAvailable) return t.skip("git is not available");
  const expected = text(EXPECTED);
  const findings = [
    ...expected.matchAll(/^### (EXT-\d{3}) \[(suspicious|unverified-local)\] (\S+):(\d+) (package|import|cli|config-key|env-var|api-symbol) (.+)\n- Code: `(.+)`$/gm),
  ];
  assert.equal(findings.length, 5);
  withChangedRepo((dir) => {
    findings.forEach((m, i) => {
      assert.equal(m[1], `EXT-${String(i + 1).padStart(3, "0")}`);
      const lines = text(join(dir, m[3])).split("\n");
      assert.ok(lines[Number(m[4]) - 1].includes(m[7]), `${m[1]}: line ${m[4]} of ${m[3]} does not contain the quoted code`);
    });
    const before = join(PLANTED, "repo");
    const lock = text(join(before, "package-lock.json"));
    const manifestBefore = text(join(before, "package.json"));
    const requirements = text(join(before, "requirements.txt"));
    const schema = JSON.parse(text(join(before, "config", "app.schema.json")));
    const help = text(join(before, "evidence", "npm-ci-help.txt"));
    assert.ok(!existsSync(join(before, "node_modules")), "node_modules must be absent");
    for (const pkg of ["express-rate-gate", "axois"]) {
      assert.ok(!lock.includes(pkg) && !manifestBefore.includes(pkg), `${pkg} must be absent before the change`);
    }
    const lockNames = Object.keys(JSON.parse(lock).packages).map((k) => k.replace("node_modules/", "")).filter(Boolean);
    assert.ok(lockNames.some((n) => lookalike("axois", n)), "axois must be a look-alike of a name in the lockfile by the rule in ecosystems.md");
    assert.ok(!lockNames.some((n) => lookalike("express-rate-gate", n)), "express-rate-gate must match no look-alike pattern");
    assert.ok(!lockNames.some((n) => lookalike("axios", n) && n !== "axios"));
    assert.ok(!requirements.includes("fastretry"));
    assert.ok(!walkAll(before).some((p) => text(p).includes("fastretry_httpx_adapter")), "the import must not exist in the repository");
    assert.ok(!help.includes("frozen-lockfile"), "the flag must be absent from the recorded help");
    assert.ok(help.includes("--ignore-scripts"), "the recorded help must be real npm ci help");
    assert.equal(schema.additionalProperties, false);
    assert.ok(!("retryBackoffMs" in schema.properties));
    assert.ok("retries" in schema.properties && "timeoutMs" in schema.properties);
  });
});

function walkAll(dir) {
  return walk(dir);
}

test("verified rows cite real evidence, and the summary matches the report", () => {
  const expected = text(EXPECTED);
  const repo = join(PLANTED, "repo");
  const rows = [...expected.matchAll(/^\| `(.+)` \| (\S+) \| (\S+?):(\d+) \| (\S+?):(\d+)( \(.+\))? \|$/gm)];
  assert.equal(rows.length, 3);
  const needles = { "npm ci": "npm ci", "npm test": '"test"', timeoutMs: "timeoutMs" };
  for (const m of rows) {
    const line = text(join(repo, m[5])).split("\n")[Number(m[6]) - 1];
    assert.ok(line.includes(needles[m[1]]), `${m[1]}: ${m[5]}:${m[6]} does not hold the evidence`);
  }
  const count = (c) => [...expected.matchAll(new RegExp(`^### EXT-\\d{3} \\[${c}\\]`, "gm"))].length;
  const summary = `Extant: ${rows.length} verified, ${count("unverified-local")} unverified-local, ${count("suspicious")} suspicious, 1 not checked, of 9 references. Read-only; nothing was installed and no command other than read-only git was run.`;
  assert.ok(expected.trimEnd().endsWith(summary), "the summary line does not match the report");
  assert.equal(rows.length + count("unverified-local") + count("suspicious") + 1, 9);
});

test("the scope line follows the template and counts match the diff", () => {
  const expected = text(EXPECTED);
  const diff = text(join(PLANTED, "change.diff"));
  const files = [...diff.matchAll(/^\+\+\+ b\/(\S+)$/gm)].map((m) => m[1]);
  const first = expected.split("\n")[0];
  const m = first.match(/^Scope: (?:diff of|named) (\d+) files \((.+)\); base (?:HEAD|merge-base [0-9a-f]+|working tree, no repository); (\d+) references extracted$/);
  assert.ok(m, `the scope line does not follow the SKILL.md template: ${first}`);
  assert.equal(Number(m[1]), files.length);
  assert.equal(Number(m[3]), 9);
  const eco = m[2].split(", ");
  assert.deepEqual(eco, [...eco].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())), "ecosystems are sorted alphabetically ignoring case");
});

test("nothing the diff writes is cited as evidence, and the import is not turned into a package name", () => {
  const expected = text(EXPECTED);
  const diff = text(join(PLANTED, "change.diff"));
  const touched = [...diff.matchAll(/^\+\+\+ b\/(\S+)$/gm)].map((m) => m[1]);
  const added = [...diff.matchAll(/^--- \/dev\/null\n\+\+\+ b\/(\S+)$/gm)].map((m) => m[1]);
  assert.deepEqual(added, []);
  for (const f of ["evidence/npm-ci-help.txt", "config/app.schema.json", "requirements.txt", "package-lock.json"]) {
    assert.ok(!touched.includes(f), `${f} is cited as evidence but the diff changes it`);
    assert.ok(existsSync(join(PLANTED, "repo", f)), `${f} must exist before the change`);
  }
  for (const m of expected.matchAll(/^\| `(.+)` \| \S+ \| (\S+?):\d+/gm)) {
    assert.ok(existsSync(join(PLANTED, "repo", m[2])), `${m[2]} must exist before the change`);
  }
  assert.ok(!/pip index versions fastretry/.test(expected), "the PyPI name must not be guessed from the import");
  assert.ok(/pip index versions <package-name>/.test(expected));
  assert.ok(/before the change/.test(expected));
});

test("the skill bans package runners and the references carry sources for each", () => {
  const skill = text(join(SKILL_DIR, "SKILL.md"));
  const other = text(join(SKILL_DIR, "references", "other-references.md"));
  const eco = text(join(SKILL_DIR, "references", "ecosystems.md"));
  for (const runner of ["npx", "npm exec", "pnpm dlx", "yarn dlx", "bunx", "uvx", "pipx run", "go run"]) {
    assert.ok(skill.includes(`\`${runner}`), `SKILL.md must name ${runner}`);
    assert.ok(other.includes(`\`${runner}`), `other-references.md must source ${runner}`);
  }
  assert.ok(skill.includes("--no-ext-diff"));
  assert.ok(!/pip download/.test(eco), "pip download fetches a package and conflicts with never fetching");
  const signals = eco.split(/^## /m).find((x) => x.startsWith("Signals that apply everywhere"));
  assert.equal([...signals.matchAll(/^- /gm)].length, 2, "only observable signals belong in the shared list");
  assert.ok(!/AI model would invent|suggests installing/.test(signals));
  assert.ok(/Nothing the diff writes is evidence/.test(skill));
});

test("the SKILL.md and README finding examples match the expected report and use a Code line", () => {
  const expected = text(EXPECTED);
  for (const name of [join(SKILL_DIR, "SKILL.md"), join(ROOT, "README.md")]) {
    const m = text(name).match(/^### (EXT-\d{3}) \[unverified-local\] (\S+):(\d+) (\S+) (\S+)\n- Code: (.+)$/m);
    assert.ok(m, `${rel(name)}: the finding example needs the kind word and a Code line`);
    const block = expected.split(/^### /m).find((b) => b.startsWith(m[1]));
    assert.ok(block && block.startsWith(`${m[1]} [unverified-local] ${m[2]}:${m[3]} ${m[4]} ${m[5]}`), `${rel(name)}: the example differs from the expected report`);
    assert.ok(block.includes(`- Code: ${m[6]}`));
  }
});

test("the skill runs no tool, the base is defined, and the safe forms of printed commands are sourced", () => {
  const skill = text(join(SKILL_DIR, "SKILL.md"));
  const other = text(join(SKILL_DIR, "references", "other-references.md"));
  const eco = text(join(SKILL_DIR, "references", "ecosystems.md"));
  for (const want of ["--no-ext-diff --no-textconv", "git --no-pager merge-base <base> HEAD", "git --no-pager show <base>:<path>", "never `HEAD`", "no `--help`"]) {
    assert.ok(skill.includes(want), `SKILL.md lacks ${want}`);
  }
  const gitDiffs = skill.match(/`git --no-pager diff [^`]*`/g) || [];
  assert.ok(gitDiffs.length >= 4);
  for (const g of gitDiffs) assert.ok(g.includes("--no-ext-diff") && g.includes("--no-textconv"), `${g} lacks the safety flags`);
  assert.ok(!/run `<tool> --help`/.test(skill), "the skill must not run help commands");
  assert.ok(!/only after the user says yes/.test(skill));
  for (const want of ["GOTOOLCHAIN=local", "python -m pip", "pnpm run", "uvx", "go run", "jvm.config", "current directory"]) {
    assert.ok(other.includes(want), `other-references.md lacks the safe form for ${want}`);
  }
  assert.ok(/GOTOOLCHAIN=local go list/.test(eco));
  assert.ok(!/python -m pip index/.test(eco));
  assert.ok(/hyphen removed/.test(eco) && /two adjacent letters swapped/.test(eco) && /one extra character/.test(eco));
  assert.ok(!/ask the user for.*permission to run a registry command/.test(other));
  const expected = text(EXPECTED);
  assert.ok(/schema rejects this key/.test(expected));
  assert.ok(/no command other than read-only git was run\.$/.test(expected.trimEnd()));
});

test("the verified table says where each reference is used, in path then line order, and the line holds it", (t) => {
  if (!gitAvailable) return t.skip("git is not available");
  const expected = text(EXPECTED);
  const rows = [...expected.matchAll(/^\| `(.+)` \| (\S+) \| (\S+?):(\d+) \| (\S+?):(\d+)( \(.+\))? \|$/gm)];
  assert.equal(rows.length, 3);
  const keys = rows.map((m) => [m[3], Number(m[4])]);
  const sorted = [...keys].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]));
  assert.deepEqual(keys, sorted, "verified rows must be in path then line order");
  withChangedRepo((dir) => {
    for (const m of rows) {
      const line = text(join(dir, m[3])).split("\n")[Number(m[4]) - 1];
      assert.ok(line.includes(m[1]), `${m[1]}: ${m[3]}:${m[4]} does not use the reference`);
    }
  });
  assert.ok(/\| Reference \| Kind \| Used at \| Evidence \|/.test(text(join(SKILL_DIR, "SKILL.md"))));
});

test("the base, the git command set, unknown subcommands and unverified imports are specified", () => {
  const skill = text(join(SKILL_DIR, "SKILL.md"));
  const other = text(join(SKILL_DIR, "references", "other-references.md"));
  const eco = text(join(SKILL_DIR, "references", "ecosystems.md"));
  const commandLine = skill.split("\n").find((l) => l.startsWith("- The only commands to run are:"));
  const commands = commandLine.split(". Every")[0].match(/`git [^`]*`/g);
  assert.ok(commands.length >= 8);
  for (const c of commands) {
    assert.ok(c.startsWith("`git --no-pager "), `${c} lacks --no-pager`);
    if (c.includes(" diff ")) assert.ok(c.includes("--no-ext-diff") && c.includes("--no-textconv"), `${c} lacks the diff safety flags`);
  }
  for (const want of ["`git --no-pager show HEAD:<path>`", "for a pasted diff and for a file or directory the user names", "never read from the working tree", "no repository", "base <HEAD | merge-base"]) {
    assert.ok(skill.includes(want), `SKILL.md lacks ${want}`);
  }
  assert.ok(/pip index versions <package-name>/.test(skill), "SKILL.md must give the placeholder form for an unverified import");
  assert.ok(/A new name in `scripts`/.test(skill));
  assert.ok(!/cargo info/.test(eco + other), "cargo info downloads the crate");
  assert.ok(/cargo search/.test(eco));
  for (const want of ["Never print `<tool> <subcommand> --help`", "top-level `<tool> --help`", "cargo-something", "matching name", "print nothing", "-P --no-pager"]) {
    assert.ok(other.includes(want), `other-references.md lacks ${want}`);
  }
});
