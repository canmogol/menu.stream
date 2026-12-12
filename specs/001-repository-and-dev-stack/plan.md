# Plan 001 — Repository and dev stack

Spec: `spec.md` · Status: In progress · Created: 2026-12-11

## Approach

- **Layout (AC-01).**
  - `api/`: one Go module, `github.com/canmogol/menu.stream/api`. `cmd/api/main.go` wires config, logger and server; `internal/httpserver/` holds the router, the request-id and logging middleware and the `/healthz` handler. A later binary (`cmd/worker`, the ingest worker of D-040) goes beside `cmd/api`.
  - `web/`: Next.js with the App Router, `src/app/page.tsx` (placeholder) and `src/app/not-found.tsx`.
  - `deploy/caddy/Caddyfile`: the one Caddy config for dev and production (D-023). `deploy/` gets the VM compose files in Phase 5.
  - Root `compose.yaml` for the dev stack, so `docker compose up` works from the clone root.
  - Dockerfiles: `api/Dockerfile` and `web/Dockerfile` (build context `.` for web, so it can copy `deploy/caddy/Caddyfile`).
- **API (AC-02, AC-03).**
  - Standard library only: `net/http` with the Go 1.22+ method patterns (`GET /healthz`), `log/slog` with the JSON handler. No router or logging dependency.
  - Request id: taken from `X-Request-Id` when it is a short token, else 16 random bytes in hex; echoed in the response header and in the log line.
  - Log line per request: time, level, method, path (no query, D-029, D-037), status, duration, request id.
  - `http.Server` with read-header, read, write and idle timeouts; `signal.NotifyContext` for `SIGINT` and `SIGTERM`; `Shutdown` with a 10 s deadline.
  - `api healthcheck` calls `http://127.0.0.1:$PORT/healthz` with a 2 s timeout and exits 0 or 1; Compose uses it as the health check.
  - Image: `golang` build stage with `CGO_ENABLED=0`, `-trimpath`, `-ldflags "-s -w"`; final stage `gcr.io/distroless/static-debian12:nonroot`. Base images pinned by tag and digest.
  - Tests: `httptest` for `/healthz` (status, body, content type), an unknown path (404) and the log line (captured `slog` output has the request id and no query string).
- **Web (AC-04).**
  - `next.config.ts`: `output: "export"`, `images: { unoptimized: true }`, `trailingSlash: false`.
  - `tsconfig.json` with `strict: true`; ESLint flat config with `typescript-eslint` `recommendedTypeChecked` and `eslint-plugin-security`; Prettier with default settings.
  - Vitest with `@testing-library/react` and `jsdom`: the home page renders the name "menu.stream".
  - `engines.node` set to the active LTS major; `.nvmrc` with the same version; CI reads it.
  - Scripts: `build`, `typecheck`, `lint`, `format:check`, `test`.
- **Caddy (AC-05).**
  - `{$SITE_ADDRESS::8080}` as the site address. A port-only address has no hostname, so Caddy serves plain HTTP in development without extra options; production TLS is Phase 5.
  - `handle_path /api/*` → `reverse_proxy api:8080`.
  - `handle`: `root * /srv`, `try_files {path} {path}.html {path}/index.html`, `file_server`, and `handle_errors` 404 → `/404.html`.
  - Headers: `/_next/static/*` immutable for a year; `*.html` and `/` `no-cache`; `nosniff` and `Referrer-Policy` on every response. No CSP yet: a Next.js export uses inline scripts, so the site CSP (hashes or nonces) is chosen in spec 008, and the strict snapshot CSP comes with the snapshot work (D-016).
  - Image: `node` build stage runs `npm ci` and `npm run build`; final stage `caddy` (pinned) copies `web/out` to `/srv` and the Caddyfile to `/etc/caddy/Caddyfile`. Health check: `wget -qO- http://127.0.0.1:8080/` (the Caddy image has BusyBox).
  - The web image runs Caddy as a non-root user (UID 1000, owner of `/config` and `/data`), D-040.
- **Compose (AC-06, AC-07).**
  - `db`: `postgres` pinned major (the current one at implementation), named volume, `pg_isready` health check, no published port. `POSTGRES_PASSWORD` defaults to `dev-only-not-secret` through `${POSTGRES_PASSWORD:-dev-only-not-secret}`; a comment says it is for development only.
  - `api`: built from `api/`, `PORT=8080`, `DATABASE_URL` passed (unused until a spec needs it), `depends_on: db: condition: service_healthy`.
  - `web`: built from the root with `web/Dockerfile`, published on `127.0.0.1:${WEB_PORT:-8080}:8080`, `depends_on: api: condition: service_healthy`.
  - Two networks: `edge` (`web`, `api`) and `data` (`api`, `db`), so Caddy cannot reach the database (D-040). `web` is not on `data`; `db` is not on `edge`.
  - `.env.example`: `WEB_PORT`, `POSTGRES_PASSWORD`, `SITE_ADDRESS`, with comments. `.gitignore` already ignores `.env` and keeps `.env.example`.
