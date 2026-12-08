# menu.stream — Decisions

Decision log for menu.stream. Each entry records what was decided, why, and what was rejected.
Status values: **Accepted** (settled), **Proposed** (recommended, not yet confirmed), **Open** (needs an answer before the related work starts).

Last updated: 2026-12-08

---

## Decision index

| ID | Decision | Status |
| --- | --- | --- |
| D-001 | Responsive web app first; a mobile app may be built from it later | Accepted |
| D-002 | A menu QR is assumed to hold a URL; QR upload is after v0.1 | Accepted |
| D-003 | Extraction models are used only through an OpenAI-compatible API; a local model is the target, a hosted one for development | Accepted; amended by D-015 |
| D-004 | Search is anonymous; every other function needs a Google sign-in | Accepted |
| D-005 | Ratings are 1–5 stars from members; "Avg. Customer Review" is their average; "Featured" is set by an administrator | Accepted |
| D-006 | Location: browser geolocation on user action, else text entered by the user | Accepted |
| D-007 | Any signed-in user may submit menus; there is no restaurant owner concept | Accepted |
| D-008 | TypeScript for the web app, Go for the backend | Accepted |
| D-009 | Deploy with Docker Compose on two VMs (web; data plus workers), plus a Mac mini model host | Accepted; amended by D-015 |
| D-010 | Spec-driven development, same layout as jharness.dev | Accepted |
| D-011 | Submitted URLs are untrusted and fetched through one hardened fetcher | Accepted |
| D-012 | Web and API share an OpenAPI contract kept in the repo | Accepted |
| D-013 | PostgreSQL is the database, including full-text search in v0.1 | Accepted |
| D-014 | Geocoding: Nominatim behind a `Geocoder` interface, public instance with a cache first; first markets set | Accepted |
| D-015 | Extraction: parse HTML and PDF text, vision model for images, schema-validated output, price category computed; model on a Mac mini | Accepted |
| D-016 | Snapshots, files and thumbnails on VM 2's disk behind a `Storage` interface; only the latest snapshot per URL; snapshots on their own subdomain | Accepted; amended by D-025 |
| D-017 | Next.js (TypeScript), English-only UI, client-rendered pages (no search-engine goal); the browser reaches the API through `/api` on the same domain | Accepted; amended by D-024 |
| D-018 | A valid menu: a reachable single-restaurant page, PDF or image with at least 3 named items; asynchronous submission; goes live automatically; 20 submissions per user per day | Accepted |
| D-019 | Six sorts defined with stable tie-breaks; plain average for the review sort; Latest is last updated; distance shown with Near me, used only in Most Relevant; cursor paging | Accepted |
| D-020 | MIT license; public repository at github.com/canmogol/menu.stream; free project, no trademark | Accepted |
| D-021 | Libraries: goquery for HTML, poppler tools for PDF, pure-Go images behind an `Imager` interface; Go `testing`, Vitest and Playwright for tests | Accepted |
| D-022 | Quality and security checks in CI modeled on jharness.dev: linters and vulnerability scanners fail the build, Sonar, coverage and mutation tests are report only | Accepted |
| D-023 | Caddy is the reverse proxy on VM 1: automatic TLS, routing, static files, security headers | Accepted |
| D-024 | The web app is a Next.js static export served by Caddy; menu pages at `/menus/{id}` through a rewrite to one shell page | Accepted |
| D-025 | The API streams snapshots, files and thumbnails through the `Storage` interface, with a menu check per request; rate limiting later | Accepted |
| D-026 | Caddy strips `/api`; API routes have no prefix; a public base path setting builds links | Accepted |
| D-027 | An internal storage service on VM 2 implements `Storage` over HTTP on the private network; the API on VM 1 calls it | Accepted |

---

## D-001 — Responsive web first

**Decision.** v0.1 is one responsive web app (from 360 px wide). No native mobile app. A mobile app may be built from the web app later, for example as a PWA or a wrapper.

**Why.** One code base reaches phones and desktops fastest.

**Rejected.** Native apps first: two more code bases before the product is proven.

**Source.** User, 2026-12-08 ("only responsive web, no mobile initially").

## D-002 — QR is a URL

**Decision.** Until real restaurant QR menus are found, a QR is assumed to contain a URL. The diagram's QR flow (1. upload QR image, 2. QR metadata) is not in v0.1; submitting the URL is the same flow.

**Why.** Most of the time it is just a URL. Decoding images adds work with no proven need.

**Source.** User, 2026-12-08.

## D-003 — Extraction model behind an OpenAI-compatible API

**Decision.** Where a model is used for extraction, it is called through an OpenAI-compatible API with the base URL, model name and key from configuration. The starting point is a local model hosted on one of our VMs. Output is validated against a schema before storing.

