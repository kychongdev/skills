#!/usr/bin/env node
// Re-copy upstream skills listed in sources.json, then review with `git diff`.
//
//   node scripts/sync.mjs                    sync every source
//   node scripts/sync.mjs vuejs-ai/skills    sync only the named source(s)
//
// Set SYNC_SUMMARY=<file> to also write a Markdown summary (used by CI).

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SOURCES_FILE = path.join(ROOT, "sources.json");

// ---------------------------------------------------------------------------
// Skills built by merging several upstream skills into one. Each builder lists
// the upstream skill folders it reads (`uses`) and returns the files to write.

const splitFrontmatter = (text) => {
  const m = text.match(/^---\n[\s\S]*?\n---\n/);
  if (!m) throw new Error("SKILL.md has no frontmatter");
  return text.slice(m[0].length);
};

const shiftHeadings = (text) => {
  let fenced = false;
  return text
    .split("\n")
    .map((line) => {
      if (line.startsWith("```")) fenced = !fenced;
      return !fenced && /^#{2,5} /.test(line) ? `#${line}` : line;
    })
    .join("\n");
};

const BUILDERS = {
  "grill-me": {
    uses: ["skills/productivity/grilling", "skills/productivity/grill-me"],
    build(read) {
      const body = splitFrontmatter(read("skills/productivity/grilling/SKILL.md"));
      return {
        "SKILL.md":
          "---\n" +
          "name: grill-me\n" +
          `description: Grill the user relentlessly about a plan, decision, or idea. Use when the user wants to stress-test their thinking, or uses any 'grill' trigger phrases such as "grill me".\n` +
          "---\n\n" +
          "<!-- Adapted from mattpocock/skills (skills/productivity/grilling + grill-me), MIT License: see LICENSE. -->\n" +
          body,
      };
    },
  },
  "grill-with-docs": {
    uses: [
      "skills/engineering/grill-with-docs",
      "skills/productivity/grilling",
      "skills/engineering/domain-modeling",
    ],
    build(read) {
      const grilling = splitFrontmatter(read("skills/productivity/grilling/SKILL.md")).replace(/^\n+/, "");
      const domain = splitFrontmatter(read("skills/engineering/domain-modeling/SKILL.md"))
        .replace(/^\n+/, "")
        .replace(/^# Domain Modeling\n.*\n/, "");
      return {
        "SKILL.md":
          "---\n" +
          "name: grill-with-docs\n" +
          "description: A relentless interview to sharpen a plan or design that also records the domain model as it goes, writing GLOSSARY.md terms and ADRs. Use when the user asks to grill with docs.\n" +
          "disable-model-invocation: true\n" +
          "---\n\n" +
          "<!-- Adapted from mattpocock/skills (skills/engineering/grill-with-docs + skills/productivity/grilling + skills/engineering/domain-modeling), MIT License: see LICENSE. -->\n\n" +
          "# Grill with docs\n\n" +
          "Run both disciplines below together for the whole session: grill the user about the plan, and build the domain model (glossary and ADRs) as decisions settle.\n\n" +
          "## Grilling\n\n" +
          grilling +
          "\n## Domain modeling\n\n" +
          shiftHeadings(domain),
        "GLOSSARY-FORMAT.md": read("skills/engineering/domain-modeling/GLOSSARY-FORMAT.md"),
        "ADR-FORMAT.md": read("skills/engineering/domain-modeling/ADR-FORMAT.md"),
      };
    },
  },
};

// ---------------------------------------------------------------------------

const git = (args, opts = {}) => execFileSync("git", args, { encoding: "utf8", ...opts }).trim();
const isSkillDir = (dir) => fs.existsSync(path.join(dir, "SKILL.md"));
const listSkillDirs = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((n) => isSkillDir(path.join(dir, n))).sort()
    : [];

function replaceDir(from, to) {
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(from, to, { recursive: true, filter: (src) => path.basename(src) !== ".git" });
}

function syncSource(src, tmp) {
  const checkout = path.join(tmp, src.repo.replace("/", "__"));
  git(["clone", "--quiet", "--depth", "1", "--branch", src.ref, `https://github.com/${src.repo}.git`, checkout]);
  const commit = git(["-C", checkout, "rev-parse", "HEAD"]);
  const up = (p) => path.join(checkout, p);
  const read = (p) => {
    if (!fs.existsSync(up(p))) throw new Error(`upstream file missing: ${p}`);
    return fs.readFileSync(up(p), "utf8");
  };

  // Check every upstream path exists before touching anything.
  for (const from of Object.keys(src.skills ?? {}))
    if (!isSkillDir(up(from))) throw new Error(`upstream skill missing: ${from}`);
  if (src.mirror && !fs.existsSync(up(src.mirror.from)))
    throw new Error(`upstream folder missing: ${src.mirror.from}`);
  const built = {};
  for (const [to, name] of Object.entries(src.merged ?? {})) built[to] = BUILDERS[name].build(read);

  const dests = [];
  const licenseInto = [];

  for (const [from, to] of Object.entries(src.skills ?? {})) {
    replaceDir(up(from), path.join(ROOT, to));
    dests.push(to);
    licenseInto.push(to);
  }

  for (const [to, files] of Object.entries(built)) {
    fs.rmSync(path.join(ROOT, to), { recursive: true, force: true });
    for (const [name, content] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(ROOT, to, name)), { recursive: true });
      fs.writeFileSync(path.join(ROOT, to, name), content);
    }
    dests.push(to);
    licenseInto.push(to);
  }

  if (src.mirror) {
    const to = path.join(ROOT, src.mirror.to);
    fs.rmSync(to, { recursive: true, force: true });
    fs.mkdirSync(to, { recursive: true });
    for (const name of listSkillDirs(up(src.mirror.from)))
      replaceDir(path.join(up(src.mirror.from), name), path.join(to, name));
    dests.push(src.mirror.to);
  }

  if (src.license) {
    const targets = src.license.into === "folder" ? [src.mirror.to] : licenseInto;
    for (const t of targets) fs.copyFileSync(up(src.license.file), path.join(ROOT, t, "LICENSE"));
  }

  // Upstream skills in watched folders that are not tracked here.
  const tracked = new Set([
    ...Object.keys(src.skills ?? {}),
    ...Object.values(src.merged ?? {}).flatMap((name) => BUILDERS[name].uses),
  ]);
  const untracked = (src.watch ?? []).flatMap((dir) =>
    listSkillDirs(up(dir))
      .map((n) => `${dir}/${n}`)
      .filter((p) => !tracked.has(p)),
  );

  const changed = git(["status", "--porcelain", "--", ...dests], { cwd: ROOT })
    .split("\n")
    .filter(Boolean)
    .map((l) => l.slice(3));
  // Only move the recorded commit when our copy changed, so unrelated upstream
  // commits do not produce a sources.json-only diff every week.
  if (changed.length || !src.commit) src.commit = commit;

  return { changed, untracked, commit };
}

