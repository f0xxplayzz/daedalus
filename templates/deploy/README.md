# Deploy templates

Layout: a **private infra repo** (compose.yml, Caddyfile, deploy workflow, holds the only SSH key) plus **app repos** that only build an image and trigger a deploy.

- `cloud-init.yml`: first-time server setup (hardened user, firewall, Docker). Fill it in a git-ignored copy; no `<...>` placeholder may remain.
- `Dockerfile`: generic Node service with a `HEALTHCHECK`; the app must serve `GET /health` (200, no auth). Without a healthcheck the deploy only checks that the container runs, so a crashing-but-running app is not rolled back. For other stacks replace the check command (no `node` in e.g. Python/Go images).
- `.github/workflows/build.yml`: for app repos. Jobs: test and security (gitleaks, trivy) must pass before the image is built and pushed; then it dispatches to the infra repo. PRs run only the checks.

The infra repo itself is personal (IP, domain) and is not part of this public plugin. Its shape: `compose.yml` with a caddy service plus one block per app (non-root, read-only, no caps, limits), a `Caddyfile` with a bearer-token gate, and a workflow that scp's both files to `/srv/apps` and runs `docker compose pull && up -d` over SSH with a CI-only key and a pinned host key.

Hardening checklist
- [ ] Only 22/80/443 open (cloud firewall and ufw); root login and passwords off
- [ ] Every service behind the bearer token, Cloudflare Access or Tailscale
- [ ] Containers: non-root, read-only, no caps, memory/CPU limits
- [ ] Secrets only in server `.env` files (600) or GitHub secrets; API keys with spend limits
- [ ] Backups/snapshots on; unattended-upgrades active
- [ ] Deploy only after tests and security scan are green; by commit SHA tag, host key pinned, CI-only SSH key
- [ ] Healthcheck on every service; deploy rolls back to the previous tag on failure
- [ ] Backups of DB/uploads (tested restore)
- [ ] Agents: one key each, timeouts/max turns, disposable containers, restricted egress
