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
CMD ["node", "dist/index.js"]
