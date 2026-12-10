---
description: Set up or update deployment of a project to the Hetzner VPS (Docker Compose + Caddy)
argument-hint: <project/service name, or "server" for first-time server setup>
---

Target: `$ARGUMENTS`. This repo is public: templates stay generic (placeholders only). Fill in personal values (IPs, domains, public keys, tokens) only in git-ignored files under `.daedalus/` or `deploy.local/` in the target project, never in tracked files. Template files are in `${CLAUDE_PLUGIN_ROOT}/templates/deploy/`. Talk to the user in their language.

**Server (first time):** walk the user through `templates/deploy/cloud-init.yml`: fill in their public SSH key and a new CI-only key (generate it with `ssh-keygen -t ed25519 -f <tmp>/deploy_ci -N ""`, hand over the private key only as a GitHub secret). Do not touch any server or DNS until the user supplies host/IP and confirms.

**Service (app repo):**
1. Check the app listens on 8080, reads config from env and serves `GET /health` (200, unauthenticated, no side effects; add it if missing, it is what the deploy rollback relies on); add the template `Dockerfile` adapted to the stack, plus `.dockerignore`.
2. Add `.github/workflows/build.yml` from the template with the infra repo filled in; the user sets `INFRA_DISPATCH_TOKEN` (fine-grained PAT, infra repo only) with `gh secret set`, entering the value themselves.
3. In the user's private infra repo: add the service block to `compose.yml` and a route to the `Caddyfile` (show the diff, commit only after the user agrees; pushing there deploys).
4. Verify: `curl -i https://<domain>/<route>` returns 401 without the token and the app's response with it.

Rules: never put secrets in files that are committed; never open more ports; ask before any action on the server or DNS.
