import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = join(ROOT, "..", "..");
const SKILL_DIR = join(ROOT, "skills", "dropoff");
const REFS = join(SKILL_DIR, "references");
const PLANTED = join(ROOT, "examples", "planted");
const EXPECTED = join(ROOT, "examples", "expected", "findings.md");

const text = (p) => readFileSync(p, "utf8");
const rel = (p) => relative(ROOT, p).split(sep).join("/");
const IDS = Array.from({ length: 19 }, (_, i) => `DRP-${String(i + 1).padStart(3, "0")}`);
const GATES = ["account creation", "email verification", "tour", "mandatory profile", "permission prompt", "paywall", "rating prompt", "other"];
const HOSTS = [
  "www.nngroup.com",
  "baymard.com",
  "web.dev",
  "www.w3.org",
  "cheatsheetseries.owasp.org",
  "design-system.service.gov.uk",
  "developer.apple.com",
  "developer.android.com",
  "www.rfc-editor.org",
  "developers.google.com",
  "developer.mozilla.org",
  "react.dev",
  "pages.nist.gov",
];

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out.sort();
}

function sections(src) {
  const map = new Map();
  let cur = null;
  for (const line of src.split("\n")) {
    const h = line.match(/^### (DRP-\d{3})\s+(.+)$/);
    if (h) {
      cur = h[1];
      map.set(cur, { title: h[2].trim(), lines: [] });
    } else if (/^## /.test(line)) {
      cur = null;
    } else if (cur) {
      map.get(cur).lines.push(line);
    }
  }
  return map;
}

function expectedBlocks(exp) {
  const body = exp.split("\n## Findings\n")[1].split("\n## Ask the owner")[0];
  return body.split(/^### /m).slice(1).map((b) => {
    const head = b.split("\n")[0].match(/^(DRP-\d{3})  (required|recommended)  (\S+):(\d+)$/);
    assert.ok(head, `bad heading: ${b.split("\n")[0]}`);
    return { id: head[1], sev: head[2], file: head[3], line: Number(head[4]), body: b };
  });
}

const TAGS = ["web", "ios", "android", "mobile", "any"];
const COVERS = {
  web: ["web", "any"],
  ios: ["ios", "mobile", "any"],
  android: ["android", "mobile", "any"],
  mobile: ["ios", "android", "mobile", "any"],
};
const SOURCE_LINE = /^- (https:\/\/\S+) \| (?:feed (https:\/\/\S+) \| )?reach ([a-z]+(?:, [a-z]+)*) \| fetched (\d{4}-\d{2}-\d{2}) \| "(.+)"$/;

function sourceLines(id) {
  const src = sections(text(join(REFS, "sources.md")));
  return src.get(id).lines.filter((l) => l.startsWith("- https")).map((l) => {
    const m = l.match(SOURCE_LINE);
    assert.ok(m, `${id}: bad source line: ${l.slice(0, 80)}`);
    return { url: m[1], reach: m[3].split(", "), quote: m[5] };
  });
}

function platformOf(exp) {
  const m = exp.match(/^Platform: (web|ios|android|mobile)\.$/m);
  assert.ok(m, "Platform line missing");
  return m[1];
}

function askRules() {
  const out = [];
  for (const [id, { lines }] of sections(text(join(REFS, "rules.md")))) if (lines.some((l) => l.startsWith("- Ask: "))) out.push(id);
  return out;
}

function evidenceSpec(id) {
  const lines = sections(text(join(REFS, "rules.md"))).get(id).lines;
  const m = lines.join("\n").match(/^- Evidence lines: (.+)$/m);
  assert.ok(m, `${id}: Evidence lines entry missing`);
  return m[1].split("; ").map((n) => n.trim());
}

function byPathThenLine(a, b) {
  return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1];
}

function fitsSpec(names, keys) {
  if (names.length === 0) return keys.length === 0;
  const [head, ...rest] = names;
  const many = head.endsWith("+");
  if (head.endsWith("?") && fitsSpec(rest, keys)) return true;
  const sizes = many ? keys.map((_, i) => i + 1) : [1];
  for (const n of sizes) {
    if (n > keys.length) continue;
    const chunk = keys.slice(0, n);
    if (many && JSON.stringify([...chunk].sort(byPathThenLine)) !== JSON.stringify(chunk)) continue;
    if (fitsSpec(rest, keys.slice(n))) return true;
  }
  return false;
}

const PAIR = /`([^`\s:]+):(\d+)` \(`([^`]+)`\)/g;

function lineOf(file, n) {
  const path = join(PLANTED, file);
  assert.ok(existsSync(path), `${file} missing`);
  return text(path).split("\n")[n - 1];
}

function pathMap(exp) {
  const block = exp.split("## Path map")[1].split("## Findings")[0];
  const rows = block.split("\n").filter((l) => /^\| \d+ \|/.test(l)).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));
  return { rows, counts: block.match(/^Counts: (\d+) steps, (\d+) required fields, (\d+) gates before first value\./m) };
}

