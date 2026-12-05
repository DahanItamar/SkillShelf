import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, mkdtempSync, cpSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = join(ROOT, "..", "..");
const SKILL_DIR = join(ROOT, "skills", "vacuous");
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

function runPlanted(dir) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  delete env.FORCE_COLOR;
  env.NO_COLOR = "1";
  return spawnSync(process.execPath, ["--test", "test/orders.test.mjs"], { cwd: dir, encoding: "utf8", env });
}

const MUTANTS = {
  M01: ["subtotal >= 100", "subtotal > 100"],
  M02: ["return 15;", "return 0;"],
  M03: ["return 25;", "return 0;"],
  M04: ["if (!coupon) return subtotal;", "if (!coupon) return 0;"],
  M05: ["coupon.expires < Date.now()", "false"],
  M06: ["coupon.percent > 50", "false"],
  M07: ["(1 - coupon.percent / 100)", "(1 + coupon.percent / 100)"],
  M07b: ["return Math.round(subtotal * (1 - coupon.percent / 100) * 100) / 100;", "return 0;"],
  M08: ["order.items.length === 0", "false"],
  M09: ["const id = await db.insert(order);", "const id = undefined;"],
  M10: ['  await db.audit("order.saved", id);\n', ""],
  M10b: ['db.audit("order.saved", id)', 'db.audit("", id)'],
  M11: ["return id;", "return 0;"],
  M12: ["export function openOrders(orders) {\n", "export function openOrders(orders) {\n  return [];\n"],
  M12b: ['\n    .filter((o) => o.status === "open")', ""],
  M12c: ["\n    .sort((a, b) => b.createdAt - a.createdAt);", ";"],
};

test("SKILL.md frontmatter: name equals its folder, description is 900 characters or fewer", () => {
  const src = text(join(SKILL_DIR, "SKILL.md"));
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(m, "frontmatter is missing");
  const name = m[1].match(/^name:\s*(.+)$/m)?.[1].trim();
  assert.equal(name, "vacuous");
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
  const others = /\b(regwise|edgecase|blueprint|showcase|casebook|truthpath|hearsay|gatehouse|extant)\b/i;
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
  const entry = market.plugins.find((p) => p.name === "vacuous");
  assert.ok(entry, "marketplace.json has no vacuous entry");
  assert.equal(manifest.name, "vacuous");
  assert.equal(entry.version, manifest.version);
  assert.equal(entry.description, manifest.description);
  assert.equal(entry.source, "./plugins/vacuous");
  for (const key of ["displayName", "description", "author", "homepage", "repository", "license", "keywords"]) {
    assert.ok(manifest[key], `plugin.json: missing ${key}`);
  }
  assert.ok(text(join(ROOT, "README.md")).includes(`badge/version-${manifest.version}-0F766E`));
  assert.ok(text(join(ROOT, "CHANGELOG.md")).includes(`## ${manifest.version} `));
  assert.ok(text(join(ROOT, "LICENSE")).includes("Copyright (c) 2026 Itamar Dahan"));
  const row = text(join(REPO, "README.md")).split("\n").find((l) => l.includes("(plugins/vacuous)"));
  assert.ok(row, "root README table has no Vacuous row");
  assert.ok(row.trimEnd().endsWith(`| ${manifest.version} |`), "root README row version differs");
});

