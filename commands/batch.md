---
description: Work off several tickets in one run (all questions up front, then unattended build, then one manual check)
argument-hint: <B-001 B-004 | T02-T05 | path to a file with tickets | all open | several tickets as text>
---

Input: `$ARGUMENTS`. You are the orchestrator; talk to the user in their language, documents in English. The stage definitions are in `${CLAUDE_PLUGIN_ROOT}/commands/build.md`; read it and follow it per ticket, with the changes below. Read `docs/daedalus/lessons.md` if present. State lives in `.daedalus/batch-<yyyymmdd-hhmm>/plan.md` (ticket list, order, status per ticket) plus each ticket's own `.daedalus/<slug>/`; everything must be resumable from these files (`/daedalus:batch <batch dir>` resumes).

**Phase A: intake for all (user present)**
1. Collect the tickets (backlog ids, roadmap keys, file with items, or text; `all open` = open backlog items). Require a clean tree.
2. For each ticket write `spec.md` (build.md step 1) without a branch yet. Collect ALL open questions of all tickets and ask them in as few `AskUserQuestion` rounds as possible, grouped by ticket, with options and a recommendation. Prefer a stated assumption over a question when a mistake is cheap.
3. Order the tickets: dependencies first; tickets that touch the same files run one after another (later branch starts from the earlier one, "stacked"), others start from the base branch. Show ONE table: ticket, size, ACs count, order, stacked-on, risks. **GATE batch**: user approves, reorders, drops or edits tickets. Ask here whether any ticket needs a plan gate (L sizes with real choices); everything else runs without gates.

**Phase B: unattended build**
For each ticket in order: build.md steps 2-6 (design, tests, code, review, security) on its own branch `daedalus/<slug>`. No gates, no questions to the user. Keep your own context small: after each ticket write its result to `plan.md` and do not re-read finished tickets.
- A ticket that hits a blocker (three coder failures, a decision only the user can make, an unresolved critical/high security finding, a contradictory spec) is marked `blocked` with the reason, its branch is left as is, and tickets that do not depend on it continue.
- Never merge, never push, never touch the base branch. Log events as in build.md.

**Phase C: one manual check, one finish**
1. Write `.daedalus/<batch>/manual.md`: per ticket branch, exact run commands and 3-8 cases (what you verified yourself marked). User tests per ticket; a failed case sends that ticket back to build.md step 4 (and its stacked successors through review again). Never approve for the user.
2. Report: table of tickets (done / blocked / failed case), deviations, medium/low security findings, open points.
3. Ask once how to finish for all approved tickets: PR per ticket in stacking order via `gh`, local merge in order, or leave the branches. Mark backlog items `done` only for finished tickets.
4. Retro per ticket as in build.md step 8, plus one batch-level line (what the up-front intake saved or missed).