test("SKILL.md frontmatter: name equals folder, description within limits and names its boundaries", () => {
  const src = text(join(SKILL_DIR, "SKILL.md"));
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(m, "frontmatter is missing");
  const name = m[1].match(/^name:\s*(.+)$/m)?.[1].trim();
  assert.equal(name, "dropoff");
  assert.equal(name, SKILL_DIR.split(sep).pop());
  const raw = m[1].match(/^description:\s*(.+)$/m)?.[1].trim();
  const description = raw.replace(/^"([\s\S]*)"$/, "$1");
  assert.ok(description.length <= 900, `description is ${description.length} characters`);
  assert.ok(description.includes("Does NOT trigger"));
  for (const w of ["visual polish", "empty or error states", "legal consent", "marketing copy", "analytics setup"]) {
    assert.ok(description.includes(w), `description must exclude ${w}`);
  }
  for (const w of ["sign-up", "login", "onboarding", "users sign up but do not come back", "drop off"]) {
    assert.ok(description.includes(w), `description must trigger on ${w}`);
  }
});

test("rules.md and sources.md list DRP-001 to DRP-019, in order, with the same titles", () => {
  const rules = sections(text(join(REFS, "rules.md")));
  const sources = sections(text(join(REFS, "sources.md")));
  assert.deepEqual([...rules.keys()], IDS);
  assert.deepEqual([...sources.keys()], IDS);
  for (const id of IDS) assert.equal(rules.get(id).title, sources.get(id).title, `${id}: title differs`);
});

test("every rule has applies, read, fails-when, a severity of required or recommended, and a fix", () => {
  const rules = sections(text(join(REFS, "rules.md")));
  for (const [id, { lines }] of rules) {
    const body = lines.join("\n");
    assert.match(body, /^- Applies: /m, `${id}: applies`);
    assert.match(body, /^- Read: /m, `${id}: read`);
    assert.match(body, /^- Fails when: /m, `${id}: fails when`);
    assert.match(body, /^- Severity: (required|recommended)\b/m, `${id}: severity`);
    assert.match(body, /^- Fix: /m, `${id}: fix`);
  }
  const header = text(join(REFS, "rules.md")).split("## Account and sign-up form")[0];
  assert.ok(header.includes("**required**") && header.includes("**recommended**"));
});

test("every source line has an official URL, a reach tag, a fetch date and a quote; Apple lines name the content feed", () => {
  const src = text(join(REFS, "sources.md"));
  assert.match(src, /All fetched 2026-12-05\./);
  const sources = sections(src);
  let total = 0;
  for (const [id, { lines }] of sources) {
    const bullets = lines.filter((l) => l.startsWith("- "));
    assert.ok(bullets.length >= 1, `${id}: no source line`);
    for (const b of bullets) {
      total += 1;
      const m = b.match(SOURCE_LINE);
      assert.ok(m, `${id}: bad source line: ${b.slice(0, 80)}`);
      const [, url, feed, reach, date, quote] = m;
      for (const t of reach.split(", ")) assert.ok(TAGS.includes(t), `${id}: unknown reach tag ${t}`);
      assert.ok(HOSTS.includes(new URL(url).host), `${id}: host not allowed: ${url}`);
      assert.equal(date, "2026-12-05");
      assert.ok(quote.length >= 12, `${id}: quote too short`);
      assert.ok(!/[^\x00-\x7F]/.test(quote), `${id}: non-ASCII in quote`);
      assert.ok(!/ [:;,.!?](\s|$)/.test(quote), `${id}: space before punctuation in quote, a page-text artefact: ${quote.slice(0, 60)}`);
      if (new URL(url).host === "developer.apple.com") {
        assert.ok(feed && feed.startsWith("https://developer.apple.com/tutorials/data/design/human-interface-guidelines/"), `${id}: Apple line needs the feed URL`);
      } else {
        assert.ok(!feed, `${id}: feed URL on a non-Apple line`);
      }
    }
  }
  assert.ok(total >= IDS.length);
  assert.ok(!/\bverify\b|\bUNVERIFIED\b|\bTODO\b/i.test(src.split("## Looked for and dropped")[0]), "sources must not carry unconfirmed rules");
  assert.ok(src.includes("## Looked for and dropped"));
  assert.match(src, /reach (web|ios|android|mobile|any)/);
  for (const id of IDS) assert.ok(sourceLines(id).length >= 1, `${id}: no source line`);
});

