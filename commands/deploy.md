---
description: Set up or update deployment of a project to the Hetzner VPS (Docker Compose + Caddy)
argument-hint: <project/service name, or "server" for first-time server setup>
---

Target: `$ARGUMENTS`. This repo is public: templates stay generic (placeholders only). Fill in personal values (IPs, domains, public keys, tokens) only in git-ignored files under `.daedalus/` or `deploy.local/` in the target project, never in tracked files. Template files are in `${CLAUDE_PLUGIN_ROOT}/templates/deploy/`. Talk to the user in their language.

**Server (first time):** walk the user through `templates/deploy/cloud-init.yml`: fill in their public SSH key and a new CI-only key (generate it with `ssh-keygen -t ed25519 -f <tmp>/deploy_ci -N ""`, hand over the private key only as a GitHub secret). Do not touch any server or DNS until the user supplies host/IP and confirms.

**Service:** in the project repo
1. Check it listens on 8080 and reads config from env; add the template `Dockerfile` adapted to the stack, plus `.dockerignore`.
2. Add `.github/workflows/deploy.yml`; list the secrets the user must set (`gh secret set` commands, values entered by the user, never echoed or committed).
3. Add the service block to the server's `compose.yml` (show the diff; applying it over SSH needs the user's OK).
4. Verify: `curl -i https://<domain>` returns 401 without the token and 200 with it.

Rules: never put secrets in files that are committed; never open more ports; ask before any action on the server or DNS.
