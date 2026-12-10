# Daedalus

Lean Claude Code plugin for building personal projects. Derived from a heavier work pipeline; here everything is plain markdown, no MCP server, no hooks, no tracker integration.

## Commands
| Command | Use |
|---|---|
| `/daedalus:new <idea>` | New project: product → stack → scaffold → roadmap (`docs/daedalus/`) |
| `/daedalus:build <ticket \| T01 \| slug>` | Feature: spec → design → tests first → code → review → manual check → finish |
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

State: `.daedalus/<slug>/` (git-ignored). Long-lived docs: `docs/daedalus/` (committed).

## Install
```
claude plugin marketplace add C:\Dev\daedalus
claude plugin install daedalus@daedalus
```
or for development: `claude --plugin-dir C:\Dev\daedalus`.

## Differences from the work version
Removed: MCP state machine, human-gate/write-lock hooks (rules are now prompt-level), Jira/Azure DevOps/Bitbucket, retro/backlog/refiner/analyst/integrator/merger/manual-test agents, worktree-per-package, model-per-tier tables. Token cost per ticket drops mainly because there are 4 short agent prompts instead of 17 long ones and no tool-schema overhead from a 60-tool server.