**Why.** Any compatible model, local or hosted, can be swapped in without code changes.

**Amended by D-015.** The local model runs on a Mac mini, not on a VM; development and the gate check may use a hosted compatible API.

**Source.** User, 2026-12-08 ("a local model hosted on one of our VMs … openai api supporting").

## D-004 — Anonymous search, Google sign-in for the rest

**Decision.** Search, filters, sort and menu pages need no account. Submitting menus, favorites and ratings need a Google (Gmail) sign-in. Other providers may come later.

**Source.** User, 2026-12-08.

## D-005 — Ratings and Featured

**Decision.**
- A member gives a menu 1 to 5 stars; one rating per member per menu, changeable.
- "Avg. Customer Review" sorts by the average of those ratings (a number out of 5).
- "Featured" is a flag set by an administrator.

**Sorting details.** See D-019: unrated menus sort last; Featured is ordered by when it was set.

**Source.** User, 2026-12-08.

## D-006 — Location

**Decision.**
- "Near me" asks the browser Geolocation API, only when the user taps it.
- If it is denied or unavailable, the user types a city or area.
- Menus store coordinates (when known) and the location text. Filter by distance when coordinates exist, by text otherwise.
- Anonymous search locations are not stored.

**Geocoding.** See D-014.

**Source.** User, 2026-12-08 ("browser's api … otherwise, whatever the user enters"); suggestion by the agent.

## D-007 — No owners

**Decision.** Any signed-in user can submit a menu. There are no restaurant owner accounts, claims or verification. Administrators curate.

**Source.** User, 2026-12-08.

## D-008 — TypeScript and Go

**Decision.** Web app in TypeScript, backend (API and workers) in Go.

**Source.** User, 2026-12-08.

## D-009 — Two VMs with Docker Compose

**Decision.**
- **VM 1, web:** reverse proxy, web app, API.
- **VM 2, data and workers:** database, storage, ingest workers (fetch, extract, thumbnails).
- **Mac mini (M1, 16 GB), model host:** the OpenAI-compatible model server, added by D-015. It runs natively on macOS, not in Compose.
- VM 1 and VM 2 are alike: 8 Intel CPUs, 24 GB RAM, 100 GB disk.
- Each VM has its own compose file and env file. No other orchestrator in v0.1.

**Why.** Simple to run and recover with two VPSs.

**Amended by D-015.** A third machine, the Mac mini, hosts the model. Only VM 2's workers call it, over a private network with an API key.

**Source.** User, 2026-12-08.

## D-010 — Spec-driven development

**Decision.** Layout as in jharness.dev: `product/` (mission, constitution, decisions, roadmap, tech-stack), `user-stories.md`, `plan.md`, `specs/NNN-<slug>/` with `spec.md`, `plan.md`, `tasks.md`, and `CLAUDE.md`. No production code without a spec.

**Source.** User, 2026-12-08.

## D-011 — Untrusted URLs

**Decision.** One fetcher for user URLs: http and https only; blocks private, loopback, link-local and metadata addresses, also after redirects and DNS; limits redirects, size and time; no credentials. Snapshots are served with a strict Content-Security-Policy and no scripts, ideally from a separate origin.

**Why.** Users submit arbitrary links; without this the server can be used to reach our network.

**Source.** Proposed by the agent; accepted by the user, 2026-12-08.

## D-012 — OpenAPI contract

**Decision.** The API is described in an OpenAPI file in the repo; the TypeScript client types are generated from it; changes to either go in the same pull request.

**Why.** Two languages need one source of truth.

**Source.** Proposed by the agent; accepted by the user, 2026-12-08.

## D-013 — PostgreSQL

**Decision.** PostgreSQL for all data, including full-text search and, if needed, PostGIS or plain latitude/longitude math for distance. A separate search engine only if measurements show a need.

**Why.** One database to run on VM 2; enough for the first catalog sizes.

**Rejected.** Elasticsearch or OpenSearch in v0.1: more to run on two VMs.

**Source.** Proposed by the agent; accepted by the user, 2026-12-08.

## D-014 — Geocoding with Nominatim behind an interface

**Decision.**
- A `Geocoder` interface in the backend: text to coordinates (menu addresses at ingest, typed locations at search) and coordinates to a place name.
- First implementation: the public Nominatim instance, with a cache and at most 1 request per second, honoring its usage policy and attribution. Coarse results are enough at the start.
- Coordinates are stored on the menu, so each address is geocoded once.
- Later: a self-hosted Nominatim (regional extract) on VM 2, or another provider, without changing callers.
- Place suggestions while typing are nice to have and postponed; the location box is a plain text field in v0.1.
- Menus without a usable address have no coordinates and match only by location text.

