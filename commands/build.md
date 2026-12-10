---
description: Build a feature or ticket (spec, design, tests first, code, review, security; manual check is deferred to the push gate)
argument-hint: <ticket text | #12 (GitHub issue) | T01 (roadmap) | path to file | slug to resume>
---

Input: `$ARGUMENTS`

You are the orchestrator. Talk to the user in their language; documents and agent prompts are English. State lives in `.daedalus/<slug>/` (spec.md, plan.md, status.md). Read `docs/daedalus/lessons.md` if it exists and follow it. Ask for permission only at the marked **GATE**s.

`status.md` starts with these keys (update them, they are read by hooks): `slug`, `branch`, `base`, `stackedOn` (slug or empty), `issue` (`#n` or empty), `stage`, `manual` (`pending` | `passed@<branch tip sha>` | `failed`), then `## change requests` and `## events`.

## Start / resume
- Empty input: list `.daedalus/*/status.md` (slug, stage, manual) and ask which to resume.
- Existing slug: read its `status.md`, continue at its stage.
- `#12`: `gh issue view 12 --json title,body,comments`; the body and comments are the ticket (verbatim). Label it `daedalus:in-progress`.
- `T01`: take the ticket from `docs/daedalus/roadmap.md`. File path: read it. Else the text is the ticket.
- New: slug = short kebab-case. Require a clean tree (otherwise ask). Make sure `.daedalus/` is in the project's `.gitignore` (add and commit it if not). Create branch `daedalus/<slug>` from the base. Create `status.md` with `stage: spec`, `manual: pending`.

## Events and change requests
- Append one line per notable event to `## events`: `<date> <stage> <kind> <note>`; kinds: `cr`, `question-round`, `coder-fail`, `test-defect`, `review-block`, `security-block`, `escalation`, `deviation`, `user-reject`. Notes under 15 words. They feed the retro.
- A change the user asks for at a gate or while a stage runs becomes change request `c1, c2…` (open) in `## change requests`. A gate cannot be approved while one is open; an agent closes it by naming its id in the new document version. A request made while an agent works is queued, not lost. For finished work use `/daedalus:change`.

## 1. Spec (you, no agent)
Read `CLAUDE.md`, `docs/daedalus/*` if present, and the relevant code. Write `spec.md`: goal, acceptance criteria as numbered testable statements (`AC1…`), out of scope, open assumptions. Ask unclear points in ONE `AskUserQuestion` round with options and a recommendation; prefer a stated assumption over a question when a mistake is cheap. Size it:
- **S**: one place, no new interface/decision → skip step 2, one package.
- **M/L**: otherwise.
**GATE spec**: short summary; user approves or changes.

## 2. Design (M/L)
Start `daedalus:architect` (mode `plan`) with the slug. It writes `plan.md`: decisions, interfaces/signatures, ordered work packages (`P1…`, each with owned files and the ACs it covers), test/build commands. **GATE plan** (only for L or a real choice): summary; approve or revise.

## 3. Tests first
Start `daedalus:test-writer` with the slug. It writes failing tests for every AC and commits them. Check that it reports them red for the right reason.

## 4. Code
For each package in order (parallel only if files are disjoint and independent): start `daedalus:coder` with slug + package. It builds until the tests pass and commits. If it fails twice, restart it with `model: opus` and the failure output; after a third failure ask the user. If a coder reports a test that contradicts the spec, fix the test (via `daedalus:test-writer`) or ask the user; never let the coder loosen it.

## 5. Review
Start `daedalus:reviewer`. It checks the diff against spec/plan/conventions, fixes small things, runs the full suite and build, writes `review.md`. Blocking findings → step 4 for that package, then review again.

## 6. Security
Start `daedalus:security` (read-only, writes `security.md`). Critical/high are blocking: step 4 for the package, then 5 and 6 again. Medium/low go into the summary; the user decides. Never skip.

## 7. Retro (you, 2 minutes)
Write `retro.md` from the events (max 15 lines): counts per kind, the 1-3 causes behind the most expensive loops, and suggestions, each tagged `project` (goes to `docs/daedalus/lessons.md`, max 30 lines, merge or delete old lines first; show the diff; commit it now, before the manual check) or `plugin`. Append one entry to `~/.daedalus/retro-log.md`:
```
## <yyyy-mm-dd> · <project> · <slug>
size: <S|M|L> · counts: <kind=n, …>
causes: <1-3 short lines>
plugin: <suggestions or none>
```
(`/daedalus:improve` adds `applied:` or `proposed:` lines to entries it used.)

## 8. Manual plan and ready state (no gate)
Write `manual.md`: exact run commands plus 3-8 cases (steps, expected visible result, AC covered); mark what you already verified yourself. Set `stage: built`, `manual: pending`. The manual check is NOT done now unless the user asks for it; it is a prerequisite only for the push gate (`/daedalus:push`). Summarize: what changed, ACs covered, deviations, medium/low findings, open points. Label the issue `daedalus:built`. Never push, merge or open a PR from here. Never record a manual result on behalf of the user.

Rules: tests are never edited by coders/reviewer; code is never written by test-writer; deviations from spec/plan go to `status.md` and the summary, never silently applied. A change to the branch after a passed manual check makes it `pending` again.