test("every pattern carries sources, and every language section carries sources with quotes", () => {
  const patterns = text(join(SKILL_DIR, "references", "patterns.md"));
  const kinds = [...patterns.matchAll(/^## \d+\. ([a-z-]+) \[/gm)].map((m) => m[1]);
  assert.deepEqual(kinds, [
    "assertion-free",
    "tautology",
    "mocked-subject",
    "snapshot-only",
    "never-runs",
    "swallowed-failure",
    "skipped",
    "call-only",
    "broad-matcher",
    "nondeterministic",
  ]);
  const sourced = /^- https:\/\/\S+\n  Quote: ".+"$/m;
  for (const block of patterns.split(/^## \d+\. /m).slice(1)) {
    const name = block.split(" ")[0];
    for (const h of ["**Shape.**", "**Not a finding when.**", "**Minimal assertion.**", "Sources (fetched 2026-12-05):"]) {
      assert.ok(block.includes(h), `patterns.md: ${name} lacks ${h}`);
    }
    assert.ok(sourced.test(block), `patterns.md: ${name} has no source with a quote`);
  }
  const languages = text(join(SKILL_DIR, "references", "languages.md"));
  const sections = languages.split(/^## /m).slice(1);
  const heads = sections.map((s) => s.split("\n")[0]);
  for (const want of ["JavaScript", "Python", "Go", "Java", "C#", "Rust", "Ruby"]) {
    assert.ok(heads.some((h) => h.startsWith(want)), `languages.md lacks ${want}`);
  }
  for (const s of sections) {
    assert.ok(/^ {2}Source: https:\/\/\S+\n {2}Quote: ".+"$/m.test(s), `languages.md: "${s.split("\n")[0]}" has no source with a quote`);
  }
  for (const p of ["patterns.md", "languages.md", "mutations.md"]) {
    const src = text(join(SKILL_DIR, "references", p));
    const quotes = [...src.matchAll(/^\s+Quote: "/gm)].length;
    const sources = [...src.matchAll(/^(?:- | {2}Source: )https:\/\/\S+$/gm)].length;
    assert.ok(sources > 0 && quotes >= sources, `${p}: ${sources} sources but ${quotes} quotes`);
  }
});

test("the planted suite passes as written, with one test skipped", () => {
  const run = runPlanted(PLANTED);
  assert.equal(run.status, 0, run.stdout + run.stderr);
  const out = run.stdout + run.stderr;
  assert.match(out, /(ℹ|#) pass 9$/m);
  assert.match(out, /(ℹ|#) fail 0$/m);
  assert.match(out, /(ℹ|#) skipped 1$/m);
});

test("every mutant in the expected report behaves as the report says", () => {
  const expected = text(EXPECTED);
  const results = [...expected.matchAll(/\b(M\d{2}[a-z]?) [^:|;]+: (caught|survives)(?: (test\/orders\.test\.mjs):(\d+))?/g)];
  assert.deepEqual(
    results.map((m) => m[1]),
    Object.keys(MUTANTS),
  );
  for (const [, id, outcome, , line] of results) {
    const dir = mkdtempSync(join(tmpdir(), "vacuous-"));
    try {
      cpSync(PLANTED, dir, { recursive: true });
      const file = join(dir, "src", "orders.mjs");
      const [from, to] = MUTANTS[id];
      const src = text(file);
      assert.equal(src.split(from).length, 2, `${id}: the original text must occur exactly once`);
      writeFileSync(file, src.replace(from, () => to));
      const run = runPlanted(dir);
      if (outcome === "caught") {
        assert.notEqual(run.status, 0, `${id} should be caught`);
        assert.match(run.stdout, new RegExp(`file://[^ ]*orders[.]test[.]mjs:${line}:`), `${id}: the failing assertion is not at line ${line}`);
      } else {
        assert.equal(run.status, 0, `${id} should survive:\n${run.stdout}`);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

test("findings cite real lines, ids run in order, and the summary matches the report", () => {
  const expected = text(EXPECTED);
  const testLines = text(join(PLANTED, "test", "orders.test.mjs")).split("\n");
  const kinds = [...text(join(SKILL_DIR, "references", "patterns.md")).matchAll(/^## \d+\. ([a-z-]+) \[/gm)].map((m) => m[1]);
  const findings = [...expected.matchAll(/^### (VAC-\d{3}) \[(required|recommended)\] (\S+):(\d+) (\S+)\n- Code: `(.+)`$/gm)];
  assert.equal(findings.length, 9);
  findings.forEach((m, i) => {
    assert.equal(m[1], `VAC-${String(i + 1).padStart(3, "0")}`);
    assert.equal(m[3], "test/orders.test.mjs");
    assert.ok(kinds.includes(m[5]), `${m[1]}: "${m[5]}" is not a kind in patterns.md`);
    assert.ok(testLines[Number(m[4]) - 1].includes(m[6]), `${m[1]}: line ${m[4]} does not contain the quoted code`);
  });
  const lines = findings.map((m) => Number(m[4]));
  assert.deepEqual(lines, [...lines].sort((a, b) => a - b));
  const required = findings.filter((m) => m[2] === "required").length;
  const recommended = findings.length - required;
  const verdicts = [...expected.matchAll(/^\| B\d\d \|.*\| (pinned|weak|unpinned) \|$/gm)].map((m) => m[1]);
  const count = (v) => verdicts.filter((x) => x === v).length;
  assert.equal(verdicts.length, 12);
  const summary = `Vacuous: ${count("pinned")} pinned, ${count("weak")} weak, ${count("unpinned")} unpinned of ${verdicts.length} behaviours; ${required} required and ${recommended} recommended findings. Read-only; nothing was run or changed.`;
  assert.ok(expected.trimEnd().endsWith(summary), "the summary line does not match the table and findings");
  const srcLines = text(join(PLANTED, "src", "orders.mjs")).split("\n").length;
  for (const m of expected.matchAll(/\| (src\/orders\.mjs):(\d+) \|/g)) {
    assert.ok(Number(m[2]) <= srcLines, `inventory cites a missing line ${m[2]}`);
  }
});

test("the skill, the README and the expected report agree on finding order, format and kind names", () => {
  const skill = text(join(SKILL_DIR, "SKILL.md"));
  const readme = text(join(ROOT, "README.md"));
  for (const [name, src] of [["SKILL.md", skill], ["README.md", readme]]) {
    assert.ok(!/required first/i.test(src), `${name}: says required findings come first, but findings are in id order`);
    assert.ok(/id order/.test(src), `${name}: must say findings are in id order`);
  }
  const kinds = [...text(join(SKILL_DIR, "references", "patterns.md")).matchAll(/^## \d+\. ([a-z-]+) \[/gm)].map((m) => m[1]);
  const testLines = text(join(PLANTED, "test", "orders.test.mjs")).split("\n");
  for (const [name, src] of [["SKILL.md", skill], ["README.md", readme]]) {
    const m = src.match(/^### (VAC-\d{3}) \[(?:required|recommended)\] (\S+):(\d+) (\S+)\n- Code: (.+)$/m);
    assert.ok(m, `${name}: the finding example needs a heading and a Code line`);
    assert.ok(kinds.includes(m[4]), `${name}: "${m[4]}" is not a kind in patterns.md`);
    if (m[2] === "test/orders.test.mjs" && !m[5].startsWith("<")) {
      const code = m[5].replace(/^`|`$/g, "");
      assert.ok(testLines[Number(m[3]) - 1].includes(code), `${name}: the example cites line ${m[3]}, which does not hold ${code}`);
    }
  }
  assert.ok(/at most one finding per line/i.test(skill), "SKILL.md must say how a line matching two patterns is reported");
  assert.ok(/cited line is/i.test(skill), "SKILL.md must say which line a finding cites");
  const go = text(join(SKILL_DIR, "references", "languages.md")).split(/^## /m).find((x) => x.startsWith("Go"));
  assert.ok(!/^- swallowed-failure:.*testify/m.test(go), "testify assert must not be listed as a swallowed-failure");
});

test("the skill and the expected report use one table, one result format, one Why wording and one scope line", () => {
  const skill = text(join(SKILL_DIR, "SKILL.md"));
  const expected = text(EXPECTED);
  const header = "Id | Behaviour | Source | Tests that reach it | Mutation and result | Verdict";
  assert.ok(skill.includes(header), "SKILL.md must name the table columns");
  assert.ok(expected.includes(`| ${header.replaceAll(" | ", " | ")} |`.replace("| Id", "| Id")) || expected.includes("| Id | Behaviour | Source | Tests that reach it | Mutation and result | Verdict |"));
  assert.ok(/<mutation name>: caught <test file:line/.test(skill) && /<mutation name>: survives, /.test(skill), "SKILL.md must define both result forms");
  const rows = [...expected.matchAll(/^\| B(\d\d) \|.*$/gm)];
  assert.equal(rows.length, 12);
  rows.forEach((m, i) => {
    assert.equal(Number(m[1]), i + 1, "rows are numbered in order");
    for (const id of m[0].matchAll(/\bM(\d\d)[a-z]? [^:|;]+: (?:caught|survives)/g)) {
      assert.equal(Number(id[1]), Number(m[1]), `${id[0]}: a mutation takes its row number`);
    }
  });
  assert.ok(/One row per statement/.test(skill));
  assert.ok(/or the line that holds the fixed date or value/.test(skill));
  const scope = expected.split("\n")[0];
  const sm = scope.match(/^Scope: (\d+) test files? \((.+)\), (\d+) source files? read, (\d+) skipped \(generated, vendored, snapshots\)$/);
  assert.ok(sm, `the scope line does not follow the template: ${scope}`);
  assert.equal(sm[1] === "1" ? "test file" : "test files", scope.match(/test files?/)[0]);
  for (const m of expected.matchAll(/^### VAC-\d{3} \[(required|recommended)\] .+\n- Code: .+\n- (Why [a-z ]+):/gm)) {
    assert.equal(m[2], m[1] === "required" ? "Why it cannot fail" : "Why it is weak");
  }
  assert.ok(/Why it is weak:/.test(skill) && /Why it cannot fail:/.test(skill));
  const mutations = text(join(SKILL_DIR, "references", "mutations.md"));
  assert.ok(!/go-mutesting.*\n.*\n.*Quote: "Every target/.test(mutations), "go-mutesting has no sourced command");
  assert.ok(/Quote: "mutmut run"/.test(mutations));
  const languages = text(join(SKILL_DIR, "references", "languages.md"));
  assert.ok(languages.includes("https://github.com/stretchr/testify"));
  assert.equal([...languages.matchAll(/^- skipped \(node:test/gm)].length, 1);
});

test("inventory rows are in source order with one row per statement, tests cite the call, a skipped body is not scanned, and Not reported has one line per candidate", () => {
  const skill = text(join(SKILL_DIR, "SKILL.md"));
  const expected = text(EXPECTED);
  const source = text(join(PLANTED, "src", "orders.mjs")).split("\n");
  const testLines = text(join(PLANTED, "test", "orders.test.mjs")).split("\n");
  const rows = [...expected.matchAll(/^\| B(\d\d) \| .+? \| src\/orders\.mjs:(\d+) \| (.+?) \| .+ \|$/gm)];
  assert.equal(rows.length, 12);
  const lines = rows.map((m) => Number(m[2]));
  assert.deepEqual(lines, [...lines].sort((a, b) => a - b), "rows must be in source order");
  assert.equal(new Set(lines).size, lines.length, "one row per statement");
  const inventoried = new Set(lines);
  source.forEach((l, i) => {
    if (/await db\.(insert|audit)\(|^\s+return |^\s+if \(/.test(l)) assert.ok(inventoried.has(i + 1), `src/orders.mjs:${i + 1} has an observable outcome but no row`);
  });
  for (const m of rows) {
    if (m[3] === "none") continue;
    for (const c of m[3].split(", ")) {
      const cm = c.match(/^test\/orders\.test\.mjs:(\d+)$/);
      assert.ok(cm, `B${m[1]}: "${c}" is not a test line`);
      assert.ok(/\b(shippingFee|applyCoupon|saveOrder|openOrders)\(/.test(testLines[Number(cm[1]) - 1]), `B${m[1]}: test line ${cm[1]} is not a call into the code under test`);
    }
  }
  assert.ok(/Source lines never decrease/.test(skill));
  assert.ok(/lists the line of the call/.test(skill));
  assert.ok(/does not reach the behaviour on the far side of it/.test(skill));
  assert.ok(/A skipped test is reported once/.test(skill));
  const skipStart = testLines.findIndex((l) => l.startsWith("test.skip(")) + 1;
  let skipEnd = skipStart;
  while (!testLines[skipEnd - 1].startsWith("});")) skipEnd++;
  for (const m of expected.matchAll(/^### VAC-\d{3} \[\w+\] \S+:(\d+) (\S+)/gm)) {
    const n = Number(m[1]);
    if (n > skipStart && n <= skipEnd) assert.fail(`a finding at line ${n} is inside the skipped test`);
  }
  const notReported = expected.split("\nNot reported:\n")[1].split("\n\n")[0].split("\n");
  assert.equal(notReported.length, 2);
  for (const l of notReported) assert.match(l, /^- test\/orders\.test\.mjs:\d+, .+\.$/);
  assert.ok(!expected.includes("Not reported: test/"), "Not reported must list one line per candidate");
});