**First markets, in order.** Turkey, the EU, US and Canada, Australia, then Far East Asia. This means many languages and currencies: the ingest and search specs must not assume English or one currency (price category is relative to the menu's own currency).

**Why.** Free and enough for a low volume; the interface keeps a move to self-hosting cheap.

**Rejected.** Paid providers now: cost and storage terms for no proven need. Self-hosting now: heavy for one VPS across all target regions.

**Source.** User, 2026-12-08 ("Nominatim: public instance: cache for the initial implementation … Behind an interface is OK … suggesting places … postpone it").

## D-015 — Extraction and the model host

**Decision.**
- **HTML.** Fetch and parse; strip scripts, navigation and ads; follow links to menu pages or PDFs on the same site, up to 10 pages. The cleaned text goes to the model, which returns structured JSON.
- **PDF.** Use the text layer first, then the model as for HTML. A scanned PDF is rendered to page images and handled as images.
- **Image.** Sent to a vision-capable model through the OpenAI-compatible API. OCR is a later fallback if needed.
- **Headless browser rendering of JavaScript pages is postponed.** A page without menu content in its plain HTML is refused with a reason.
- **Schema.** The model returns: name, cuisines, currency, location text, language, and items (name, price, optional section). Output that fails the schema is refused and never stored.
- **Price category is computed by us**, not guessed by the model: from the item prices and the menu's currency, with thresholds per currency in configuration. The formula is set in the ingest spec.
- **Model host.** A remote Mac mini (M1, 16 GB) runs the OpenAI-compatible server natively on macOS. VM 2's workers call it over a private network (for example a VPN) with an API key. Candidates are small multilingual vision models; the ingest spec picks one by testing a sample set that covers Turkish, other EU languages and Far East scripts.
- **Development and the gate check** may use a hosted OpenAI-compatible API; the local model is the target.

**Model candidates (not binding).** A shortlist for the ingest spec to test; the model is chosen by that test, not by this list. Compiled by the agent from its own knowledge, not checked against the web: confirm that newer releases haven't overtaken these before testing. Speeds are the agent's rough estimates, not measurements.

- **Budget on the Mac mini (M1, 16 GB).** About 10–11 GB for the model, vision encoder and context; memory bandwidth about 68 GB/s. Estimated generation speed at 4-bit: a 7B model around 10–18 tokens/s, a 12B around 6–10. Ingest is asynchronous (D-018), so slow is acceptable; one job at a time.
- **One vision-language model for everything.** HTML and PDF text go in as text, images and scanned pages as images. Two models do not both stay loaded on 16 GB.

| Candidate | About size at 4-bit | Notes |
| --- | --- | --- |
| Qwen2.5-VL-7B-Instruct (primary) | 5–6 GB | Strong OCR and document reading; good multilingual, including CJK and Turkish; Apache-2.0 for the 7B; cap the image resolution because image tokens grow with it |
| Gemma 3 12B (QAT) | about 8 GB | Wide language coverage, built-in vision; slower, little headroom on 16 GB; Gemma terms of use, not OSI |
| Gemma 3 4B | about 3 GB | Fast, vision; weaker extraction accuracy |
| Qwen3-8B (text only) | about 5 GB | Good JSON and multilingual text; no vision, so it could serve only the text path |
| Llama 3.2 Vision 11B | about 7 GB | Weaker on Turkish and CJK |

- **Test set and measures.** About 30 real menus covering Turkish, other EU languages and Far East scripts, mixed HTML, PDF and image. Measure: JSON validity, `is_menu` accuracy, item and price accuracy, currency, and latency per source type.
- **Reference baseline.** Run the same set through a hosted OpenAI-compatible model to see what the local model loses.
- **Server on the Mac mini (not binding).** llama.cpp `llama-server` is the first choice: an OpenAI-compatible API, output constrained to our JSON schema with grammars (this backs the schema check above), images through a multimodal projector. Ollama (simpler to run) and MLX-based servers (often faster on Apple Silicon) are alternatives. Settings to start with: 8–16k context, one parallel request, an API key, reachable only on the private network.
- **Multi-page menus.** Chunk per page and merge the results. Up to 10 pages can take 10+ minutes per menu (estimate); the job queue absorbs it.

**Why.** The VMs have no GPU, so a vision model is not realistic on them. A Mac mini's unified memory fits a quantized 7B to 12B model. Computed price categories are reproducible and need no model call.

**Consequence.** The Mac mini is a single point of failure for ingest, so ingest jobs are queued and retried when it is unreachable; search is unaffected (set in the ingest spec).

**Rejected.** A model on the VMs (CPU only, slow). Model-guessed price category (not reproducible). Headless browser now (heavy for the VMs, and not proven necessary).

**Source.** User, 2026-12-08 ("remote MacMini M1 16GB to run the model … VMs are the same: 8 intel CPUs, 24GB ram, 100GB disk"; hosted API for development acceptable; postpone the headless browser; compute the price category).

## D-016 — Storage on VM 2's disk

**Decision.**
- **Stored per menu.**
  - Snapshot (HTML): a sanitized copy of the page text and structure, scripts removed; one entry per page of a multi-page menu. It is not a screenshot, since the headless browser is postponed (D-015).
  - File (PDF or image): the original, within the 20 MB limit.
  - Thumbnail: HTML uses the logo or `og:image` if found, else a generated text card; PDF uses page 1; an image uses a resized copy. About 400 px wide, WebP or JPEG.
- **A `Storage` interface** in the backend; the first implementation is plain files on VM 2's disk with content-hash paths (`ab/cd/<sha256>`). An S3-compatible store can replace it later without changing callers.
- **Only the latest snapshot per menu URL** is kept. A resubmitted URL replaces the previous snapshot; no versions in v0.1.
- **Serving.** VM 1's reverse proxy reads artifacts from VM 2 over the private network and caches thumbnails. Snapshots are served from a separate subdomain of `menu.stream` (for example `snap.menu.stream`) with a strict Content-Security-Policy and no scripts (constitution Article IV). Original PDFs and images are served with `Content-Disposition` and `X-Content-Type-Options: nosniff`.
- **Backups.** An external storage volume is mounted on VM 2. Database dumps and a file sync go there; restore is tested in P5.
- **Budget.** About 200 KB per menu on average plus about 30 KB for the thumbnail: roughly 100k menus in 25 GB of the 100 GB disk.

**Why.** Simplest to run on two VMs; the interface keeps a later move cheap.

**Rejected.** MinIO now: one more service to run and back up. Provider object storage: cost and a vendor for no proven need. Keeping snapshot versions: disk use with no story that needs it.

**Source.** User, 2026-12-08 ("acceptable, let's use an interface and VM2 disk"; owns `menu.stream` and can add subdomains; "start with the latest snapshot"; "mount an external storage to VM2").

**Amended by D-025 (2026-12-08).** The API, not the proxy, serves snapshots, files and thumbnails; there is no proxy cache. Snapshots stay on their own subdomain with a strict CSP.

## D-017 — Next.js, English only, same-domain API

**Decision.**
- **Framework.** Next.js with TypeScript for the web app.
- **Search-engine visibility is not a goal.** Pages may be client-rendered. Server-side rendering is allowed where it helps (for example a faster first paint on phones) but is not required. Whether VM 1 serves a static export or runs a Node container is decided in spec 008, preferring the simpler one that works.
- **UI language.** English only in v0.1. Interface strings still live in one place, so another language can be added later (D-014 markets are many; menu content is shown as extracted).
- **API access.** The browser calls the Go API through `/api` on the same domain, via VM 1's reverse proxy: no CORS rules, first-party cookies for the session (D-004).
- **API client.** TypeScript types are generated from the OpenAPI file (D-012), for example with `openapi-typescript`.
- **Later.** A PWA is the first step toward a mobile app (D-001). UI kit and CSS are chosen in spec 008.

**Why.** Next.js is accepted by the user and keeps the path to a PWA or wrapper open. With no search-engine goal, nothing forces server rendering, so the deployment can stay simple.

**Alternatives considered.** Plain SPA (Vite + React), SvelteKit and Astro: the user chose Next.js.

**Rejected.** Direct browser calls to the API with CORS: extra rules and third-party cookie problems. Several UI languages now: not needed yet.

**Source.** User, 2026-12-08 ("Next.js is fine"; "not interested in search-engine visibility"; "English only for starters"; "same domain via proxy, i.e., /api").

**Settled by D-024 (2026-12-08).** VM 1 serves a static export from Caddy; no Node container.

## D-018 — What a valid menu is, and how submission works

**Decision.** Checks run in this order; the first failure refuses the link and nothing is stored.

| # | Check | Refusal code |
| --- | --- | --- |
| 1 | The URL is http or https and passes the fetcher rules (D-011) | `invalid_url`, `blocked_address` |
| 2 | Reachable: status 200 within 15 s and 5 redirects | `unreachable` |
| 3 | Type is HTML, PDF, JPEG, PNG or WebP | `unsupported_type` |
| 4 | At most 20 MB; PDFs at most 20 pages; images at least 400 px on the short side | `too_large`, `too_small` |
| 5 | After extraction the model says `is_menu` and the schema holds at least 3 items, each with a name | `not_a_menu` |
| 6 | The same URL exists: update it. The same content hash on another URL: link to the existing menu | not a refusal |

- **One restaurant per link.** Pages listing many restaurants (delivery sites, aggregators) are refused as `not_a_menu` in v0.1.
- **Prices are optional.** A menu without prices is valid and searchable by text; its price category is unknown, so it's left out of the price filter and the cost sorts.
- **Asynchronous.** The API returns a job id at once. The client polls for `pending`, `processed` or `refused`. On success the result is "menu link processed": url, snapshot and thumbnail data.
- **Model unavailable** (Mac mini down, D-015) is not a refusal: the job stays `pending` and is retried.
- **Reasons** are fixed codes with a short English message.
- **Live automatically.** A processed menu is searchable at once, without confirmation by the submitter. Administrators can hide bad ones (US-4.2).
- **Abuse limits, configurable.** 20 submissions per user per day; 3 concurrent jobs per user.

**Why.** Cheap checks first keep the model calls for plausible menus. Automatic go-live keeps the flow simple, with administrators as the safety net.

**Rejected.** Aggregator pages now (many restaurants per page: a different extraction problem). Requiring prices (many real menus have none). Submitter confirmation before go-live (more UI for little gain).

**Source.** User, 2026-12-08 ("3 is a good threshold, priceless menus are OK"; "refuse for v0.1"; "20 submissions per user per day is OK"; "go live automatically"). Checks and codes proposed by the agent.

## D-019 — Sort orders and paging

**Decision.** The default sort is Most Relevant. Every sort ends with the menu id as the last tie-break, so order is stable.

| Sort | Rule |
| --- | --- |
| Most Relevant | With text: full-text rank (name, cuisine, items), then featured, then average rating. Without text but with Near me: nearest first. Otherwise: featured, then average rating, then last updated. |
| Featured | Featured menus first, newest featuring first (the time the administrator featured it); then the rest in Most Relevant order. |
| Cost: Low to High | Computed price category ascending (`$`, `$$`, `$$$`), then median item price within the same currency. Menus without prices go last. |
| Cost: High to Low | The reverse; menus without prices still go last. |
| Avg. Customer Review | Plain average rating descending, then rating count descending. Unrated menus go last. |
| Latest | Last updated descending: the last successful submission or resubmission. |

- **Plain average**, not a damped one: a menu with one 5-star rating can rank above one with 4.8 over 200 ratings; the count tie-break only helps on equal averages. The page shows the average and the count.
- **Currencies.** Cost sorts use the price category, which is relative to each menu's currency (D-015). The median price breaks ties only within the same currency.
- **Near me.** Cards show the distance when coordinates are known. Distance is not a sort option; it only orders results inside Most Relevant (D-006).
- **Paging.** Keyset (cursor) paging, 20 results per page, so results stay stable while menus are added.

**Why.** Simple, explainable rules; a stable order that does not shift between pages.

**Rejected.** A damped (Bayesian) average: more to explain, not wanted now. First-created for Latest. A distance sort: not asked for.

**Source.** User, 2026-12-08 ("Yes" to the rules, unrated and price-less menus last; "plain average"; "last updated"; "do recommendation" for distance). Rules proposed by the agent.

## D-020 — MIT license, public repository

**Decision.**
- **License.** MIT, for the code and the docs.
- **Repository.** Public, at https://github.com/canmogol/menu.stream. The local folder is not connected to it yet; connecting it is a Phase 0 task.
- **Free project.** No ads or premium features are planned. No trademark is claimed on the name "menu.stream".
- **Consequence of a public repo.** Nothing secret may ever be committed (constitution Article VII): OAuth secrets, API keys, database passwords and the Mac mini's key live in environment files outside the repo. The repo holds only templates such as `.env.example`.

**Why.** Simplest and most permissive; matches jharness.dev; the project is free and community-minded.

**Rejected.** AGPL-3.0 (blocking hosted forks is not wanted). Apache-2.0 (the patent grant is not needed). Proprietary (the repo is public and free).

**Source.** User, 2026-12-08 ("public repo … https://github.com/canmogol/menu.stream"; "a free project"; "MIT"; "no trademark").

## D-021 — Libraries for parsing, PDF, images and tests

**Decision.**
- **HTML parsing.** `goquery` (BSD-3) on top of `golang.org/x/net/html`.
- **PDF.** The poppler command-line tools in the ingest worker image: `pdftotext` for the text layer and `pdftoppm` for page rendering (thumbnails, scanned PDFs). Poppler is GPL, so it is only run as a separate process and never linked into our code; this stays compatible with the MIT license (D-020).
  - It runs through one wrapper with a typed argument list (never a shell string), a timeout and a memory limit, in the worker container, which has no outbound network except what D-011 allows.
  - PDFs come from untrusted URLs; the 20-page and 20 MB limits (D-018) apply before poppler runs.
- **Images.** Pure Go (`disintegration/imaging` and `golang.org/x/image/webp`) behind an `Imager` interface, to resize and encode thumbnails. A faster library such as libvips can replace it later without changing callers.
- **Tests.** Go `testing` for the backend, Vitest for the web app, Playwright for end-to-end tests on the compose stack.

**Why.** Pure Go and one well-known tool keep the worker image small and the build simple; each choice sits behind a wrapper or interface, so it can change.

**Rejected.** Pure-Go PDF rendering (weak page rendering). libvips now (a C dependency for a speed gain not yet needed).

**Source.** Proposed by the agent; accepted by the user, 2026-12-08 ("record them as D-021; I accept your proposals"). The wrapper, limits and goquery over plain `x/net/html` were my choices within the accepted proposals; the license check of each library is part of the ingest spec.

## D-022 — Quality and security checks in CI

**Decision.** The checks of jharness.dev (specs 102, 103, 106) carried over to Go and TypeScript. jharness.dev's Java plugins (Checkstyle, SpotBugs, OWASP dependency-check) are not used.

| Purpose | Go | TypeScript |
| --- | --- | --- |
| Style | `gofmt`, `goimports`, `golangci-lint` with `revive` | ESLint with typescript-eslint, Prettier, `tsc --strict` |
| Bug finders | `go vet`, `staticcheck`, `errcheck`, `gosec` (through `golangci-lint`) | type-aware typescript-eslint rules, `eslint-plugin-security` |
| Known vulnerabilities | `govulncheck` | `npm audit --omit=dev` |
| Both, plus images | `osv-scanner` on `go.mod` and `package-lock.json`; Trivy on the Docker images | same |
| Build rules | `go mod verify` and a `go mod tidy` diff check; pinned Go version | `npm ci`; `engines` field |
| Coverage | `go test -cover` | Vitest coverage |

- **Fail the build:** formatting, linters, `go vet`, `tsc`, tests, and high or critical findings from `govulncheck`, `npm audit`, `osv-scanner` and Trivy.
- **Report only at first:** coverage in the job summary, mutation tests (optional later: Stryker for TypeScript), and SonarQube Cloud if the user asks for it. A report-only check gets a one-week trial and then a gate or is dropped, as in jharness.dev D-139.
- **Workflows**, as in jharness.dev:
  - `ci` with pinned action versions, `permissions: contents: read`, `concurrency`, `timeout-minutes` on every job and `paths-ignore` for `**/*.md`. It has a lint job whose tools are pinned releases checked against their SHA-256, a Go job, a Node job and a compose end-to-end job.
  - `codeql`: `security-extended` for `go` and `javascript-typescript`, on push, pull request and weekly.
  - `nightly`: Go native fuzzing (`go test -fuzz`) of the fetcher's address rules and the URL validation.
  - `release`: a version tag builds the Docker images and pushes them to GHCR with attestations; the deploy to the VMs is documented.
  - Dependabot, weekly, for `gomod`, `npm`, `github-actions` and `docker`, with major upgrades in their own pull requests.
- **Where the work goes.** Spec 001 (repository and dev stack) sets up linters and the first CI; a new CI and security spec adds scanners, CodeQL, Dependabot, nightly fuzzing and the report-only checks.

**Why.** Catches bugs and vulnerable dependencies before merge, and uses the proven jharness.dev setup. dependency-check is a Java tool that needs an NVD API key, is slow and matches Go and npm packages poorly; `govulncheck` (Go vulnerability database) and `osv-scanner` (OSV) fit better.

**Rejected.** Checkstyle, SpotBugs and OWASP dependency-check (Java tools). Report-only for vulnerabilities (the repo is public and ships to the internet).

**Source.** Proposed by the agent from a read of jharness.dev's `.github/` and root `pom.xml` (not decisions D-135 and D-136, specs 102, 103 and 107, which I did not read); accepted by the user, 2026-12-08 ("I accept the proposals"). Sonar is optional because the user did not answer that question; the placement in spec 001 plus a new CI spec was in the accepted proposal.

## D-023 — Caddy as the reverse proxy

**Decision.**
- Caddy runs on VM 1 in Docker Compose and is the only service with published ports (`80`, `443`).
- Jobs: TLS with automatic certificates for `menu.stream` and the snapshot subdomain (D-016); redirect from HTTP plus HSTS; routing (D-026); serving the static web build (D-024); security headers (CSP, `X-Content-Type-Options`, `Referrer-Policy`).
- The API is reachable only on the internal Compose network.
- The dev stack runs the same Caddy config, so routing is the same in development and production.

**Why.** Built-in certificates and a short config; one process serves files and proxies.

**Alternatives considered.** nginx: mature, with a built-in proxy cache, but needs certbot and a longer config; no proxy cache is needed because the API streams artifacts (D-025). Traefik: cannot serve static files, and its service discovery buys nothing for two fixed services.

**Source.** Proposed by the agent; accepted by the user, 2026-12-08 ("Caddy is OK").

## D-024 — Static export of the web app

**Decision.**
- `next build` with `output: "export"`. A multi-stage Dockerfile copies the output into the Caddy image; no Node process runs on VM 1. This settles the open point of D-017.
- No Next.js middleware, API routes or image optimization (`images.unoptimized`); thumbnails are already resized (D-016).
- Menu pages use the path `/menus/{id}`. The build has one shell page for it; Caddy rewrites `/menus/*` to that shell, and the page reads the id on the client.
- Unknown paths get the exported 404 page.
- Caching: hashed files under `/_next/static/` get `Cache-Control: public, max-age=31536000, immutable`; HTML gets `no-cache`.
- Authorization stays in the Go API (constitution).
- If server rendering is ever needed, a `web` container (`output: "standalone"`) replaces the static files behind the same routes.

**Why.** No search-engine goal (D-017), so nothing needs server rendering; one container fewer on VM 1.

**Rejected.** A Node container (`next start`) now: a runtime with no need. A query route (`/menu?id=123`): the user preferred path URLs.

**Source.** Proposed by the agent; accepted by the user, 2026-12-08 ("I would prefer static exports"; "A path route, /menus/123 is OK").

## D-025 — The API streams stored artifacts

**Decision.**
- The Go API serves snapshots, files and thumbnails through the `Storage` interface (D-016). Endpoint paths are fixed in the OpenAPI file (D-012), for example `/menus/{id}/snapshot`, `/menus/{id}/file` and `/menus/{id}/thumbnail`.
- Every request checks the menu first: a hidden or removed menu gets 404 at once.
- The API sets the headers from the stored metadata: `Content-Type`, `Content-Disposition` for PDFs and images, `X-Content-Type-Options: nosniff`, `ETag` and `Cache-Control`. Range and conditional requests go through `http.ServeContent`.
- Snapshots are served only on the snapshot subdomain (D-016): Caddy routes it to the API's snapshot endpoint and adds a strict CSP with no scripts. The API never serves snapshot HTML on `menu.stream`.
- The session cookie is host-only (no `Domain` attribute), so it is never sent to the snapshot subdomain.
- Thumbnails are cached by browsers through `ETag` and `Cache-Control`; there is no proxy cache.
- Later: rate limiting and throttling of these endpoints, in their own spec.
- The API reaches the files on VM 2 through the internal storage service (D-027).

**Why.** Access is checked on every request, so hiding a menu works at once; headers are set in one place; a later S3-compatible store stays invisible behind `Storage`.

**Alternatives considered.** A read-only file server on VM 2 behind Caddy: faster and no Go code on the byte path, but no check per request, so a hidden menu stays reachable by its hash path.

**Source.** Options by the agent; the user chose the API, 2026-12-08 ("Let's do B. The API streams the files. Later we can add rate-limiting/throttling").

## D-026 — Caddy strips `/api`

**Decision.**
- Caddy routes `menu.stream/api/*` to the API with `handle_path`, which strips the prefix. API routes are `/search`, `/menus/{id}` and so on.
- The OpenAPI `servers` URL is `/api` (D-012), so the generated client types keep the prefix.
- The API builds links and `Location` headers from a public base path setting (for example `PUBLIC_BASE_PATH=/api`).
- The session cookie sets `Path=/`.
- The dev stack strips the prefix the same way (D-023).

**Why.** The API's routes don't depend on where the proxy mounts it.

**Source.** Proposed by the agent; accepted by the user, 2026-12-08 ("We can strip it").

## D-027 — Internal storage service on VM 2

**Decision.**
- A small Go service on VM 2 (for example `api/cmd/storaged`, same Go module) is the only process that touches the storage folder.
- It offers the `Storage` interface (D-016) over HTTP: `PUT`, `GET` (with range and `ETag`), `HEAD` and `DELETE` on `/objects/{hash}`.
- The API on VM 1 uses a remote implementation of `Storage` that calls it; handlers don't know the files are on another machine.
- It knows nothing about menus and has no access rules: the API checks the menu (D-025) before calling it.
- It listens only on VM 2's private interface; the firewall allows only VM 1; Caddy never routes to it.
- Calls between the VMs carry a shared token from an environment variable (or mTLS, chosen in the spec).
- The ingest worker on VM 2 uses either the local `Storage` implementation or this service; the storage spec decides.
- It runs in VM 2's Docker Compose with a health check.

**Why.** The `Storage` interface stays the only way to the files, so a later S3-compatible store replaces the remote implementation; all access rules stay in the API on VM 1; VM 2 stays off the public path; D-009 is unchanged.

**Alternatives considered.** NFS mount of the storage folder on VM 1: no new code, but mounts hang when the network drops and add a protocol to secure. Artifact endpoints of the API on VM 2, routed by Caddy: no extra hop, but splits the API and its access checks across two VMs and changes D-009.

**Source.** Options by the agent; the user chose the internal storage service, 2026-12-08 ("A. Internal storage service").

---

## Questions and answers

| # | Question | Answer | Why it mattered | Decision |
| --- | --- | --- | --- | --- |
| Q1 | Native mobile, responsive web, or both? Is QR in v0.1? | Responsive web only; mobile app maybe later from the web app | Scope of v0.1 | D-001 |
| Q2 | What does the QR encode? | Mostly a URL; assume a URL until real QR menus are found | Cuts the QR flow | D-002 |
| Q3 | How are items and prices read; is a model allowed? | Open; maybe a local OpenAI-compatible model on our VM | Extraction design | D-003, D-015 |
| Q4 | What do Sign in and Favorites need; is search anonymous? | Anonymous search; Google sign-in for the rest | Access rules | D-004 |
| Q5 | What do Featured and Avg. Customer Review mean? | Members rate 1–5; the average is the review. Administrator sets Featured | Sort definitions | D-005 |
| Q6 | How is location found? | Browser API if possible, else user text; the agent suggested a "Near me" button with a text fallback | Location UX | D-006, D-014 |
| Q7 | Who uploads; what is valid? | Any user, no owners; "valid" not defined yet | Roles | D-007, D-018 |
| Q8 | Stack, hosting, license? | TypeScript and Go; two VPS with Docker Compose (web, data) | Architecture | D-008, D-009 |
| Q9 | Confirm D-011 to D-013? | Yes, all three | Fetcher, contract and database are settled | D-011, D-012, D-013 |
| Q10 | Which geocoder, which regions, suggestions as you type? | Nominatim public with a cache behind an interface; Turkey, EU, US/Canada, Australia, then Far East Asia; suggestions later | Geocoding design, language and currency scope | D-014 |
| Q11 | VM specs, hosted model for development, headless browser, price category? | A Mac mini M1 16 GB hosts the model; VMs are 8 CPUs, 24 GB, 100 GB; hosted API for development is fine; postpone the headless browser; compute the price category | Where the model runs; extraction scope | D-015 |
| Q12 | Where do files live, which domain, how many snapshot versions, where do backups go? | VM 2 disk behind an interface; subdomains of `menu.stream`; latest snapshot only; an external volume mounted on VM 2 | Storage and serving design | D-016 |
| Q13 | Is Next.js fine; is search-engine visibility needed; which UI languages; how does the browser reach the API? | Next.js is fine; no search-engine goal; English only; same domain through `/api` | Rendering mode, i18n scope, cookies and CORS | D-017 |
| Q14 | Is 3 items the right threshold; are price-less menus OK; aggregator pages; daily limit; live automatically? | 3 items; price-less OK; refuse aggregators; 20 per user per day; live automatically | Validation rules and submission flow | D-018 |
| Q15 | Are the sort rules right; plain or damped average; Latest is updated or created; distance on cards? | Rules accepted, unrated and price-less last; plain average; last updated; distance shown and used only inside Most Relevant | Sort definitions and paging | D-019 |
| Q16 | Public or private repo; business or free; which license; trademark? | Public repo at github.com/canmogol/menu.stream; free project; MIT; no trademark | License and what may be committed | D-020 |
| Q17 | Which libraries for HTML, PDF, images and tests? | Accepted the proposals: goquery, poppler tools, pure-Go images behind an interface, Go testing, Vitest, Playwright | Fills the open rows of the tech stack | D-021 |
| Q18 | Which static analysis and CVE checks, as in jharness.dev; Sonar; fail or report on CVEs? | Accepted the proposals: Go and TypeScript equivalents, vulnerabilities fail the build at high or critical, Sonar, coverage and mutation report only | CI and supply-chain safety on a public repo | D-022 |
| Q19 | Which reverse proxy; static export or a Node container; how are stored files served; strip `/api`? | Caddy; static export with `/menus/{id}` paths; the API streams the files, rate limiting later; strip `/api`; an internal storage service on VM 2 | Serving on VM 1 and access checks for artifacts | D-023, D-024, D-025, D-026, D-027 |

---

## Open items to settle before implementation

None. D-001 to D-027 are all Accepted. New questions get a new `D-NNN` with status Open or Proposed.