test("expected findings: ids exist, severity matches the rule, anchors sit on their lines, order is required first then by id", () => {
  const exp = text(EXPECTED);
  const rules = sections(text(join(REFS, "rules.md")));
  const blocks = expectedBlocks(exp);
  assert.ok(blocks.length >= 8, "at least eight planted findings");
  const seen = new Set();
  for (const b of blocks) {
    assert.ok(rules.has(b.id), `${b.id} not in rules.md`);
    assert.ok(!seen.has(b.id), `${b.id} has two blocks`);
    seen.add(b.id);
    const sevLine = rules.get(b.id).lines.join("\n").match(/^- Severity: (.+)$/m)[1];
    const allowed = new Set([sevLine.match(/^(required|recommended)\b/)[1]]);
    for (const w of sevLine.matchAll(/\b(required|recommended) when\b/g)) allowed.add(w[1]);
    assert.ok(allowed.has(b.sev), `${b.id}: severity ${b.sev} but the rule allows ${[...allowed].join(" or ")}`);
    const anchor = b.body.match(/^- Anchor: `([^`]+)`$/m)?.[1];
    assert.ok(anchor, `${b.id}: anchor missing`);
    const target = lineOf(b.file, b.line);
    assert.ok(target && target.includes(anchor), `${b.id}: "${anchor}" not on ${b.file}:${b.line}`);
    const pairs = [...b.body.matchAll(PAIR)];
    assert.ok(pairs.length >= 1, `${b.id}: no evidence pairs`);
    assert.equal(`${pairs[0][1]}:${pairs[0][2]}`, `${b.file}:${b.line}`, `${b.id}: first evidence is not the heading`);
    assert.equal(pairs[0][3], anchor, `${b.id}: first evidence anchor differs from Anchor`);
    const evLine = b.body.split("\n").find((l) => l.startsWith("- Evidence: "));
    assert.ok(evLine, `${b.id}: evidence line`);
    const evPairs = [...evLine.matchAll(PAIR)];
    const keys = evPairs.map((x) => [x[1], Number(x[2])]);
    assert.ok(fitsSpec(evidenceSpec(b.id), keys), `${b.id}: evidence does not follow the rule's Evidence lines (${evidenceSpec(b.id).join("; ")}), with each + name sorted by file path then line`);
    assert.equal(`${evPairs[0][1]}:${evPairs[0][2]}`, `${b.file}:${b.line}`, `${b.id}: first evidence is not the heading`);
    assert.ok(b.body.includes(`- Source: sources.md#${b.id}\n`), `${b.id}: source line`);
    assert.match(b.body, /^- Fix: /m, `${b.id}: fix`);
    assert.match(b.body, /^- Why: /m, `${b.id}: why`);
  }
  const order = blocks.map((b) => [b.sev === "required" ? 0 : 1, b.id]);
  assert.deepEqual(order, [...order].sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1])), "required first, then by id");
});

test("every file:line citation in the expected report holds its quoted code", () => {
  const exp = text(EXPECTED);
  const pairs = [...exp.matchAll(PAIR)];
  assert.ok(pairs.length >= 40, `only ${pairs.length} citations`);
  for (const [, file, line, anchor] of pairs) {
    const target = lineOf(file, Number(line));
    assert.ok(target && target.includes(anchor), `${file}:${line} does not contain ${anchor}`);
  }
});

test("each finding's quote is copied from a source line of its rule whose reach covers the report's platform", () => {
  const exp = text(EXPECTED);
  const platform = platformOf(exp);
  const covers = COVERS[platform];
  for (const b of expectedBlocks(exp)) {
    const q = b.body.match(/Quote: "([^"\n]+(?:"[^"\n]*)*)"\n/)?.[1] ?? b.body.match(/Quote: "(.+)"$/m)?.[1];
    assert.ok(q, `${b.id}: quote missing`);
    const lines = sourceLines(b.id);
    const hit = lines.filter((l) => l.quote.includes(q));
    assert.ok(hit.length >= 1, `${b.id}: quote not in its sources entry: ${q}`);
    assert.ok(hit.some((l) => l.reach.some((t) => covers.includes(t))), `${b.id}: quote is from a source that does not reach ${platform}: ${q}`);
  }
  const notReported = exp.split("## Not reported")[1];
  for (const id of IDS) {
    const covered = sourceLines(id).some((l) => l.reach.some((t) => covers.includes(t)));
    if (!covered) {
      assert.ok(!expectedBlocks(exp).some((b) => b.id === id), `${id}: reported with no source that reaches ${platform}`);
      assert.ok(new RegExp(`${id}[^\\n]*not checked on ${platform}`).test(notReported), `${id}: must be listed as not checked on ${platform}`);
    }
  }
  assert.ok(/DRP-014 theme step[^\n]*not checked on web/.test(notReported), "DRP-014 theme step must be not checked on web");
  assert.ok(/DRP-016 refresh[^\n]*not checked on web/.test(notReported), "DRP-016 refresh must be not checked on web");
  assert.ok(/DRP-013 tour re-shown on a later launch[^\n]*not checked on web/.test(notReported), "DRP-013 re-shown tour must be not checked on web");
  assert.ok(!sourceLines("DRP-013").some((l) => l.reach.includes("web") && /again|subsequent|re-?show/i.test(l.quote)), "a web line for DRP-013 speaks of a tour shown again");
  assert.ok(!/again|later launch|subsequent/i.test(expectedBlocks(exp).find((b) => b.id === "DRP-013").body.split("\n").find((l) => l.startsWith("- Why: ")).split(" Reach: ")[0]), "DRP-013 Why must not cover a re-shown tour on web");
  assert.ok(!/theme/.test(expectedBlocks(exp).find((b) => b.id === "DRP-014").body.split("\n").find((l) => l.startsWith("- Why: ")).split(" Reach: ")[0]), "DRP-014 Why must not cover the theme step on web");
  assert.ok(!/refresh/.test(expectedBlocks(exp).find((b) => b.id === "DRP-016").body.split("\n").find((l) => l.startsWith("- Why: ")).split(" Reach: ")[0]), "DRP-016 Why must not cover refresh on web");
});

