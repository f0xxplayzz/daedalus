#!/usr/bin/env node
// Stop hook: when a daedalus run has just logged a retro and enough open entries exist,
// continue once and have a subagent run /daedalus:improve in auto mode (proposals only, nothing merged).
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

let raw = "";
process.stdin.on("data", (d) => (raw += d));
process.stdin.on("end", () => {
  let input = {};
  try { input = JSON.parse(raw); } catch { /* ignore */ }
  if (input.stop_hook_active) return;

  const home = process.env.DAEDALUS_HOME || path.join(os.homedir(), ".daedalus");
  const log = path.join(home, "retro-log.md");
  const stateFile = path.join(home, "improve-state.json");
  if (!fs.existsSync(log)) return;
  const st = fs.statSync(log);
  if (Date.now() - st.mtimeMs > 15 * 60 * 1000) return; // only right after a retro was written

  const entries = fs.readFileSync(log, "utf8").split(/^## /m).slice(1);
  const open = entries.filter((e) => !/^(applied|proposed):/m.test(e)).length;
  const minEntries = Number(process.env.DAEDALUS_IMPROVE_MIN || 3);
  if (open < minEntries) return;

  let state = {};
  try { state = JSON.parse(fs.readFileSync(stateFile, "utf8")); } catch { /* first run */ }
  if (state.lastTrigger && Date.now() - Date.parse(state.lastTrigger) < 24 * 3600 * 1000) return;
  fs.writeFileSync(stateFile, JSON.stringify({ lastTrigger: new Date().toISOString(), openEntries: open }) + "\n");

  const improve = path.join(__dirname, "..", "commands", "improve.md");
  process.stdout.write(JSON.stringify({
    decision: "block",
    reason:
      `Daedalus: ${open} open retro entries. Start ONE subagent (Agent tool, general-purpose, model sonnet) with this prompt: ` +
      `"Read ${improve} and run it in mode auto (focus: auto). Retro log: ${log}. Return only the one-line result." ` +
      `Then tell the user that line in one sentence and nothing else.`,
  }));
});
