# Generic Node service template; adapt base image/commands to the project.
FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build --chown=10001:10001 /app ./
USER 10001
EXPOSE 8080
# The app must answer GET /health with 200 (no auth, no secrets, no DB writes). apply.sh waits for "healthy" and rolls back otherwise.
HEALTHCHECK --interval=10s --timeout=3s --start-period=15s --retries=3   CMD node -e "fetch('http://127.0.0.1:8080/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/index.js"]
