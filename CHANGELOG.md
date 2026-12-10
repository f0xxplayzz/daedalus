# Changelog

## 0.3.0
- Work items are GitHub issues (`/daedalus:ticket`, `#12` as input, labels for status); the local backlog file is gone.
- Manual checks are deferred: tickets end at `built`; `/daedalus:push` is the push gate. Push gate hook blocks push, PR and merge of unchecked `daedalus/*` branches.
- Idle improve: Stop hook runs `/daedalus:improve auto` after a retro (proposal branch in a worktree, nothing merged).

## 0.2.0
- `/daedalus:ticket`: backlog (`docs/daedalus/backlog.md`) for features, changes, bugs, chores.
- `/daedalus:change`: change requests on running or finished work; change request ids (`c1…`) at every gate.
- `/daedalus:batch`: several tickets in one run: all questions up front, unattended build, one manual check, one finish.
- Retro at the end of every ticket (events log, `retro.md`, project lessons, global `~/.daedalus/retro-log.md`) and `/daedalus:improve` to turn the log into approved, length-neutral prompt changes.
- Security stage, deploy templates (earlier).

## 0.1.0
- Initial lean pipeline.