test("web quotes the rules rely on come from web-reaching source lines", () => {
  const web = (id, q) => assert.ok(sourceLines(id).some((l) => l.quote.includes(q) && l.reach.includes("web")), `${id}: web line missing for ${q}`);
  web("DRP-001", "Wherever possible you should avoid gating features behind login.");
  web("DRP-012", "Never ask on page load or without user interaction");
  web("DRP-013", "Users want to start using the product right away.");
  web("DRP-014", "Collect additional user data (such as name and address) only when you need to, and when the user sees a clear benefit from providing that data.");
  web("DRP-016", "Although browsers have a back button, some sites break when you use it");
  web("DRP-018", "never show a popup before users can glean value from your website or application");
  for (const id of IDS) assert.ok(sourceLines(id).some((l) => l.reach.some((t) => COVERS.web.includes(t))), `${id}: no web-reaching source`);
});

test("platform rule is written in rules.md, templates.md and SKILL.md", () => {
  assert.ok(text(join(REFS, "rules.md")).includes("A finding quotes only a source line whose reach covers the project's platform."));
  assert.ok(text(join(REFS, "templates.md")).includes("The quote must come from a source line whose `reach` covers the project's platform."));
  assert.ok(text(join(SKILL_DIR, "SKILL.md")).includes("Quote only a `references/sources.md` line whose `reach` tag covers it."));
  assert.ok(text(EXPECTED).includes("Every quote comes from a source line whose reach covers the platform above."));
  assert.ok(text(join(REFS, "templates.md")).includes("`Platform: <web, ios, android or mobile>`"));
});

