# Changelog

All notable changes to this project are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Spec 001, repository and dev stack:
  - Go API (`api/`, `cmd/api`, `internal/httpserver`): `GET /healthz`, JSON request logs with a request id and no query string, graceful shutdown on `SIGTERM`, and a `healthcheck` mode; image on distroless non-root (`api/Dockerfile`).
  - Web app (`web/`): Next.js with strict TypeScript, static export, a placeholder page and a 404 page, one Vitest test.
  - Caddy config (`deploy/caddy/Caddyfile`): serves the export, routes `/api/*` to the API with the prefix stripped, sets cache and security headers; web image in `web/Dockerfile`.
  - Dev stack (`compose.yaml`, `.env.example`): `web`, `api` and `db` (PostgreSQL) with health checks; only `web` publishes a port, on `127.0.0.1`.
  - Linters: `golangci-lint` (`api/.golangci.yml`), ESLint with `eslint-plugin-security` and Prettier.
  - CI workflow (`.github/workflows/ci.yml`) with the `go`, `web`, `lint` and `e2e` jobs.
  - README with the local start, the prerequisites and the checks; `docs/manual-checks.md`.
- Agent tooling (`.jharness/`): the `runner` agent for a local model, and the functions `check`, `showLines`, `runLocal` and `specStatus`.

### Changed

- The API logs a debug-level `healthz` line on `GET /healthz` (spec 001, AC-02).
