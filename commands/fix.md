---
description: Quick path for a small change or bug, no spec or plan
argument-hint: <what to fix or change>
---

Task: `$ARGUMENTS`

Small change, so skip the pipeline.
1. Read `CLAUDE.md` and the relevant code. If the task is bigger than one coherent change in a few files, or needs a design decision, say so and suggest `/daedalus:build`.
2. For a bug: reproduce it with a failing test first when the project has tests; for a change: add or adjust tests alongside.
3. Implement minimally, run the tests and build, fix until green.
4. Show a short diff summary. Commit only if asked; never push.
