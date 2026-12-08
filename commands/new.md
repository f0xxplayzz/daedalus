---
description: Start a new project from an idea (product, stack, scaffold, roadmap)
argument-hint: <project name and what it should become>
---

Idea: `$ARGUMENTS`

You found a new project. Talk to the user in their language, write documents in English. Keep every step short; do not ask what you can decide with a stated reason.

1. **Product.** If the idea is thin, ask all open questions in ONE `AskUserQuestion` round (options + your recommendation). Write `docs/daedalus/product.md`: purpose, users, first usable version (MVP), explicitly later. Max one screen.
2. **Foundation.** Start the `daedalus:architect` agent in mode `foundation` with the product path. It writes `docs/daedalus/foundation.md` (stack, structure, data, tests, build, run locally, conventions) with a recommendation per real choice. Show the user the choices only; let them decide in one `AskUserQuestion`.
3. **Scaffold.** Build the minimal project yourself (or via `daedalus:coder`): it must build, pass one test and start. Add a `CLAUDE.md` with build/test/run commands and conventions (short). `git init` if needed, commit.
4. **Roadmap.** Write `docs/daedalus/roadmap.md`: the MVP as 3-8 ordered tickets `T01…`, each a thin vertical slice ending in something visible, each with 2-4 acceptance criteria. User approves or edits.

Then tell the user to run `/daedalus:build T01`. Never push or create remote repos unless asked.
