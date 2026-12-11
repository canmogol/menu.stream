# menu.stream — Roadmap

Features in build order. Each phase ends with a gate it must pass before the next starts. No dates are set yet.
How each feature is specified is in `plan.md`; why each choice was made is in `decisions.md`.

Last updated: 2026-12-11

---

## Phase 0 — Foundations

- [ ] Connect the local folder to https://github.com/canmogol/menu.stream; MIT `LICENSE` file (D-020); README
- [ ] Monorepo layout: `web/` (TypeScript), `api/` (Go), `deploy/` (Caddy config; production files later), and the dev `compose.yaml` at the root (spec 001)
- [ ] OpenAPI contract skeleton and generated client types (D-012)
- [ ] Development Docker Compose: one command starts everything (US-5.4)
- [ ] CI as in D-022: linters, `go vet`, `tsc`, tests, vulnerability scanners (`govulncheck`, `npm audit`, `osv-scanner`, Trivy), CodeQL, Dependabot; SonarQube Cloud (required); coverage report only (specs 001 and 009)
- [ ] `/healthz` and `/readyz` on the API (`/readyz` checks the database); compose health checks for `web` and `db` (D-037, D-040)
- [ ] SonarQube Cloud organization, project and token as a repository secret (user action; D-022)

**Gate:** a fresh clone starts the whole system with one command; CI is green with the `ci` jobs (go, web, lint, e2e), `codeql`, the D-022 scanners and SonarQube Cloud running on the pull request; Dependabot is enabled; `/api/readyz` answers; the generated client types match `api/openapi.yaml`; the run is recorded in `docs/gates/p0-gate.md`.

## Phase 1 — Ingest

- [ ] Safe URL fetcher (D-011), with the bot User-Agent and robots.txt (D-030); nightly Go fuzzing of the address rules and the URL validation (D-022)
- [ ] Validate: the checks and refusal codes of D-018; asynchronous jobs with `pending`, `processed`, `refused`; job queue in PostgreSQL with retries and a 48 h give-up (D-033); circuit breaker for the model host (D-034); per-user limits from P3 (D-041); 1 hour refetch guard (D-035); fixed cuisine list (D-038)
- [ ] Extract: HTML single and multi page, PDF, image (D-015)
- [ ] Store: snapshot or file, and thumbnail, latest snapshot only (D-016)
- [ ] Metadata in the database: menu items, cuisine, prices, price category, location; insert or update (D-013)
- [ ] Submit endpoint returns the processed menu link: url, snapshot and thumbnail data

**Gate:** 20 real menu links (mixed HTML, PDF, image) are processed; invalid and hostile links are refused; results checked by hand.

## Phase 2 — Search and browse

- [ ] Rate limits in the API (D-036)
- [ ] Text search across the first markets' languages (D-028), filters (location, cuisine, price), six sorts and cursor paging (D-019)
- [ ] "Near me" with text fallback (D-006, D-014)
- [ ] Result cards and the menu page with snapshot or file
- [ ] Responsive Next.js web app from 360 px, English only, calling the API at `/api` (D-001, D-017)

**Gate:** anonymous search works on a phone and a desktop; first page under 1 second on the gate data set.

## Phase 3 — Accounts, favorites, ratings

- [ ] Google sign-in and sign-out (D-004)
- [ ] Submit-by-URL form for members, with the session check and per-user limits (D-041)
- [ ] Favorites list
- [ ] Ratings and the average review (D-005)
- [ ] Account deletion (US-3.5, D-029)
- [ ] Sessions in PostgreSQL with the Origin check against CSRF (D-032)
- [ ] Privacy page and bot page with `contact@menu.stream` (D-029, D-030)

**Gate:** each write action is refused without a session; the review sort uses member ratings; deleting an account removes its sessions, favorites and ratings and keeps its submitted menus without a submitter.

## Phase 4 — Administration

- [ ] Administrator role from the `admins` table, granted by the operator by hand (script, command or SQL), and the `admin_actions` audit table (D-031)
- [ ] Featured flag and Featured sort order
- [ ] Hide or remove a menu; takedown deletes the stored copy and blocklists the URL (D-030)
- [ ] Member reports of menus, if the Phase 4 spec keeps them (D-036)

**Gate:** only administrators can feature or hide; hidden menus never appear in search.

## Phase 5 — Deploy and operate

- [ ] Compose file and env template for VM 1, which runs every service (D-009, D-040)
- [ ] Model host setup on the Mac mini, Tailscale network for VM 1 and the Mac mini, API key (D-015, D-034)
- [ ] Claude fallback, off by default: after 1 hour of Mac mini outage, Haiku then Sonnet on failed validation, $20 monthly and $2 daily caps tracked in `model_usage`, spend alerts; cost per menu measured on the ingest test set (D-039)
- [ ] TLS and reverse proxy
- [ ] Structured logs; Grafana Cloud (free tier) logs, metrics, synthetic checks on `/readyz` and alerts (D-037)
- [ ] Backup and restore of the database and stored files to the external volume mounted on VM 1, tested (D-016, D-040)
- [ ] DNS and TLS for `menu.stream` and the snapshot subdomain (D-016)
- [ ] Release workflow: a version tag builds Docker images and pushes them to GHCR with attestations (D-022)
- [ ] Deployment guide in the README

**Gate:** an empty VM is set up from the README alone; a restore from backup is shown to work.

## After v0.1

- [ ] QR image upload (D-002, US-2.6)
- [ ] Mobile app from the web app (D-001)
- [ ] Manual metadata correction by administrators (US-4.3)
- [ ] More sign-in providers
