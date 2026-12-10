#!/usr/bin/env node
// PreToolUse (Bash|PowerShell): block git push / gh pr create / merge of a daedalus branch
// until the ticket's manual check has passed on exactly the current branch tip.
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

let raw = "";
process.stdin.on("data", (d) => (raw += d));
process.stdin.on("end", () => {
  let input;
  try { input = JSON.parse(raw); } catch { return; }
  const cmd = String((input.tool_input && input.tool_input.command) || "");
  const cwd = input.cwd || process.cwd();
  const isPush = /(^|[\s;&|(])git\s+(-C\s+\S+\s+)?push\b/.test(cmd) || /(^|[\s;&|(])gh\s+pr\s+create\b/.test(cmd);
  const isMerge = /(^|[\s;&|(])git\s+merge\b/.test(cmd) && /daedalus\//.test(cmd);
  if (!isPush && !isMerge) return;

  const git = (...a) => { try { return execFileSync("git", ["-C", cwd, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return ""; } };
  const top = git("rev-parse", "--show-toplevel");
  if (!top) return;
  const dir = path.join(top, ".daedalus");
  if (!fs.existsSync(dir)) return;

  const tickets = {};
  for (const slug of fs.readdirSync(dir)) {
    const f = path.join(dir, slug, "status.md");
    if (!fs.existsSync(f)) continue;
    const kv = {};
    for (const line of fs.readFileSync(f, "utf8").split(/\r?\n/).slice(0, 30)) {
      const m = line.match(/^(\w+):\s*(.*)$/);
      if (m) kv[m[1]] = m[2].trim();
    }
    kv.slug = kv.slug || slug;
    tickets[kv.slug] = kv;
  }

  const branches = new Set();
  if (isPush) branches.add(git("rev-parse", "--abbrev-ref", "HEAD"));
  for (const m of cmd.matchAll(/daedalus\/[\w.\-\/]+/g)) branches.add(m[0]);
  const bySlug = (b) => Object.values(tickets).find((t) => t.branch === b);

  const problems = [];
  const seen = new Set();
  const check = (t) => {
    if (!t || seen.has(t.slug)) return;
    seen.add(t.slug);
    const tip = git("rev-parse", t.branch);
    const ok = /^passed@/.test(t.manual || "") && t.manual.slice(7) === tip && tip;
    if (!ok) problems.push(`${t.slug} (manual: ${t.manual || "unknown"})`);
    if (t.stackedOn && tickets[t.stackedOn]) check(tickets[t.stackedOn]);
  };
  for (const b of branches) check(bySlug(b));
  if (!problems.length) return;

  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: "Daedalus push gate: manual check not passed for " + problems.join(", ") + ". Run /daedalus:push (the manual check is required before push, PR or merge).",
    },
  }));
});
