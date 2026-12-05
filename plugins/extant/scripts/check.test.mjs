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

function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[a.length][b.length];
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
    const sorted = (w) => [...w].sort().join("");
    assert.ok(lockNames.some((n) => n !== "axois" && sorted(n) === sorted("axois") && distance(n, "axois") <= 2), "axois must be a transposition of a name in the lockfile");
    assert.ok(!lockNames.some((n) => distance(n, "express-rate-gate") <= 2));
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
  const rows = [...expected.matchAll(/^\| `(.+)` \| (\S+) \| (\S+?):(\d+)( \(.+\))? \|$/gm)];
  assert.equal(rows.length, 4);
  const needles = { "npm ci": "Clean install", "npm test": '"test"', timeoutMs: "timeoutMs", requests: "requests==2.32.3" };
  for (const m of rows) {
    const line = text(join(repo, m[3])).split("\n")[Number(m[4]) - 1];
    assert.ok(line.includes(needles[m[1]]), `${m[1]}: ${m[3]}:${m[4]} does not hold the evidence`);
  }
  const count = (c) => [...expected.matchAll(new RegExp(`^### EXT-\\d{3} \\[${c}\\]`, "gm"))].length;
  const summary = `Extant: ${rows.length} verified, ${count("unverified-local")} unverified-local, ${count("suspicious")} suspicious, 1 not checked, of 10 references. Read-only; nothing was installed and no network command was run.`;
  assert.ok(expected.trimEnd().endsWith(summary), "the summary line does not match the report");
  assert.equal(rows.length + count("unverified-local") + count("suspicious") + 1, 10);
});

test("the scope line follows the template and counts match the diff", () => {
  const expected = text(EXPECTED);
  const diff = text(join(PLANTED, "change.diff"));
  const files = [...diff.matchAll(/^\+\+\+ b\/(\S+)$/gm)].map((m) => m[1]);
  const first = expected.split("\n")[0];
  const m = first.match(/^Scope: diff of (\d+) files \((.+)\); (\d+) references extracted$/);
  assert.ok(m, `the scope line does not follow the SKILL.md template: ${first}`);
  assert.equal(Number(m[1]), files.length);
  assert.equal(Number(m[3]), 10);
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
