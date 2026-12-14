# Tasks 001 — Repository and dev stack

Spec: `spec.md` · Plan: `plan.md` · Created: 2026-12-11

Format: `- [ ] T### [P] description (AC-xx)`. `[P]` = can run in parallel with other `[P]` tasks in the same group.

## Group 1 — API

- [x] T001 Go module, `cmd/api`, `internal/httpserver`: config from env, JSON logging middleware with request id, `/healthz`, 404, graceful shutdown (AC-01, AC-02)
- [x] T002 Tests for `/healthz`, the 404 and the log line (request id, no query string) (AC-02)
- [x] T003 `api healthcheck` mode; `api/Dockerfile` on distroless non-root, base images pinned by digest (AC-03)
- [x] T004 `api/.golangci.yml`; fix findings; `go mod verify` and tidy clean (AC-08)
- [x] T019 Debug log line in `/healthz` and its test (AC-02)

## Group 2 — Web

- [x] T005 [P] Next.js app with strict TypeScript, static export, placeholder page and 404 page, `engines`, `.nvmrc`, `package-lock.json` (AC-01, AC-04)
- [x] T006 [P] ESLint (typescript-eslint type-aware, `eslint-plugin-security`), Prettier, Vitest test of the home page; the npm scripts (AC-04, AC-09)

## Group 3 — Caddy and Compose

- [x] T007 `deploy/caddy/Caddyfile`: site address from env, `/api` stripped to the API, static files, 404 page, cache and security headers (AC-05)
- [x] T008 `web/Dockerfile`: Node build stage, Caddy final stage with the export and the Caddyfile, health check (AC-05)
- [x] T009 `compose.yaml` with `web`, `api`, `db`, health checks, only `web` published on `127.0.0.1`; `.env.example` (AC-06, AC-07)
- [x] T010 Fresh clone: `docker compose up --build --wait`; check `/`, `/api/healthz`, `/api/nope`, `/nope` and the response headers (AC-05, AC-06)

## Group 4 — CI

- [x] T011 `.github/workflows/ci.yml`: triggers, pinned actions, permissions, concurrency, timeouts, `paths-ignore` (AC-10)
- [x] T012 [P] `go` job with coverage in the job summary (AC-08, AC-10)
- [x] T013 [P] `web` job (AC-09, AC-10)
- [x] T014 [P] `lint` job: actionlint with SHA-256 check (AC-10)
- [x] T015 [P] `e2e` job: compose up, URL checks, logs on failure, `down -v` (AC-06, AC-10)

## Group 5 — Docs and checks

- [x] T016 README, `docs/manual-checks.md`, `CHANGELOG.md` (AC-11)
- [x] T017 `product/plan.md` section 2 folders fixed, roadmap ticks, `AGENTS.md` repo layout and commands pointer (AC-01, AC-11)
- [ ] T018 Manual check on macOS and Linux from `docs/manual-checks.md`; CI green on the pull request (AC-06, AC-07, AC-08, AC-09, AC-10)

## Traceability

| AC | Tasks | Proof |
| --- | --- | --- |
| AC-01 | T001, T005, T017 | Review of the tree |
| AC-02 | T001, T002, T019 | Go tests |
| AC-03 | T003, T015 | Compose health check in `e2e` |
| AC-04 | T005, T006, T013 | `web` job |
| AC-05 | T007, T008, T010, T015 | `e2e` URL and header checks |
| AC-06 | T009, T010, T015, T018 | `e2e` job; manual check |
| AC-07 | T009, T018 | Review; manual check |
| AC-08 | T004, T012 | `go` job |
| AC-09 | T006, T013 | `web` job |
| AC-10 | T011 to T015, T018 | CI run on the pull request |
| AC-11 | T016, T017 | Review |
