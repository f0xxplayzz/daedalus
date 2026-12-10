---
description: Improve the daedalus plugin itself from the retro log (evidence-based prompt changes, user approves each)
argument-hint: [auto | optional focus, e.g. "coder" or "tokens"]
---

Focus: `$ARGUMENTS`. Talk to the user in their language. Goal: make the pipeline cheaper and more reliable, never longer without a reason.

1. Read `~/.daedalus/retro-log.md`. Ignore entries marked `applied`. If fewer than 3 open entries exist, say so and stop; one data point is an anecdote.
   Entries marked `proposed: <branch>` are waiting for the user: skip them, and mention the branch if it is still unmerged.
2. Group the plugin suggestions and causes. A change needs evidence: the same cause in at least 2 entries (or one entry with a large loop, e.g. 3+ failed attempts). For each candidate, open the prompt file it touches (`agents/*.md`, `commands/*.md`) and check the cause is real and not already covered.
3. Propose concrete diffs, max 5 per run. Rules for every diff:
   - Net length of the prompt must not grow: when adding a rule, delete or merge a weaker one.
   - Also propose deleting rules that never mattered across the entries (prune).
   - State the evidence (entries), the expected effect and how the next run would show it (which event count should drop).
4. Interactive: show the diffs; the user approves each separately via `AskUserQuestion`; apply only approved ones.
   **Mode `auto`** (started by the idle hook, nobody is watching): ask nothing and change nothing in the live plugin checkout. Create a git worktree next to the plugin repo (`git worktree add ../<repo>-improve-<yyyymmdd> -b improve/<yyyymmdd>`), apply the diffs there, commit, and write `~/.daedalus/improve-report.md` (per change: evidence entries, expected effect, how to merge: `git merge improve/<yyyymmdd>`). Mark the used log entries `proposed: improve/<yyyymmdd>` instead of `applied`. Return one line to the caller: number of proposals and the branch. Nothing is merged, pushed or published; the merge by the user is the approval.
5. Where to edit (interactive mode; auto mode uses the worktree above): the plugin source repo. Use `${CLAUDE_PLUGIN_ROOT}` if it contains `.git`; otherwise read the path from `~/.daedalus/config.md` or ask once and save it there. Work on branch `improve/<yyyymmdd>`, bump the patch version in `.claude-plugin/plugin.json`, add one line per change to `CHANGELOG.md`, commit. Never push or publish without asking; the repo is public, so no project names, paths or personal data in the commit or changelog.
6. Mark the used log entries `applied: <commit>` and write the expected effect into the log, so the next run can compare event counts before/after and revert a change that did not help.
7. Project-specific lessons do not belong here: they go to `docs/daedalus/lessons.md` of that project (build.md step 8).