- **Linters (AC-08, AC-09).**
  - `api/.golangci.yml` (golangci-lint v2 format): linters `errcheck`, `gosec`, `govet`, `revive`, `staticcheck`; formatters `gofmt`, `goimports` with the module as local prefix.
  - Go version: the current stable release at implementation, in the `go` line of `go.mod` only, read by CI through `go-version-file`. No `toolchain` line: Go drops one equal to the `go` line, and the read-only `go build` then fails (seen in T010; fixed in 910cbb2).
- **CI (AC-10).**
  - Actions pinned by full commit SHA with the version in a comment.
  - `go` job: `actions/setup-go`, `go mod verify`, `go mod tidy` then `git diff --exit-code`, `golangci-lint` (pinned through its action), `go vet ./...`, `go test -race -coverprofile`; `go tool cover -func` total written to `$GITHUB_STEP_SUMMARY`.
  - `web` job: `actions/setup-node` with `node-version-file: web/.nvmrc` and npm cache; the AC-09 scripts.
  - `lint` job: actionlint downloaded from its release, SHA-256 checked, run on `.github/workflows/`.
  - `e2e` job: `docker compose up --build --wait --wait-timeout 180`; `curl -fsS` on `/` (page contains "menu.stream") and `/api/healthz` (`{"status":"ok"}`), a check that `/api/nope` returns 404 from the API and `/nope` the exported 404; on failure, `docker compose logs`; always `docker compose down -v`.
- **Docs (AC-11).** README sections: what it is, status, docs map, local start, checks, reading the logs, license. `docs/manual-checks.md`: start the stack on a clean clone on macOS and Linux and open both URLs. `CHANGELOG.md` in Keep a Changelog form with an `Unreleased` entry. `product/plan.md` section 2: the folder names are fixed. Roadmap ticks. `AGENTS.md` repo layout and commands pointer updated.

## Constitution check

| Article | Question | Result |
| --- | --- | --- |
| I | Is there a spec with numbered acceptance criteria? | Yes: AC-01 to AC-11 |
| II | Are public and signed-in actions separated and checked on the server? | Not affected: the only route is the public `/healthz`; no writes or sessions yet |
| III | Does every fetch of a user URL go through the one fetcher? | Not affected: nothing fetches user URLs |
| IV | Is fetched content parsed, escaped and never run? | Not affected: no fetched content; Caddy sets `nosniff` already |
| V | Is model use behind the OpenAI-compatible interface, with output validated? | Not affected: no model use |
| VI | Does it fit one VM with Docker Compose? | Yes: Compose only; each service has a health check; config from environment variables; the same images and Caddyfile go to VM 1 |
| VII | Are secrets outside the repo and the logs? | Yes: only a marked development password and `.env.example`; `.env` is ignored; logs carry no query strings, headers or cookies |
| VIII | Is location used only on the user's action? | Not affected: no location |
| IX | Is the API contract updated? | Not yet applicable: the contract file starts in spec 002, which documents `/healthz` with `/readyz`; noted so it isn't missed |
| X | Does each AC have a test or manual check? | Yes: see the traceability table in `tasks.md` |

## Checks

- [ ] `go test ./...` and the Go linters pass locally
- [ ] `npm run typecheck`, `lint`, `format:check`, `test` and `build` pass locally
- [ ] `docker compose up --build --wait` on a fresh clone; both URLs answer
- [ ] CI green on the pull request: `go`, `web`, `lint`, `e2e`

## Risks

| Risk | Response |
| --- | --- |
| Article IX: `/healthz` ships before the contract exists | Spec 002 is next and adds it to `openapi.yaml`; the gap is one spec long and named here |
| A fixed dev password looks like a secret to scanners | It is named `dev-only-not-secret`, set only in the dev compose file, and the DB has no published port; production reads it from an env file (Phase 5) |
| Next.js static export and the Caddy rewrite for `/menus/*` don't fit | Not needed yet; spec 008 adds the shell page and the rewrite (D-024) |
| CI compose job is slow (image builds) | Docker layer cache in CI; `timeout-minutes` stops a hang |
| Tool versions drift between local and CI | Go from `go.mod`, Node from `.nvmrc`, golangci-lint and actionlint pinned in CI; README names them |
