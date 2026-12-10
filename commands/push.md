---
description: Push gate. Run the pending manual checks of built tickets, then push / open PRs / merge
argument-hint: [slug ... | all] (default: all built tickets of this repo)
---

Input: `$ARGUMENTS`. Talk to the user in their language. This is the only place where manual checks are required: no `git push`, `gh pr create` or merge of a `daedalus/*` branch happens before it (a hook blocks it as well).

1. Collect the tickets: `.daedalus/*/status.md` with `stage: built` (or the given slugs) plus tickets they are `stackedOn`. Show a table: slug, issue, manual status, branch.
2. Manual checks: for every ticket with `manual` not `passed@<current branch tip>`, show its `manual.md` (check out the branch first, one at a time, stacked ones in order). Give the user the commands, ask for the result per case. All passed → set `manual: passed@<tip sha>`. A failed case → `manual: failed`, event `user-reject`, back to `/daedalus:build` step 4 for that ticket (its stacked successors go through review and security again), then return here. A plan that is unclear or incomplete: fix `manual.md`, ask again. Never mark a case passed yourself; automatic tests do not replace it.
3. Do not commit anything to a tested branch after the test (it would make the result stale); docs and lessons were committed before.
4. Ask once how to finish for the approved tickets: PR per ticket in stacking order via `gh pr create` (body: summary, ACs, deviations, `Closes #<issue>`), push the branches only, or merge locally in order (`gh issue close` with a comment for local merges). Do only what the user picks, nothing for tickets not approved.
5. Afterwards: label/close issues accordingly, set `stage: done` for pushed tickets, remind of any `blocked` or failed ones.
