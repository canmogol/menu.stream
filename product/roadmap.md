# menu.stream — Roadmap

Features in build order. Each phase ends with a gate it must pass before the next starts. No dates are set yet.
How each feature is specified is in `../plan.md`; why each choice was made is in `decisions.md`.

Last updated: 2026-12-08

---

## Phase 0 — Foundations

- [ ] Connect the local folder to https://github.com/canmogol/menu.stream; MIT `LICENSE` file (D-020); README
- [ ] Monorepo layout: `web/` (TypeScript), `api/` (Go), `deploy/` (compose files)
- [ ] OpenAPI contract skeleton and generated client types (D-012)
- [ ] Development Docker Compose: one command starts everything (US-5.4)
- [ ] CI as in D-022: linters, `go vet`, `tsc`, tests, vulnerability scanners (`govulncheck`, `npm audit`, `osv-scanner`, Trivy), CodeQL, Dependabot, nightly Go fuzzing; coverage report only
- [ ] Health endpoints for each service

**Gate:** a fresh clone starts the whole system locally with one command; CI is green.

## Phase 1 — Ingest

- [ ] Safe URL fetcher (D-011)
- [ ] Validate: the checks and refusal codes of D-018; asynchronous jobs with `pending`, `processed`, `refused`; queue and retry when the model host is down; per-user limits
- [ ] Extract: HTML single and multi page, PDF, image (D-015)
- [ ] Store: snapshot or file, and thumbnail, latest snapshot only (D-016)
- [ ] Metadata in the database: menu items, cuisine, prices, price category, location; insert or update (D-013)
- [ ] Submit endpoint returns the processed menu link: url, snapshot and thumbnail data

**Gate:** 20 real menu links (mixed HTML, PDF, image) are processed; invalid and hostile links are refused; results checked by hand.

## Phase 2 — Search and browse

- [ ] Text search, filters (location, cuisine, price), six sorts and cursor paging (D-019)
- [ ] "Near me" with text fallback (D-006, D-014)
- [ ] Result cards and the menu page with snapshot or file
- [ ] Responsive Next.js web app from 360 px, English only, calling the API at `/api` (D-001, D-017)

**Gate:** anonymous search works on a phone and a desktop; first page under 1 second on the gate data set.

## Phase 3 — Accounts, favorites, ratings

- [ ] Google sign-in and sign-out (D-004)
- [ ] Submit-by-URL form for members
- [ ] Favorites list
- [ ] Ratings and the average review (D-005)

**Gate:** each write action is refused without a session; the review sort uses member ratings.

## Phase 4 — Administration

- [ ] Administrator role
- [ ] Featured flag and Featured sort order
- [ ] Hide or remove a menu

**Gate:** only administrators can feature or hide; hidden menus never appear in search.

## Phase 5 — Deploy and operate

- [ ] Compose files and env templates for the web VM and the data and workers VM (D-009)
- [ ] Model host setup on the Mac mini, private network and API key (D-015)
- [ ] TLS and reverse proxy
- [ ] Structured logs and health checks
- [ ] Backup and restore of the database and stored files to the external volume on VM 2, tested (D-016)
- [ ] DNS and TLS for `menu.stream` and the snapshot subdomain (D-016)
- [ ] Release workflow: a version tag builds Docker images and pushes them to GHCR with attestations (D-022)
- [ ] Deployment guide in the README

**Gate:** two empty VMs are set up from the README alone; a restore from backup is shown to work.

## After v0.1

- [ ] QR image upload (D-002, US-2.6)
- [ ] Mobile app from the web app (D-001)
- [ ] Account deletion (US-3.5)
- [ ] Manual metadata correction by administrators (US-4.3)
- [ ] More sign-in providers
