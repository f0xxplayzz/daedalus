---
description: Create or manage work items as GitHub issues in this repo (feature, change, bug, chore)
argument-hint: <request text | list | #12 <note> | drop #12>
---

Input: `$ARGUMENTS`. Work items are GitHub issues of this repo (`gh` must be logged in and the repo have a GitHub remote; otherwise say so and ask what to do). Reply in the user's language; write issue title/body in English, keep the user's request verbatim in the body. If the repo is public, issues are public: no secrets or personal data.

Labels (create once with `gh label create <name> --force`): `feature`, `change`, `bug`, `chore`, `daedalus:in-progress`, `daedalus:built`, `daedalus:blocked`.

- **Add** (default): classify the type; `gh issue create --title "<short>" --label <type> --body "<verbatim request + one or two lines of context>"`. First `gh issue list --state open --search "<keywords>"` and mention likely duplicates or overlap (do not merge silently). No refining or questions here; the spec step of `/daedalus:build` does that. Several requests in one message become several issues.
- **`list`**: `gh issue list --state open --json number,title,labels`, shown as a compact table (number, type, status label, title).
- **`#12 <note>`**: `gh issue comment 12`. If the issue was closed, reopen it (`gh issue reopen`) when the note changes the requirement.
- **`drop #12`**: `gh issue close 12 --reason "not planned" --comment "<reason>"`.

Finish by suggesting `/daedalus:build #12` or `/daedalus:batch` for several.