// ---------------------------------------------------------------------------

const config = JSON.parse(fs.readFileSync(SOURCES_FILE, "utf8"));
const only = process.argv.slice(2);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "skills-sync-"));
const report = [];
let failed = false;

try {
  for (const src of config.sources) {
    if (only.length && !only.includes(src.repo)) continue;
    process.stdout.write(`${src.repo} ... `);
    try {
      const r = syncSource(src, tmp);
      console.log(r.changed.length ? `${r.changed.length} path(s) changed` : "up to date");
      report.push({ repo: src.repo, ...r });
    } catch (err) {
      failed = true;
      console.log(`FAILED: ${err.message}`);
      report.push({ repo: src.repo, error: err.message });
    }
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

fs.writeFileSync(SOURCES_FILE, JSON.stringify(config, null, 2) + "\n");

const lines = ["## Upstream skill sync", ""];
for (const r of report) {
  lines.push(`### [${r.repo}](https://github.com/${r.repo})`);
  if (r.error) lines.push(`- **Failed:** ${r.error}`);
  else if (!r.changed.length) lines.push("- Up to date");
  else {
    lines.push(`- Synced to \`${r.commit.slice(0, 7)}\``);
    for (const p of r.changed) lines.push(`  - \`${p}\``);
  }
  for (const p of r.untracked ?? []) lines.push(`- New upstream skill, not tracked: \`${p}\` (add it to sources.json to include it)`);
  lines.push("");
}
const summary = lines.join("\n");
console.log("\n" + summary);
if (process.env.SYNC_SUMMARY) fs.writeFileSync(process.env.SYNC_SUMMARY, summary);
process.exit(failed ? 1 : 0);
