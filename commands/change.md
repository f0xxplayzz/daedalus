---
description: Change or extend finished or running work (change request on a ticket)
argument-hint: <slug | #12 | T01> <what should change>
---

Input: `$ARGUMENTS`. Talk to the user in their language; documents are English. Follow the stages of `${CLAUDE_PLUGIN_ROOT}/commands/build.md` (read it) but only for what the change touches.

1. Find the ticket: `.daedalus/<slug>/` (spec, plan, status, review, security), or the GitHub issue (`gh issue view`) with its branch. If neither exists, treat it as a new ticket: hand over to `/daedalus:build` logic with the text.
2. Record the request in `status.md` as change request `c<N>` (open) and add a section `## Change c<N>` to `spec.md`: what changes, new or changed ACs (`AC<n>` with `(c<N>)`), removed ACs struck through with reason. Ask only what blocks the change (one round). **GATE spec** for the delta only.
3. Impact: list which packages/files/tests are affected (read plan.md and the diff). Ask `daedalus:architect` (mode `plan`) only if interfaces or decisions change; it updates plan.md and names `c<N>`.
4. Re-run only the affected path: `daedalus:test-writer` (new/changed ACs, adjust affected existing tests with reason), `daedalus:coder` for affected packages, then review, security and an updated `manual.md` (changed ACs plus a regression pass of the old cases).
5. Open a follow-up issue `change` (`Refs #<original>`, the change text verbatim) unless one exists, close `c<N>` (name it in the final summary), log the events, run the retro as in build.md. The ticket ends at `stage: built`, `manual: pending`; the manual check happens at the push gate (`/daedalus:push`). Never rewrite history of an already merged branch; work on the existing branch if open, else a new `daedalus/<slug>-c<N>` branch from the base.
