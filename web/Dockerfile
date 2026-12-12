# Web image: Node builds the static export (D-024), Caddy serves it (D-023).
# Build context is the repo root: docker build -f web/Dockerfile .

# node:26.15.0-alpine; Node major 26 from web/.nvmrc.
# Tag and digest from the Docker Hub registry API (registry-1.docker.io, library/node), 2026-12-12.
FROM node:26.15.0-alpine@sha256:86e5f875d14818ce8131f24a3e8936c20694140045b8f03b645e60534852424e AS build
WORKDIR /app/web
ENV NEXT_TELEMETRY_DISABLED=1
COPY web/package.json web/package-lock.json ./
RUN npm ci --ignore-scripts
COPY web/ ./
RUN npm run build

# caddy:2.11.9-alpine
# Tag and digest from the Docker Hub registry API (registry-1.docker.io, library/caddy), 2026-12-12.
FROM caddy:2.11.9-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0
COPY deploy/caddy/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/web/out /srv
# Run Caddy as a non-root user (D-040). The official image creates no user; it sets
# cap_net_bind_service on /usr/bin/caddy and makes /config/caddy and /data/caddy 1777.
# Port 8080 needs no capability.
RUN addgroup -g 1000 caddy \
 && adduser -D -H -u 1000 -G caddy -s /sbin/nologin caddy \
 && chown -R caddy:caddy /config /data
USER caddy
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 CMD ["wget", "-qO-", "http://127.0.0.1:8080/"]
