# Spec 001 — Repository and dev stack

Status: In progress · Phase: P0 Foundations · Created: 2026-12-11

## Summary

The repository holds only docs. This spec adds the skeleton every later spec builds on:
- the monorepo layout: `web/` (Next.js, TypeScript), `api/` (Go) and `deploy/`;
- a Go API that only answers `/healthz`, and a Next.js app with one placeholder page, built as a static export;
- Caddy serving the export and routing `/api` to the API with the prefix stripped, with the same config as production (D-023, D-024, D-026);
- a development Docker Compose stack (web, API, PostgreSQL) that a fresh clone starts with one command (US-5.4);
- the linters of D-022 and the first CI workflow: lint, Go, Node and a compose end-to-end job;
- the README, `CHANGELOG.md`, `docs/manual-checks.md` and the roadmap ticks.

`/healthz` is here because every service in Compose needs a health check (Article VI). Spec 002 adds the OpenAPI contract, `/readyz` and the generated client types. A later CI and security spec (009) adds the scanners, CodeQL, Dependabot, SonarQube Cloud and the report-only checks (D-022); nightly fuzzing goes with the fetcher spec (003).

## Roadmap items

- Connect the local folder to GitHub; MIT `LICENSE` (D-020); README: the repo and the license were done before this spec; the README is written here and the item is ticked
- Monorepo layout: `web/`, `api/`, `deploy/`
- Development Docker Compose: one command starts everything (US-5.4)
- CI as in D-022: the linters, `go vet`, `tsc` and tests; the rest of that item goes to the CI and security spec (009)

## User stories

| ID | Story | From |
| --- | --- | --- |
| US-5.4 | As a contributor, I want to start the whole system locally with one command. | `product/user-stories.md` |
| — | Style and bug-finder findings fail the build before merge | D-022 |

## Acceptance criteria

| ID | Criterion |
| --- | --- |
| AC-01 | The repository has `web/` (Next.js app), `api/` (Go module `github.com/canmogol/menu.stream/api`, entry point `api/cmd/api`), `deploy/` (Caddy config) and a root `compose.yaml` for the dev stack. `product/plan.md` section 2 names these folders. |
| AC-02 | The API answers `GET /healthz` with `200` and `{"status":"ok"}`; any other path gets `404`. It reads its settings only from environment variables (`PORT`, default `8080`), logs one JSON line per request to stdout with a request id and without the query string (D-037), and stops cleanly on `SIGTERM`. Unit tests cover the handler, the 404 and the log line. At debug level, `/healthz` also logs a `healthz` line with `status=ok`; at the default level it logs nothing extra. |
| AC-03 | The API image is a multi-stage build of a static binary on a distroless non-root base. The binary has a `healthcheck` mode that calls its own `/healthz`, so the image needs no shell or curl. |
| AC-04 | The web app is Next.js with TypeScript (`strict`), `output: "export"` and `images.unoptimized` (D-024). It has one placeholder home page and the exported 404 page, one Vitest test, ESLint (type-aware typescript-eslint, `eslint-plugin-security`), Prettier, an `engines` field and a committed `package-lock.json`. |
| AC-05 | The web image is a multi-stage build: Node builds the export, which is copied into a Caddy image with `deploy/caddy/Caddyfile` (D-024). The Caddyfile takes its site address from `SITE_ADDRESS` (`:8080` in development), routes `/api/*` to the API with `handle_path` (D-026), serves the export for everything else, returns the exported 404 page for unknown paths, sends `Cache-Control: public, max-age=31536000, immutable` for `/_next/static/*` and `no-cache` for HTML, and sets `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin` (D-023). |
| AC-06 | `compose.yaml` runs `web`, `api` and `db` (PostgreSQL, pinned major version). Each has a health check. Only `web` publishes a port, on `127.0.0.1:8080`. On a fresh clone with no env file, `docker compose up --build --wait` brings every service to healthy; `http://localhost:8080/` shows the page and `http://localhost:8080/api/healthz` returns `200`. |
| AC-07 | No secret is in the repository. `db` is reachable only on the Compose network, with a development-only password set in `compose.yaml` and marked as such. `.env.example` lists every variable the stack reads, with no real secret values. |
| AC-08 | Go linters fail the build on a finding: `gofmt`, `goimports`, `go vet` and `golangci-lint` with `revive`, `staticcheck`, `errcheck` and `gosec`; `go mod verify` and a `go mod tidy` diff check; the Go version is pinned in `go.mod` and CI. |
| AC-09 | Web checks fail the build on a finding: `npm ci`, `tsc --noEmit`, ESLint, `prettier --check`, Vitest and `next build`. |
| AC-10 | `.github/workflows/ci.yml` runs on push and pull request to `master` with pinned action versions, `permissions: contents: read`, `concurrency`, `timeout-minutes` on every job and `paths-ignore` for `**/*.md`. Jobs: `go` (AC-08 and `go test -race -cover`, coverage in the job summary), `web` (AC-09), `lint` (actionlint on the workflows, a pinned release checked against its SHA-256) and `e2e` (AC-06 in CI: build, `up --wait`, the two URLs checked, `down -v`). |
| AC-11 | `README.md` says what menu.stream is, links the product docs and gives the local start (`docker compose up --build`), the prerequisites and how to run the checks of AC-08 and AC-09 locally. `docs/manual-checks.md` exists with the check of this spec. `CHANGELOG.md` has an entry. The roadmap ticks the items above. |

## Out of scope

- OpenAPI contract, generated client types, `/readyz`: spec 002.
- Database schema and migrations: the first spec that stores data (ingest).
- Vulnerability scanners (`govulncheck`, `npm audit`, `osv-scanner`, Trivy), CodeQL, Dependabot, SonarQube Cloud, Playwright: the CI and security spec, 009 (D-022); nightly fuzzing: the fetcher spec, 003 (D-022); Playwright with spec 008.
- The ingest worker: no code yet to run; its compose service comes with its spec. The storage service is not built (D-040).
- The production compose file for VM 1 (D-040), TLS, Grafana Alloy: Phase 5.
- UI kit and CSS: spec 008.
- Content-Security-Policy: the site CSP in spec 008 (a Next.js export needs inline-script hashes or nonces); the strict snapshot CSP with the snapshot work (D-016).

## Dependencies and assumptions

- Contributors have Docker with Compose v2; Go and Node are needed only to run the checks outside Docker.
- The dev stack runs the production images and Caddyfile, so the CI `e2e` job also checks what ships (D-037: no staging).

## Open questions

None.
