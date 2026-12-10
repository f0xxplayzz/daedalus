---
description: Add or manage backlog items (feature, change, bug, chore) in docs/daedalus/backlog.md
argument-hint: <request text | list | B-001 <note> | drop B-001>
---

Input: `$ARGUMENTS`. Backlog file: `docs/daedalus/backlog.md` (create if missing, commit changes with `backlog: ...`). Reply in the user's language, store text in English except the verbatim request.

Item format (ids sequential `B-001`):
```
## B-001 · feature|change|bug|chore · open|in-progress|done|dropped · <short title>
> <verbatim request>
Links: T03, c2, branch daedalus/<slug>
Notes: <context, one or two lines>
```

- **Add** (default): classify the type, keep the request verbatim, give a short title. Check open items and `roadmap.md` for duplicates/overlap and say so (do not merge silently). Do not refine or ask questions here; the spec step of `/daedalus:build` does that. Several requests in one message become several items.
- **`list`**: table of open and in-progress items (id, type, title), nothing else.
- **`B-001 <note>`**: append the note to that item; if it was `done`, set it `open` and add `Links: reopened`.
- **`drop B-001`**: set `dropped` with a one-line reason.

Finish by suggesting `/daedalus:build B-001` or `/daedalus:batch` for several.
