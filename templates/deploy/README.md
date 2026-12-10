# Deploy templates

Layout: a **private infra repo** (compose.yml, Caddyfile, deploy workflow, holds the only SSH key) plus **app repos** that only build an image and trigger a deploy.

- `cloud-init.yml`: first-time server setup (hardened user, firewall, Docker). Fill it in a git-ignored copy; no `<...>` placeholder may remain.
- `Dockerfile`: generic Node service, adapt to the stack.
- `.github/workflows/build.yml`: for app repos. Builds to GHCR, then dispatches to the infra repo.
- `.github/workflows/security.yml`: for app repos. Secret scan (gitleaks) and dependency/config scan (trivy), on PRs, pushes and weekly.

The infra repo itself is personal (IP, domain) and is not part of this public plugin. Its shape: `compose.yml` with a caddy service plus one block per app (non-root, read-only, no caps, limits), a `Caddyfile` with a bearer-token gate, and a workflow that scp's both files to `/srv/apps` and runs `docker compose pull && up -d` over SSH with a CI-only key and a pinned host key.

Hardening checklist
- [ ] Only 22/80/443 open (cloud firewall and ufw); root login and passwords off
- [ ] Every service behind the bearer token, Cloudflare Access or Tailscale
- [ ] Containers: non-root, read-only, no caps, memory/CPU limits
- [ ] Secrets only in server `.env` files (600) or GitHub secrets; API keys with spend limits
- [ ] Backups/snapshots on; unattended-upgrades active
- [ ] Deploy by commit SHA tag, host key pinned, CI-only SSH key
- [ ] Agents: one key each, timeouts/max turns, disposable containers, restricted egress