test("path map: counts, gates and required fields agree with the rows, the summary and the planted code", () => {
  const exp = text(EXPECTED);
  const { rows, counts } = pathMap(exp);
  assert.ok(counts, "counts line missing");
  assert.ok(rows.length >= 2);
  rows.forEach((r, i) => assert.equal(Number(r[0]), i + 1, "row numbers run from 1"));
  let fields = 0;
  let gates = 0;
  for (const r of rows) {
    const inputs = r[3];
    if (inputs !== "-") {
      const m = inputs.match(/^(\d+): (.+)$/);
      assert.ok(m, `bad required inputs cell: ${inputs}`);
      assert.equal(m[2].split(", ").length, Number(m[1]), `row ${r[0]}: named inputs differ from the count`);
      fields += Number(m[1]);
    }
    if (r[4] !== "-") {
      for (const g of r[4].split("; ")) {
        assert.ok(GATES.some((k) => g === k || g.startsWith(`${k} (`)), `row ${r[0]}: unknown gate ${g}`);
        gates += 1;
      }
    }
  }
  assert.deepEqual([Number(counts[1]), Number(counts[2]), Number(counts[3])], [rows.length, fields, gates]);
  const summary = exp.match(/^Dropoff: (\d+) required, (\d+) recommended, (\d+) to confirm\. Path: (\d+) steps, (\d+) required fields, (\d+) gates before first value\./m);
  assert.ok(summary, "summary line missing");
  assert.deepEqual([4, 5, 6].map((i) => Number(summary[i])), [rows.length, fields, gates]);
  const blocks = expectedBlocks(exp);
  assert.equal(Number(summary[1]), blocks.filter((b) => b.sev === "required").length);
  assert.equal(Number(summary[2]), blocks.filter((b) => b.sev === "recommended").length);
  const ask = exp.split("## Ask the owner")[1].split("## Not reported")[0].split("\n").filter((l) => l.startsWith("- "));
  assert.equal(Number(summary[3]), ask.length);
  const rules = sections(text(join(REFS, "rules.md")));
  const askIds = [];
  for (const l of ask) {
    const id = l.match(/^- (DRP-\d{3}): /)?.[1];
    assert.ok(id && rules.has(id), `ask line without a rule id: ${l}`);
    assert.match(rules.get(id).lines.join("\n"), /^- Ask: /m, `${id}: rule has no Ask line`);
    askIds.push(id);
  }
  assert.deepEqual(askIds, [...askIds].sort(), "Ask lines run by id");
  assert.deepEqual(askIds, askRules(), "every rule with an Ask line prints it here, since each one has a finding or cannot be read from the code");
  assert.equal(Number(summary[3]), 8);
  const code = (f) => text(join(PLANTED, "src", f));
  const requiredAttrs = (code("pages/SignUp.tsx").match(/\brequired\b/g) ?? []).length + (code("pages/Setup.tsx").match(/\brequired\b/g) ?? []).length;
  assert.equal(requiredAttrs, fields, "required attributes in SignUp and Setup differ from the path map");
  const slides = code("pages/Welcome.tsx").split("const slides = [")[1].split("];")[0].split("\n").filter((l) => /^\s+"/.test(l)).length;
  assert.ok(exp.includes(`Product tour, ${slides} slides`), `tour slide count is ${slides}`);
  assert.equal(walk(PLANTED).length, Number(exp.match(/- (\d+) files read\./)[1]));
});

test("planted app: LF endings, no comments, no emails, no secrets, one file per route", () => {
  for (const p of walk(join(ROOT, "examples"))) {
    const src = text(p);
    assert.ok(!src.includes("\r"), `${rel(p)}: CR found`);
    assert.ok(!/[\w.+-]+@[\w-]+\.[\w.]+/.test(src), `${rel(p)}: email-like text`);
  }
  for (const p of walk(PLANTED)) {
    if (!/\.(tsx?|jsx?)$/.test(p)) continue;
    const src = text(p);
    assert.ok(!/(^|[^:"'`])\/\/|\/\*/.test(src.replace(/https?:\/\/\S+/g, "")), `${rel(p)}: comment in code`);
    assert.ok(!/(api[_-]?key|secret|token)\s*[:=]\s*["'][A-Za-z0-9]{12,}/i.test(src), `${rel(p)}: secret-like value`);
  }
  const app = text(join(PLANTED, "src", "App.tsx"));
  for (const route of ["/", "/signup", "/login", "/verify", "/welcome", "/setup", "/app"]) assert.ok(app.includes(`path="${route}"`), `route ${route}`);
});

test("the plugin has no emoji, no tool names, no local paths, no other skill named", () => {
  const toolNames = [/`(Read|Grep|Bash|Edit|Write|Glob)`/, /\b(Read|Grep|Bash|Edit|Write|Glob) tool\b/, /\b(Read|Edit|Write)\(/, /\b(Grep|Bash|Glob|WebFetch|TodoWrite)\b/];
  const abs = [/(^|[^A-Za-z0-9])[A-Za-z]:[\\/]/, new RegExp("/Us" + "ers/"), new RegExp("/ho" + "me/")];
  const others = /\b(regwise|edgecase|blueprint|showcase|casebook|truthpath|hearsay|gatehouse|storepass|vacuous|extant)\b/i;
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
  assert.equal(manifest.name, "dropoff");
  for (const key of ["displayName", "description", "author", "homepage", "repository", "license", "keywords"]) assert.ok(manifest[key], `plugin.json: ${key}`);
  const market = JSON.parse(text(join(REPO, ".claude-plugin", "marketplace.json")));
  const entry = market.plugins.find((p) => p.name === "dropoff");
  assert.ok(entry, "marketplace entry missing");
  assert.equal(entry.version, manifest.version);
  assert.equal(entry.description, manifest.description);
  assert.equal(entry.source, "./plugins/dropoff");
  const rootReadme = text(join(REPO, "README.md"));
  const row = rootReadme.split("\n").find((l) => l.includes("plugins/dropoff)"));
  assert.ok(row && row.trim().endsWith(`| ${manifest.version} |`), "root README row version");
  const badge = rootReadme.match(/badge\/skills-(\d+)-/);
  assert.equal(Number(badge[1]), market.plugins.length, "root README skills badge");
  assert.ok(rootReadme.includes("plugins/dropoff/skills/dropoff"), "copy-folders table row");
  assert.ok(/\/plugin install edgecase@skillshelf[^\n]*dropoff/.test(rootReadme), "install comment lists dropoff");
  assert.ok(text(join(ROOT, "README.md")).includes(`badge/version-${manifest.version}-0F766E`));
  assert.ok(text(join(ROOT, "CHANGELOG.md")).includes(`## ${manifest.version}`));
  assert.ok(text(join(ROOT, "LICENSE")).includes("Copyright (c) 2026 Itamar Dahan"));
});

test("README, skill and templates state the same boundaries, counts, gates and example", () => {
  const readme = text(join(ROOT, "README.md"));
  const skill = text(join(SKILL_DIR, "SKILL.md"));
  const templates = text(join(REFS, "templates.md"));
  const rules = sections(text(join(REFS, "rules.md")));
  assert.ok(/\*\*Not for:\*\*/.test(readme) && /Not for: /.test(skill));
  for (const w of ["legal consent", "marketing copy", "analytics setup"]) {
    assert.ok(readme.includes(w) && skill.includes(w), `${w} missing from README or SKILL`);
  }
  assert.ok(skill.includes("19 rules (DRP-001 to DRP-019)"));
  assert.ok(readme.includes("DRP-001 to DRP-019"));
  for (const id of IDS) {
    const row = readme.split("\n").find((l) => l.startsWith(`| ${id} | `));
    assert.ok(row, `${id}: README table row`);
    assert.ok(row.includes(`| ${rules.get(id).title} |`), `${id}: README title differs from rules.md`);
  }
  const required = [...rules.values()].filter((r) => /^- Severity: required\b/m.test(r.lines.join("\n"))).length;
  const words = { 4: "Four" };
  assert.ok(readme.includes(`${words[required]} rules are **required**`), "README required count");
  for (const g of GATES) assert.ok(templates.includes(`\`${g}`), `templates missing gate ${g}`);
  assert.ok(templates.includes("Counts: <s> steps, <f> required fields, <g> gates before first value."));
  assert.ok(templates.includes("`Dropoff: <r> required, <c> recommended, <o> to confirm. Path: <s> steps, <f> required fields, <g> gates before first value."));
  const exp = text(EXPECTED);
  const fenced = readme.split("## A finding")[1].split("```text\n")[1].split("```")[0].trim();
  const block = expectedBlocks(exp).find((b) => b.id === "DRP-007").body.trim();
  assert.equal(fenced, `### ${block}`);
  const tplBlock = templates.split("### Finding block")[1].split("```text\n")[1].split("```")[0].trim();
  assert.equal(tplBlock, `### ${block}`);
  assert.ok(readme.includes("19 findings on 7 steps, 11 required fields and 7 gates"));
  assert.ok(readme.includes("Eight questions only the owner can answer"));
});

test("claims that carry a quote in sources.md are the ones the rules rely on", () => {
  const src = text(join(REFS, "sources.md"));
  const need = [
    "People often abandon apps when they're forced to sign in before they can do anything useful.",
    "In a blocking loop, the user cannot use the service until they've confirmed their email address.",
    "There should be no password composition rules limiting the type of characters permitted.",
    "Allow users to paste into the username, password, and MFA fields.",
    "or users are prevented from copy and paste operations (as they may rely on standalone/external third party password managers), then the page would fail this criterion unless an alternative is provided.",
    "The purpose of each input field collecting information about the user can be programmatically determined when:",
    "A client SHOULD detect and intervene in cyclical redirections",
    "If a user accidentally backs out of an extensive form, requiring them to re-enter exhaustive information can lead to high abandonment rates.",
    "Ask for a permission in context, when the user starts to interact with the feature that requires it.",
    "Prefer letting people experience your app or game before prompting them for ratings or purchases.",
  ];
  for (const q of need) assert.ok(src.includes(q), `missing quote: ${q}`);
  const rules = text(join(REFS, "rules.md"));
  assert.ok(/no page gave a limit|no page gives a limit/i.test(rules + text(join(REFS, "sources.md")) + text(join(ROOT, "README.md"))));
});

test("rules with a Reach line: the expected report copies it, README counts them, and the limits are stated", () => {
  const rules = sections(text(join(REFS, "rules.md")));
  const reach = new Map();
  for (const [id, { lines }] of rules) {
    const m = lines.join("\n").match(/^- Reach: (.+)$/m);
    if (m) reach.set(id, m[1]);
  }
  assert.deepEqual([...reach.keys()], ["DRP-001", "DRP-002", "DRP-012", "DRP-013", "DRP-014", "DRP-016", "DRP-017", "DRP-018"]);
  for (const b of expectedBlocks(text(EXPECTED))) {
    if (reach.has(b.id)) assert.ok(b.body.includes(`Reach: ${reach.get(b.id)} Quote: "`), `${b.id}: Reach not copied before the quote`);
    else assert.ok(!/Reach: /.test(b.body), `${b.id}: Reach on a rule without one`);
  }
  assert.ok(text(join(ROOT, "README.md")).includes("Eight rules carry a `Reach:` line"));
  assert.match(reach.get("DRP-016"), /GOV\.UK back link page covers losing progress when a web user goes back/);
  assert.match(reach.get("DRP-016"), /No fetched page covers a refresh on the web/);
  assert.match(reach.get("DRP-017"), /does not cover redirects made by client-side router code/);
  assert.match(reach.get("DRP-002"), /government teams that build online services/);
  assert.match(reach.get("DRP-014"), /mobile apps/);
  assert.match(reach.get("DRP-013"), /mobile apps/);
  const src = sections(text(join(REFS, "sources.md")));
  const body = (id) => src.get(id).lines.join("\n");
  assert.ok(body("DRP-002").includes("This guidance is for government teams that build online services."));
  assert.ok(body("DRP-012").includes("Never ask on page load or without user interaction"));
  assert.ok(body("DRP-017").includes("The 3xx (Redirection) class of status code"));
  assert.ok(body("DRP-018").includes("never show a popup before users can glean value"));
  assert.ok(body("DRP-016").includes("https://design-system.service.gov.uk/components/back-link/"), "DRP-016 rests on the GOV.UK back link page on the web");
  assert.ok(!/no such page|no web page/i.test(text(join(REFS, "sources.md"))), "sources.md must not claim that no such page exists");
  assert.ok(!/pixiv/.test(text(join(REFS, "sources.md")).split("## Looked for and dropped")[0]), "an unused case study is cited");
  assert.ok(!/baymard/.test(body("DRP-003")), "DRP-003 cites a source its text does not use");
  const rulesText = text(join(REFS, "rules.md"));
  assert.ok(!/baymard/i.test(sections(rulesText).get("DRP-003").lines.join("\n")));
});

test("the rules that depend on the first value are exactly the ones whose text names it, and every doc lists the same ones", () => {
  const rulesText = text(join(REFS, "rules.md"));
  const listed = rulesText.match(/Rules that depend on the first value[^:]*: ([^.]+)\./)[1].split(", ").map((x) => x.trim());
  const found = [];
  for (const [id, { lines }] of sections(rulesText)) {
    const body = lines.filter((l) => /^- (Applies|Fails when|Ask): /.test(l)).join("\n").replace(/first-value/g, "first value");
    if (/first value/.test(body)) found.push(id);
  }
  assert.deepEqual(listed, found);
  assert.ok(text(join(REFS, "templates.md")).includes(`(${listed.join(", ")})`));
});

test("templates define the heading line and the first-value row, and agree with the expected report", () => {
  const templates = text(join(REFS, "templates.md"));
  assert.ok(templates.includes("The heading carries the first evidence line, and `Anchor` is that line's quoted code."));
  assert.ok(templates.includes("in the order the rule's `Evidence lines` entry in `rules.md` names"));
  assert.ok(!/Sort the evidence by file path/.test(templates));
  assert.ok(templates.includes("The last row is always the first-value action, with its own row even when it happens on the first screen the user reaches"));
  const { rows } = pathMap(text(EXPECTED));
  assert.equal(rows[rows.length - 1][4], "-");
  assert.ok(/first value/i.test(rows[rows.length - 1][1]));
  const row1 = templates.match(/^\| 1 \| ([^|]+) \|/m)[1].trim();
  assert.equal(row1, rows[0][1]);
  assert.ok(!/the only action/i.test(templates + text(EXPECTED)));
});

test("planted fixture truth: setup enforces its required fields, and email confirmation can complete", () => {
  const setup = text(join(PLANTED, "src", "pages", "Setup.tsx"));
  assert.equal((setup.match(/<select required /g) ?? []).length, 3);
  assert.ok(/<button disabled=\{\[!role, !teamSize, !theme\]\[step\]\}/.test(setup), "setup button must be disabled until the step's answer exists");
  const verify = text(join(PLANTED, "src", "pages", "VerifyEmail.tsx"));
  assert.ok(verify.includes('fetch("/api/session")') && /writeSession\(latest\)/.test(verify), "confirmation check must refresh the stored session");
  const expected = text(EXPECTED);
  assert.ok(expected.includes("because the button stays disabled until each is chosen"));
});

test("DRP-005 names the username token and WCAG level; severity wording matches the sources", () => {
  const rules = sections(text(join(REFS, "rules.md")));
  const r5 = rules.get("DRP-005").lines.join("\n");
  for (const t of ["`username`", "`organization`", "`bday`", "`name`", "`given-name`", "`family-name`", "Level AA"]) assert.ok(r5.includes(t), `DRP-005 lacks ${t}`);
  const src = sections(text(join(REFS, "sources.md")));
  const s5 = src.get("DRP-005").lines.join("\n");
  for (const q of ["username - A username", "name - Full name", "given-name - Given name", "family-name - Family name", "organization - Company name", "bday - Birthday", "(Level AA)"]) assert.ok(s5.includes(q), `DRP-005 sources lack ${q}`);
  assert.match(rules.get("DRP-007").lines.join("\n"), /Understanding document for 3\.3\.8, which explains the criterion rather than being the criterion/);
  assert.ok(src.get("DRP-007").lines.join("\n").includes("copy and paste to reduce the cognitive burden of re-typing."));
  assert.ok(src.get("DRP-007").lines.join("\n").includes("pages.nist.gov") && src.get("DRP-008").lines.join("\n").includes("SHALL NOT impose other composition rules"));
  assert.match(rules.get("DRP-008").lines.join("\n"), /NIST SP 800-63B says verifiers SHALL NOT impose other composition rules/);
  assert.match(rules.get("DRP-017").lines.join("\n"), /not a requirement on router code/);
});

test("README and skill agree on the first value and the store-review boundary", () => {
  const readme = text(join(ROOT, "README.md"));
  const skill = text(join(SKILL_DIR, "SKILL.md"));
  assert.ok(!/It does not guess/.test(readme), "README contradicts the assume-and-ask step");
  assert.ok(readme.includes("`/dropoff first value: a user creates their first task`"));
  assert.ok(readme.includes("app store submission checks") && skill.includes("app store submission checks"));
  assert.ok(/NIST/.test(skill) && /React/.test(skill));
  assert.ok(skill.includes("print it as assumed"));
});

test("the Ask rule is stated the same way in rules, templates, SKILL and the report", () => {
  const rulesText = text(join(REFS, "rules.md"));
  const asks = askRules();
  assert.deepEqual(asks, ["DRP-001", "DRP-002", "DRP-003", "DRP-011", "DRP-012", "DRP-013", "DRP-014", "DRP-018"]);
  const listed = rulesText.match(/Eight rules have an `Ask:` line: ([^.]+)\./)[1].split(", ").map((x) => x.trim());
  assert.deepEqual(listed, asks);
  assert.ok(rulesText.includes("raise the finding and also print the rule's Ask line"));
  assert.ok(rulesText.includes("print the Ask line only and raise no finding"));
  assert.ok(rulesText.includes("A rule without an `Ask:` line never produces an Ask line."));
  const dependents = rulesText.match(/Rules that depend on the first value[^:]*: ([^.]+)\./)[1].split(", ").map((x) => x.trim());
  for (const d of dependents) assert.ok(asks.includes(d), `${d} depends on the first value but has no Ask line`);
  assert.ok(!/raises no finding until it is answered/.test(text(join(REFS, "templates.md"))));
  assert.ok(text(join(REFS, "templates.md")).includes("raise the finding and print the Ask line too"));
  assert.ok(text(join(REFS, "templates.md")).includes("print the Ask line only"));
  assert.ok(text(join(SKILL_DIR, "SKILL.md")).includes("raise the finding and print its Ask line as well"));
  assert.ok(text(join(SKILL_DIR, "SKILL.md")).includes("print the Ask line only and raise no finding"));
  assert.ok(!/raise no finding that depends on it/.test(text(join(SKILL_DIR, "SKILL.md"))));
  for (const id of asks) {
    const body = sections(rulesText).get(id).lines.join("\n");
    assert.ok(/^- Ask: ".+"/m.test(body), `${id}: Ask line is a quoted question`);
  }
});

test("DRP-013 says what the path is, and the report's Why says the same", () => {
  const rulesText = text(join(REFS, "rules.md"));
  const body = sections(rulesText).get("DRP-013").lines.join("\n");
  assert.ok(body.includes("the path the app's own links and redirects lead a new user through"));
  const block = expectedBlocks(text(EXPECTED)).find((b) => b.id === "DRP-013").body;
  assert.ok(block.includes("the path the app's own links lead a new user through"));
  assert.ok(block.includes("VerifyEmail.tsx:15"));
});

test("README rule table names exactly the publishers that sources.md cites for each rule", () => {
  const readme = text(join(ROOT, "README.md"));
  const names = [
    ["www.nngroup.com", "Nielsen Norman Group"],
    ["baymard.com", "Baymard"],
    ["web.dev", "web.dev"],
    ["developer.apple.com", "Apple"],
    ["developer.android.com", "Android"],
    ["design-system.service.gov.uk", "GOV.UK"],
    ["pages.nist.gov", "NIST"],
    ["cheatsheetseries.owasp.org", "OWASP"],
    ["www.rfc-editor.org", "RFC 9110"],
  ];
  for (const id of IDS) {
    const row = readme.split("\n").find((l) => l.startsWith(`| ${id} | `));
    const hosts = new Set(sourceLines(id).map((l) => new URL(l.url).host));
    for (const [host, name] of names) {
      assert.equal(row.includes(name), hosts.has(host), `${id}: README row ${hosts.has(host) ? "lacks" : "names"} ${name}`);
    }
  }
});

test("round 3 text rules: DRP-007 levels, DRP-002 quotes, DRP-008 severity split, DRP-013 re-show, DRP-016 state lines, one ordering rule", () => {
  const rulesText = text(join(REFS, "rules.md"));
  const rules = sections(rulesText);
  const body = (id) => rules.get(id).lines.join("\n");
  const srcBody = (id) => sourceLines(id).map((l) => l.quote).join("\n");
  assert.ok(srcBody("DRP-007").includes("Understanding SC 3.3.8 Accessible Authentication (Minimum) (Level AA)"));
  assert.ok(srcBody("DRP-007").includes("Examples of mechanisms that satisfy this criterion include: support for password entry by password managers"));
  assert.ok(srcBody("DRP-005").includes("autoComplete: A string. Specifies one of the possible autocomplete behaviors."));
  assert.ok(srcBody("DRP-002").includes("would give someone else access to sensitive information about the user"));
  assert.ok(srcBody("DRP-002").includes("let them change their email address and confirm that instead"));
  assert.ok(srcBody("DRP-002").includes("let them resend the activation email"));
  assert.match(body("DRP-008"), /^- Severity: required when the code has a composition rule[^\n]*; recommended when the only failure is a maximum length below 64 characters/m);
  assert.match(body("DRP-008"), /maxLength=\{20\}/);
  assert.match(body("DRP-008"), /^- Evidence lines: composition line\?; limit line\?$/m);
  assert.ok(!/or finished/.test(body("DRP-013")), "DRP-013 must not say a finished tour is shown again");
  assert.ok(/on iOS, a tour the user skipped is shown again/.test(body("DRP-013")));
  assert.ok(body("DRP-013").includes("`not checked on web`"));
  assert.ok(body("DRP-016").includes("A form on one screen with several inputs counts."));
  assert.ok(/^- State lines to cite: /m.test(body("DRP-016")));
  const readme = text(join(ROOT, "README.md"));
  assert.ok(readme.includes("answers lost when the user goes back"));
  assert.ok(!/lost on refresh/.test(readme));
  assert.ok(readme.includes("two required setup questions the board never reads"));
  assert.ok(!/three required setup questions/.test(readme));
  const exp = text(EXPECTED);
  const d16 = expectedBlocks(exp).find((b) => b.id === "DRP-016").body.split("\n").find((l) => l.startsWith("- Evidence: "));
  for (const n of [7, 8, 9, 10]) assert.ok(d16.includes(`src/pages/Setup.tsx:${n}\``), `DRP-016 evidence lacks Setup.tsx:${n}`);
  assert.ok(d16.includes("src/pages/SignUp.tsx:9`"));
  const templates = text(join(REFS, "templates.md"));
  assert.ok(templates.includes("The lines of a `+` name go by file path in plain text order"));
  assert.ok(rulesText.includes("This is the one ordering rule: names in the order given, and inside a `+` name by path, then line."));
  assert.ok(!/in line order/.test(templates));
});
