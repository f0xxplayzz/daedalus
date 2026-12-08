# Deploy template (single VPS, Docker Compose, Caddy)

1. Create the server with `cloud-init.yml` (see `/daedalus:deploy`).
2. Copy `compose.yml` and `Caddyfile` to `/srv/apps/` on the server; create `.env` (DOMAIN, MCP_TOKEN, GH_USER, APP_NAME) and `app.env`, both `chmod 600`.
3. In the app repo add `Dockerfile` and `.github/workflows/deploy.yml`; set secrets `DEPLOY_HOST`, `DEPLOY_SSH_KEY` (CI-only key), `GHCR_READ_TOKEN` (PAT with `read:packages`).
4. Push to `main`: builds, pushes to GHCR, restarts the service.

Hardening checklist
- [ ] Only 22/80/443 open (Hetzner firewall too); root login and passwords off
- [ ] Every service behind the bearer token or Cloudflare Access / Tailscale
- [ ] Containers: non-root, read-only, no caps, memory/CPU limits
- [ ] Secrets only in `.env`/`app.env` (600) or GitHub secrets; API keys with spend limits
- [ ] Hetzner backups/snapshots on; unattended-upgrades active
- [ ] Image tags pinned; deploy uses commit SHA
- [ ] Agents: one key each, timeouts/max turns, disposable containers, restricted egress
