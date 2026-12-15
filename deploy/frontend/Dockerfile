FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY mutua-frontend/package.json mutua-frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY mutua-frontend/index.html mutua-frontend/vite.config.js ./
COPY mutua-frontend/public ./public
COPY mutua-frontend/src ./src
RUN npm run build && mv dist /dist-avaliacao

FROM build AS demo
COPY deploy/frontend/prepare-demo.mjs /tmp/prepare-demo.mjs
RUN node /tmp/prepare-demo.mjs && npm run build -- --base=/demo/

FROM caddy:2-alpine
COPY deploy/frontend/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /dist-avaliacao /srv
COPY --from=demo /app/dist /srv-demo
