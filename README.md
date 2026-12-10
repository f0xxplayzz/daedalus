# Daedalus

Lean Claude Code plugin for building personal projects. Derived from a heavier work pipeline; here everything is plain markdown, no MCP server, no hooks, no tracker integration.

## Commands
| Command | Use |
|---|---|
| `/daedalus:new <idea>` | New project: product → stack → scaffold → roadmap (`docs/daedalus/`) |
| `/daedalus:build <ticket \| T01 \| slug>` | Feature: spec → design → tests first → code → review → manual check → finish |
| `/daedalus:ticket <text | list>` | Backlog: add features, changes, bugs |
| `/daedalus:change <slug | B-id> <text>` | Change request on running or finished work |
| `/daedalus:batch <B-1 B-2 | file | all open>` | Several tickets in one run |
| `/daedalus:improve` | Improve the plugin from the retro log |
| `/daedalus:fix <task>` | Small change or bug, no pipeline |
| `/daedalus:deploy <service | server>` | Deploy via a private infra repo to a Hetzner VPS, see `templates/deploy/` || server>` | Deploy to a Hetzner VPS, see `templates/deploy/` |

## Pipeline (`build`)
1. **Spec** (orchestrator): acceptance criteria, size S/M/L. Gate: you.
2. **Design** (`architect`, Opus): `plan.md` with decisions, interfaces, packages. Skipped for S. Gate only for L or real choices.
3. **Tests** (`test-writer`): failing tests per criterion, committed.
4. **Code** (`coder`): one package at a time until green. Cannot touch tests.
5. **Review** (`reviewer`): harmonise, check, full suite.
5b. **Security** (`security`): secrets, injection, authz, dependencies, container and MCP-specific risks. Critical/high findings block.
6. **Manual check**: you test, you approve.
7. **Finish**: you choose local merge, PR via `gh`, or keep the branch.

## Retro and self-improvement
Every ticket ends with a short retro from an events log (change requests, failed attempts, review/security blocks, questions). Project-specific lessons go to `docs/daedalus/lessons.md` (agents read it); plugin-level observations go to `~/.daedalus/retro-log.md`. `/daedalus:improve` turns repeated causes into small, length-neutral prompt diffs that you approve one by one; it also prunes rules that never mattered and checks later whether a change helped.

## Batch
`/daedalus:batch` asks all questions of all tickets up front, builds unattended on one branch per ticket (stacked where files overlap), and ends with one manual check and one finish decision. Blocked tickets are skipped, not forced.

State: `.daedalus/<slug>/` (git-ignored). Long-lived docs: `docs/daedalus/` (committed).

## Install
```
claude plugin marketplace add C:\Dev\daedalus
claude plugin install daedalus@daedalus
```
or for development: `claude --plugin-dir C:\Dev\daedalus`.

## Differences from the work version
Removed: MCP state machine, human-gate/write-lock hooks (rules are now prompt-level), Jira/Azure DevOps/Bitbucket, refiner/analyst/integrator/merger/manual-test agents (retro, backlog and change requests are now lightweight commands, not agents), worktree-per-package, model-per-tier tables. Token cost per ticket drops mainly because there are 4 short agent prompts instead of 17 long ones and no tool-schema overhead from a 60-tool server.
