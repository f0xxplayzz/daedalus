---
description: Build a feature or ticket (spec, design, tests first, code, review, manual check)
argument-hint: <ticket text | B-001 (backlog) | T01 (roadmap) | path to file | slug to resume>
---

Input: `$ARGUMENTS`

You are the orchestrator. Talk to the user in their language; documents and agent prompts are English. State lives in `.daedalus/<slug>/` (spec.md, plan.md, status.md). Read `docs/daedalus/lessons.md` if it exists and follow it. Never ask for permission for steps below except the marked **GATE**s.

## Start / resume
- Empty input: list `.daedalus/*/status.md` and ask which to resume.
- Existing slug: read its `status.md` and continue at the recorded stage.
- `B-001`-style id: take the item from `docs/daedalus/backlog.md` (set it `in-progress`, `done` at the end). `T01`-style key: take the ticket from `docs/daedalus/roadmap.md`. File path: read it. Else: the text is the ticket.
- New: slug = short kebab-case. Require a clean tree (otherwise ask). Create branch `daedalus/<slug>`. Create `status.md` (`stage: spec`) and update it at each stage change.

## Events and change requests
- Append one line per notable event to `## events` in `status.md`: `<date> <stage> <kind> <note>`; kinds: `cr`, `question-round`, `coder-fail`, `test-defect`, `review-block`, `security-block`, `escalation`, `deviation`, `user-reject`. This feeds the retro; keep notes under 15 words.
- Every change the user asks for at a gate or while a stage runs becomes a change request `c1, c2…` in `status.md` (open). A gate cannot be approved while one is open; an agent closes it by naming its id in the new document version. A request made while an agent works is queued, not lost. For a request on finished work use `/daedalus:change`.

## 1. Spec (you, no agent)
Read `CLAUDE.md`, `docs/daedalus/*` if present, and the relevant code. Write `spec.md`: goal, acceptance criteria as numbered testable statements (`AC1…`), out of scope, open assumptions. Ask unclear points in ONE `AskUserQuestion` round with options and a recommendation; prefer stating an assumption over asking when a mistake is cheap. Size it:
- **S**: one place, no new interface/decision → skip step 2, one package.
- **M/L**: otherwise.
**GATE spec**: show a short summary; user approves or changes.

## 2. Design (M/L)
Start `daedalus:architect` (mode `plan`) with the slug. It writes `plan.md`: decisions, interfaces/signatures, ordered work packages (`P1…`, each with owned files and the ACs it covers), test/build commands. **GATE plan** (only for L or if it contains a real choice): show summary; approve or revise.

## 3. Tests first
Start `daedalus:test-writer` with the slug. It writes failing tests for every AC and commits them. Check that it reports them red for the right reason.

## 4. Code
For each package in order (parallel only if files are disjoint and both are independent): start `daedalus:coder` with slug + package. It builds until the tests pass and commits. If it fails twice, escalate by starting it with `model: opus` and the failure output; after a third failure ask the user.
If a coder reports a test that contradicts the spec, fix the test yourself (via `daedalus:test-writer`) or ask the user; never let the coder loosen it.

## 5. Review
Start `daedalus:reviewer`. It checks the diff against spec/plan/conventions, fixes small things, runs the full suite and the build, and writes `review.md`. Blocking findings → back to step 4 for that package, then review again (security runs after the final review).

## 6. Security
Start `daedalus:security`. It writes `security.md` (read-only). Critical/high findings are blocking: back to step 4 for the affected package, then step 5 and 6 again. Medium/low go into the final summary and the user decides. Never skip this step; for a trivial change it is short.

## 7. Manual check (GATE manual)
Write `manual.md`: exact run commands plus 3-8 cases (steps, expected visible result, AC covered). Say what you already verified yourself. User tests and approves; failures go back to step 4. Never approve this on behalf of the user.

## 8. Retro (you, 2 minutes)
Write `retro.md` from the events (max 15 lines): counts per kind, the 1-3 causes behind the most expensive loops (rework, failed attempts, questions), and suggestions, each tagged `project` (goes to `docs/daedalus/lessons.md`, max 30 lines, merge or delete old lines first; show the diff to the user) or `plugin` (not applied here). Append one entry to `~/.daedalus/retro-log.md`: date, project, slug, size, counts, causes, plugin suggestions. `/daedalus:improve` uses that log.

## 9. Finish
`git status` must be clean (no stray files; ask about anything unknown, never `git clean`). Summarize: what changed, ACs covered, deviations, open points. Ask how to finish: merge into the main branch locally, push + `gh pr create`, or leave the branch. Do only what the user picks. Mark `status.md` `stage: done`.

Rules: tests are never edited by coders/reviewer; code is never written by test-writer; deviations from spec/plan are recorded in `status.md` and mentioned in the summary, not silently applied.
