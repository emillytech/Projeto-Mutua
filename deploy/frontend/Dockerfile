FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY mutua-frontend/package.json mutua-frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY mutua-frontend/index.html mutua-frontend/vite.config.js ./
COPY mutua-frontend/public ./public
COPY mutua-frontend/src ./src
RUN npm run build

FROM caddy:2-alpine
COPY deploy/frontend/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
