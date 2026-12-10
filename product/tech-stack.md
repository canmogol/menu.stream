# menu.stream — Tech Stack

Machines (D-009, D-015): VM 1 and VM 2 with 8 Intel CPUs, 24 GB RAM and 100 GB disk each; a Mac mini M1 with 16 GB for the model. Languages are decided (D-008); everything marked Proposed or Open needs the user's OK or its own decision. First markets (D-014, D-028): Turkey, EU, US and Canada, Australia; Asian languages are out of scope for now.
Reasons are in `decisions.md`.

Last updated: 2026-12-11

## Core

| Layer | Choice | Status | Notes |
| --- | --- | --- | --- |
| Web app | TypeScript, Next.js | Accepted (D-008, D-017) | Responsive from 360 px; English only in v0.1; no search-engine goal, so client rendering is fine |
| Backend | Go | Accepted (D-008) | One API service and worker processes |
| Database | PostgreSQL | Accepted (D-013, D-028, D-033) | Full-text search with the `simple` config, `unaccent` and `pg_trgm`; distance by coordinates; also the job queue and sessions |
| API contract | OpenAPI | Accepted (D-012) | Generated TypeScript types |
| License | MIT; public repository | Accepted (D-020) | Never commit secrets; the repo holds only `.env.example` templates |
| Deployment | Docker Compose on two VMs | Accepted (D-009) | See the layout below |
| Sign-in | Google (OAuth / OpenID Connect) | Accepted (D-004) | Opaque session token in PostgreSQL, `__Host-session` cookie, Origin check (D-032); admins in an `admins` table (D-031); other providers later |
| Extraction model | Any OpenAI-compatible server | Accepted (D-003, D-015) | Mac mini M1 16 GB; hosted API for development; model chosen by test in the ingest spec; first candidate Qwen2.5-VL-7B (4-bit), also Gemma 3 12B; server llama.cpp `llama-server` first (D-015, not binding); paid fallback: Claude Haiku, then Sonnet, through Anthropic's API when the Mac mini is down (D-039) |

## Components

| Component | Runs on | Job |
| --- | --- | --- |
| Reverse proxy | VM 1 | Caddy (D-023): TLS, routing (`/api` to the API with the prefix stripped, D-026; everything else to the static web build, D-024), security headers; routes the snapshot subdomain to the API with a strict CSP; no artifact cache (D-025) |
| Web app | VM 1 | The responsive UI |
| API | VM 1 | Reached by the browser at `/api` on the same domain; search, accounts, favorites, ratings, admin, submit endpoint; streams snapshots, files and thumbnails with a menu check per request (D-025) |
| Database | VM 2 | Menus, metadata, users, ratings, favorites |
| Storage | VM 2 | Snapshots, files, thumbnails on local disk behind a `Storage` interface; only the latest snapshot per URL (D-016) |
| Storage service | VM 2 | Serves the `Storage` interface over HTTP to the API on VM 1 over Tailscale (D-027, D-034); the only process touching the storage folder (D-027) |
| Ingest worker | VM 2 | Fetch (D-011), validate, extract, store, thumbnail |
| Model server | Mac mini | OpenAI-compatible, for extraction; runs natively on macOS (D-015); reached by VM 2 over Tailscale (D-034) |

## External services

| Service | Used by | Job |
| --- | --- | --- |
| Grafana Cloud (free tier, EU region) | Grafana Alloy agents on VM 1 and VM 2 | Logs, metrics, synthetic checks and alerts (D-037) |
| Anthropic API (Claude Haiku, Sonnet) | Ingest worker on VM 2 | Paid extraction fallback when the Mac mini has been down for 1 hour; off by default; capped spend (D-039) |

## Ingest pipeline (from the diagram)

| Step | Input | Output |
| --- | --- | --- |
| Validate | Menu data (url + client) | Valid menu data, or a refusal with a reason |
| Extract | Valid menu data | Menu data: HTML single or multi page, PDF or image file |
| Store | Menu data | Snapshot or file, thumbnail, and insert or update of metadata in the database |
| Reply | Stored result | Menu link processed: menu url, snapshot and thumbnail data |

## Libraries (to decide in the specs)

| Area | Status | Notes |
| --- | --- | --- |
| Web framework | Accepted (D-017) | Next.js; UI kit and CSS chosen in spec 008; API types generated with `openapi-typescript` |
| HTML parsing | Accepted (D-021) | `goquery` on `x/net/html`; license checked in the ingest spec |
| PDF text and page rendering | Accepted (D-021) | Poppler tools (`pdftotext`, `pdftoppm`) as separate processes in the worker image, with timeout and memory limit; GPL, never linked |
| Screenshots of pages | Postponed (D-015) | Headless browser rendering is not in v0.1; thumbnails come from images, PDF pages or stored HTML |
| Image handling | Accepted (D-021) | Pure Go (`imaging`, `x/image/webp`) behind an `Imager` interface; libvips possible later |
| Geocoding | Accepted (D-014) | Nominatim behind a `Geocoder` interface; public instance with a cache first |
| Tests | Accepted (D-021) | Go `testing`; Vitest for the web app; Playwright end to end on the compose stack |

## Quality and security checks (D-022)

| Purpose | Go | TypeScript |
| --- | --- | --- |
| Style | `gofmt`, `goimports`, `golangci-lint` (`revive`) | ESLint (typescript-eslint), Prettier, `tsc --strict` |
| Bug finders | `go vet`, `staticcheck`, `errcheck`, `gosec` | type-aware typescript-eslint, `eslint-plugin-security` |
| Vulnerabilities | `govulncheck` | `npm audit --omit=dev` |
| Both and images | `osv-scanner`, Trivy on Docker images | same |
| Build rules | `go mod verify`, tidy diff check | `npm ci`, `engines` |
| Coverage | `go test -cover` | Vitest coverage |

Gates: all of the above fail the build (vulnerabilities at high or critical), except coverage and mutation tests, which are report only. SonarQube Cloud is required and runs on every push and pull request; its quality gate is reported and does not fail the build (D-022). CI: `ci`, `codeql`, `nightly` (Go fuzzing), `release` (Docker images to GHCR), and Dependabot for `gomod`, `npm`, `github-actions` and `docker`.

## Default limits (starting values, configurable)

| Limit | Value |
| --- | --- |
| Fetch timeout | 15 s |
| Redirects | 5 |
| Page or file size | 20 MB |
| Pages per multi-page menu | 10 |
| Page size of results | 20 (cursor paging, D-019) |
| Default sort | Most Relevant (D-019) |
| Minimum items for a valid menu | 3 |
| PDF pages | 20 |
| Minimum image side | 400 px |
| Submissions per user per day | 20 |
| Concurrent jobs per user | 3 |
| Job give-up when the model host is down | 48 hours (D-033) |
| Claude fallback after the model host is down | 1 hour (D-039) |
| Claude fallback budget | $20 per month, $2 per day (D-039) |
| Refetch guard for the same URL | 1 hour (D-035) |
| Search rate limit | 60 per minute per IP (D-036) |
| Session lifetime | 14 days idle, 60 days absolute (D-032) |
| Log retention | 14 days (D-029, D-037) |
| Disk budget | About 25 GB for 100k menus on VM 2's 100 GB disk |
| Price category thresholds | Per currency, in configuration (D-015) |
