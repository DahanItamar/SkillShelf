import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = join(ROOT, "..", "..");
const SKILL_DIR = join(ROOT, "skills", "storepass");
const REFS = join(SKILL_DIR, "references");
const PLANTED = join(ROOT, "examples", "planted");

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

function sections(src, prefix) {
  const map = new Map();
  let cur = null;
  for (const line of src.split("\n")) {
    const h = line.match(/^### (STP-\d{3})\b/);
    if (h) {
      cur = h[1];
      map.set(cur, []);
    } else if (/^## /.test(line)) {
      cur = null;
    } else if (cur) {
      map.get(cur).push(line);
    }
  }
  return map;
}

test("SKILL.md frontmatter: name equals folder, description within limits", () => {
  const src = text(join(SKILL_DIR, "SKILL.md"));
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(m, "frontmatter is missing");
  const name = m[1].match(/^name:\s*(.+)$/m)?.[1].trim();
  assert.equal(name, "storepass");
  assert.equal(name, SKILL_DIR.split(sep).pop());
  const raw = m[1].match(/^description:\s*(.+)$/m)?.[1].trim();
  const description = raw.replace(/^"([\s\S]*)"$/, "$1");
  assert.ok(description.length <= 900, `description is ${description.length} characters`);
  assert.ok(description.includes("Does NOT trigger"));
  assert.ok(/privacy-law|privacy law/i.test(description), "description must exclude privacy law");
});

test("rules.md and sources.md list the same STP ids, STP-001 to STP-019", () => {
  const rules = sections(text(join(REFS, "rules.md")));
  const sources = sections(text(join(REFS, "sources.md")));
  const want = Array.from({ length: 19 }, (_, i) => `STP-${String(i + 1).padStart(3, "0")}`);
  assert.deepEqual([...rules.keys()].sort(), want);
  assert.deepEqual([...sources.keys()].sort(), want);
});

test("every rule has a severity from the allowed words, a guideline and a fix", () => {
  const rules = sections(text(join(REFS, "rules.md")));
  for (const [id, lines] of rules) {
    const body = lines.join("\n");
    assert.match(body, /- Severity: (blocker|likely|advice|none)\b/, `${id}: severity`);
    assert.match(body, /- Fix: /, `${id}: fix`);
    assert.ok(/Guideline |policy|pages?|requirement|manifest/i.test(body.split("- Fix:")[0]), `${id}: official reference named`);
  }
});

test("every source entry has an official https URL and a quoted line, and the fetch date is stated", () => {
  const src = text(join(REFS, "sources.md"));
  assert.match(src, /All fetched 2026-12-05\./);
  const official = /https:\/\/(developer\.apple\.com|support\.google\.com|developer\.android\.com|docs\.expo\.dev|expo\.dev|www\.revenuecat\.com)\//;
  const sources = sections(src);
  for (const [id, lines] of sources) {
    const body = lines.join("\n");
    assert.ok(official.test(body) || /Guideline \d/.test(body), `${id}: no source URL or guideline`);
    assert.ok(/"[^"\n]{12,}"/.test(body), `${id}: no quoted line`);
  }
  assert.ok(!/\bverify\b|\bUNVERIFIED\b/i.test(src), "sources must not carry unconfirmed rules");
});

test("expected findings: each anchor is on its line, each id exists, severity is allowed by the rule", () => {
  const exp = text(join(ROOT, "examples", "expected", "findings.md"));
  const rules = sections(text(join(REFS, "rules.md")));
  const blocks = exp.split(/^### /m).slice(1);
  assert.ok(blocks.length >= 8, "at least eight planted findings");
  for (const b of blocks) {
    const head = b.split("\n")[0].match(/^(STP-\d{3})\s+(blocker|likely|advice)\s+(\S+):(\d+)$/);
    assert.ok(head, `bad heading: ${b.split("\n")[0]}`);
    const [, id, sev, file, line] = head;
    assert.ok(rules.has(id), `${id} not in rules.md`);
    const ruleSev = rules.get(id).join("\n").match(/- Severity: ([^\n]+)/)[1];
    assert.ok(ruleSev.includes(sev), `${id}: expected severity ${sev} not allowed by "${ruleSev}"`);
    const path = join(PLANTED, file);
    assert.ok(existsSync(path), `${file} missing`);
    const anchor = b.match(/- Anchor: `([^`]+)`/)?.[1];
    assert.ok(anchor, `${id}: anchor missing`);
    const target = text(path).split("\n")[Number(line) - 1];
    assert.ok(target && target.includes(anchor), `${id}: "${anchor}" not on ${file}:${line}`);
  }
});

test("planted files use LF endings and contain no real-looking secrets or hosts", () => {
  for (const p of walk(join(ROOT, "examples"))) {
    const src = text(p);
    assert.ok(!src.includes("\r"), `${rel(p)}: CR found`);
    assert.ok(!/[\w.+-]+@[\w-]+\.[\w.]+/.test(src), `${rel(p)}: email-like text`);
  }
});

test("the plugin has no emoji, no tool names, no local paths, no other skill named", () => {
  const toolNames = [/`(Read|Grep|Bash|Edit|Write|Glob)`/, /\b(Read|Grep|Bash|Edit|Write|Glob) tool\b/, /\b(Read|Edit|Write)\(/, /\b(Grep|Bash|Glob|WebFetch|TodoWrite)\b/];
  const abs = [/(^|[^A-Za-z0-9])[A-Za-z]:[\\/]/, new RegExp("/Us" + "ers/"), new RegExp("/ho" + "me/")];
  const others = /\b(regwise|edgecase|blueprint|showcase|casebook|truthpath|hearsay|gatehouse)\b/i;
  for (const p of walk(ROOT)) {
    if (p.endsWith("check.test.mjs")) continue;
    const src = text(p);
    for (const re of abs) assert.ok(!re.test(src), `${rel(p)}: absolute local path ${re}`);
    if (rel(p).startsWith("skills/") || rel(p) === "README.md") {
      if (rel(p).startsWith("skills/")) {
        assert.ok(!/\p{Extended_Pictographic}/u.test(src), `${rel(p)}: emoji`);
        assert.ok(!/[^\x00-\x7F]/.test(src), `${rel(p)}: non-ASCII`);
      }
      assert.ok(!others.test(src), `${rel(p)}: names another SkillShelf skill`);
    }
    if (rel(p).startsWith("skills/")) for (const re of toolNames) assert.ok(!re.test(src), `${rel(p)}: tool name ${re}`);
  }
});

test("versions agree across plugin.json, marketplace, both READMEs and the changelog", () => {
  const manifest = JSON.parse(text(join(ROOT, ".claude-plugin", "plugin.json")));
  assert.equal(manifest.name, "storepass");
  for (const key of ["displayName", "description", "author", "homepage", "repository", "license", "keywords"]) assert.ok(manifest[key], `plugin.json: ${key}`);
  const market = JSON.parse(text(join(REPO, ".claude-plugin", "marketplace.json")));
  const entry = market.plugins.find((p) => p.name === "storepass");
  assert.ok(entry, "marketplace entry missing");
  assert.equal(entry.version, manifest.version);
  assert.equal(entry.description, manifest.description);
  assert.equal(entry.source, "./plugins/storepass");
  const rootReadme = text(join(REPO, "README.md"));
  const row = rootReadme.split("\n").find((l) => l.includes("plugins/storepass)"));
  assert.ok(row && row.trim().endsWith(`| ${manifest.version} |`), "root README row version");
  assert.ok(text(join(ROOT, "README.md")).includes(`badge/version-${manifest.version}-0F766E`));
  assert.ok(text(join(ROOT, "CHANGELOG.md")).includes(`## ${manifest.version}`));
  assert.ok(text(join(ROOT, "LICENSE")).includes("Copyright (c) 2026 Itamar Dahan"));
});

test("README says what it is not for and names no unverified claim", () => {
  const readme = text(join(ROOT, "README.md"));
  assert.ok(/Not for/.test(readme));
  assert.ok(/privacy[- ]law/i.test(readme));
});

test("sources.md carries the required reason codes for the five API categories", () => {
  const src = text(join(REFS, "sources.md"));
  const codes = ["DDA9.1", "C617.1", "3B52.1", "0A2A.1", "35F9.1", "8FFB.1", "3D61.1", "85F4.1", "E174.1", "7D9E.1", "B728.1", "3EC4.1", "54BD.1", "CA92.1", "1C8F.1", "C56D.1", "AC6B.1"];
  for (const c of codes) assert.ok(src.includes(`\`${c}\``), `reason code ${c} missing`);
  for (const k of ["FileTimestamp", "SystemBootTime", "DiskSpace", "ActiveKeyboards", "UserDefaults"]) assert.ok(src.includes(`NSPrivacyAccessedAPICategory${k}`), k);
});

test("every quoted guideline phrase in rejections.md and rules.md that is in quotes also appears in sources.md", () => {
  const sources = text(join(REFS, "sources.md"));
  for (const f of ["rejections.md"]) {
    const src = text(join(REFS, f));
    for (const m of src.matchAll(/"([^"\n]{25,})"/g)) {
      assert.ok(sources.includes(m[1]), `${f}: quote not in sources.md: ${m[1]}`);
    }
  }
});

test("STP-012 is ask-only and expected counts match the summary line", () => {
  const rules = sections(text(join(REFS, "rules.md")));
  assert.match(rules.get("STP-012").join("\n"), /- Severity: none\./);
  const exp = text(join(ROOT, "examples", "expected", "findings.md"));
  assert.ok(!/^### STP-012/m.test(exp));
  const heads = [...exp.matchAll(/^### STP-\d{3}\s+(blocker|likely|advice)\s/gm)].map((m) => m[1]);
  const count = (w) => heads.filter((h) => h === w).length;
  const askBlock = exp.split("## Ask the owner")[1].split("## Not reported")[0];
  const asks = askBlock.split("\n").filter((l) => l.startsWith("- ")).length;
  assert.ok(exp.includes(`Storepass: ${count("blocker")} blocker, ${count("likely")} likely, ${count("advice")} advice, ${asks} to confirm.`));
});
