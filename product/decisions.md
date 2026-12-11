# menu.stream — Decisions

Decision log for menu.stream. Each entry records what was decided, why, and what was rejected.
Status values: **Accepted** (settled), **Proposed** (recommended, not yet confirmed), **Open** (needs an answer before the related work starts).

Last updated: 2026-12-11

---

## Decision index

| ID | Decision | Status |
| --- | --- | --- |
| D-001 | Responsive web app first; a mobile app may be built from it later | Accepted |
| D-002 | A menu QR is assumed to hold a URL; QR upload is after v0.1 | Accepted |
| D-003 | Extraction models are used only through an OpenAI-compatible API; a local model is the target, a hosted one for development | Accepted; amended by D-015, D-039 |
| D-004 | Search is anonymous; every other function needs a Google sign-in | Accepted |
| D-005 | Ratings are 1–5 stars from members; "Avg. Customer Review" is their average; "Featured" is set by an administrator | Accepted |
| D-006 | Location: browser geolocation on user action, else text entered by the user | Accepted |
| D-007 | Any signed-in user may submit menus; there is no restaurant owner concept | Accepted; amended by D-041 |
| D-008 | TypeScript for the web app, Go for the backend | Accepted |
| D-009 | Deploy with Docker Compose on two VMs (web; data plus workers), plus a Mac mini model host | Accepted; amended by D-015, D-040 |
| D-010 | Spec-driven development; docs in `product/`, specs in `specs/NNN-<slug>/` | Accepted; amended 2026-12-11 |
| D-011 | Submitted URLs are untrusted and fetched through one hardened fetcher | Accepted |
| D-012 | Web and API share an OpenAPI contract kept in the repo | Accepted |
| D-013 | PostgreSQL is the database, including full-text search in v0.1 | Accepted |
| D-014 | Geocoding: Nominatim behind a `Geocoder` interface, public instance with a cache first; first markets set | Accepted; amended by D-028 |
| D-015 | Extraction: parse HTML and PDF text, vision model for images, schema-validated output, price category computed; model on a Mac mini | Accepted; amended by D-028, D-039 |
| D-016 | Snapshots, files and thumbnails on VM 2's disk behind a `Storage` interface; only the latest snapshot per URL; snapshots on their own subdomain | Accepted; amended by D-025, D-040 |
| D-017 | Next.js (TypeScript), English-only UI, client-rendered pages (no search-engine goal); the browser reaches the API through `/api` on the same domain | Accepted; amended by D-024 |
| D-018 | A valid menu: a reachable single-restaurant page, PDF or image with at least 3 named items; asynchronous submission; goes live automatically; 20 submissions per user per day | Accepted; amended by D-030, D-033, D-041 |
| D-019 | Six sorts defined with stable tie-breaks; plain average for the review sort; Latest is last updated; distance shown with Near me, used only in Most Relevant; cursor paging | Accepted |
| D-020 | MIT license; public repository at github.com/canmogol/menu.stream; free project, no trademark | Accepted |
| D-021 | Libraries: goquery for HTML, poppler tools for PDF, pure-Go images behind an `Imager` interface; Go `testing`, Vitest and Playwright for tests | Accepted |
| D-022 | Quality and security checks in CI: linters and vulnerability scanners fail the build; SonarQube Cloud is required and runs on every push, its quality gate does not fail the build; coverage and mutation tests are report only | Accepted |
| D-023 | Caddy is the reverse proxy on VM 1: automatic TLS, routing, static files, security headers | Accepted |
| D-024 | The web app is a Next.js static export served by Caddy; menu pages at `/menus/{id}` through a rewrite to one shell page | Accepted |
| D-025 | The API streams snapshots, files and thumbnails through the `Storage` interface, with a menu check per request; rate limiting later | Accepted; amended by D-036, D-040 |
| D-026 | Caddy strips `/api`; API routes have no prefix; a public base path setting builds links | Accepted |
| D-027 | An internal storage service on VM 2 implements `Storage` over HTTP on the private network; the API on VM 1 calls it | Superseded by D-040 |
| D-028 | Search across languages: `simple` full-text config, accent and case folding, trigram matching; Asian languages out of scope for now | Accepted |
| D-029 | Personal data: minimal Google data, account deletion in v0.1, privacy page with `contact@menu.stream`, 14-day logs | Accepted; amended by D-039 |
| D-030 | Third-party content: bot User-Agent, robots.txt, takedown with blocklist, no search-engine indexing of snapshots | Accepted |
| D-031 | Administrators are rows in an `admins` table, granted by the operator by hand; admin actions audited | Accepted; amended by D-040 |
| D-032 | Sessions: opaque token in PostgreSQL, host-only cookie, Origin check against CSRF, OAuth with PKCE | Accepted |
| D-033 | Job queue in PostgreSQL with leases, backoff and a 48 h give-up | Accepted; amended by D-039 |
| D-034 | The VMs and the Mac mini share one Tailscale network, with ACLs; VM 1 reaches VM 2 on its Tailscale address; health probe and circuit breaker | Accepted; amended by D-040 |
| D-035 | No automatic freshness checks in v0.1; resubmit to refresh; a 1 hour refetch guard | Accepted |
| D-036 | Rate limits in the API for anonymous and signed-in traffic; member reports possible, settled in Phase 4 | Accepted |
| D-037 | Operations: JSON logs and metrics to Grafana Cloud (free tier), health and readiness endpoints, synthetic checks and alerts, no staging | Accepted; amended by D-039, D-040 |
| D-038 | Cuisine is a fixed English list that the model picks from | Accepted |
| D-039 | Claude as a paid fallback when the Mac mini has been down for 1 hour: Haiku first, Sonnet on failed validation; $20 per month cap; off by default; built in Phase 5 | Accepted; amended by D-040 |
| D-040 | One VM: every service runs on VM 1; PostgreSQL stays; VM 2 is dropped; no storage service | Accepted |
| D-041 | Operator-only submission in P1; members submit with a session and per-user limits from P3 | Accepted |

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

**Amended by D-039 (2026-12-11).** Anthropic's Messages API (Claude Haiku, then Sonnet) is allowed as a paid fallback when the Mac mini is down, behind a `ModelProvider` interface; the OpenAI-compatible local model stays the normal path.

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

**Amended by D-041 (2026-12-11).** Until sign-in exists (P3), only the operator submits.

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

**Amended by D-040 (2026-12-11).** One VM (VM 1) runs every Compose service and VM 2 is dropped, with one compose file and one env file; the Mac mini is unchanged.

## D-010 — Spec-driven development

**Decision.** Layout: `product/` (mission, constitution, decisions, roadmap, tech-stack), `user-stories.md`, `plan.md`, `specs/NNN-<slug>/` with `spec.md`, `plan.md`, `tasks.md`. No production code without a spec.

**Source.** User, 2026-12-08.

**Amended (2026-12-11).** `user-stories.md` and `plan.md` moved from the repository root into `product/`, next to the other product docs (Q-34).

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

**Amended by D-028 (2026-12-10).** Far East Asia is out of the first markets for now; the first markets are Turkey, the EU, US and Canada, and Australia.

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

**Amended by D-028 (2026-12-10).** The ingest test set covers Turkish, other EU languages and English; Far East scripts are dropped for now.

**Amended by D-039 (2026-12-11).** When the Mac mini has been down for 1 hour, a job may be extracted by Claude within a $20 monthly cap, with the same schema and validation; each menu records which model extracted it.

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

**Amended by D-040 (2026-12-11).** The `Storage` implementation is local, on VM 1's disk instead of VM 2's, and the external backup volume is mounted on VM 1; the interface and the other rules are unchanged.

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

**Amended by D-030 and D-033 (2026-12-10).** Two more refusal codes: `disallowed_by_robots` at check 1, when `robots.txt` disallows our agent; and `model_unavailable`, when a job is still pending after 48 hours.

**Amended by D-041 (2026-12-11).** The per-user limits apply from P3, when members can submit; in P1 only the operator submits, with no submitter on the job.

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

**Why.** Simplest and most permissive; the project is free and community-minded.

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

**Decision.** Linters, vulnerability scanners and report-only checks for Go and TypeScript. The Java plugins Checkstyle, SpotBugs and OWASP dependency-check are not used.

| Purpose | Go | TypeScript |
| --- | --- | --- |
| Style | `gofmt`, `goimports`, `golangci-lint` with `revive` | ESLint with typescript-eslint, Prettier, `tsc --strict` |
| Bug finders | `go vet`, `staticcheck`, `errcheck`, `gosec` (through `golangci-lint`) | type-aware typescript-eslint rules, `eslint-plugin-security` |
| Known vulnerabilities | `govulncheck` | `npm audit --omit=dev` |
| Both, plus images | `osv-scanner` on `go.mod` and `package-lock.json`; Trivy on the Docker images | same |
| Build rules | `go mod verify` and a `go mod tidy` diff check; pinned Go version | `npm ci`; `engines` field |
| Coverage | `go test -cover` | Vitest coverage |

- **Fail the build:** formatting, linters, `go vet`, `tsc`, tests, and high or critical findings from `govulncheck`, `npm audit`, `osv-scanner` and Trivy.
- **Report only at first:** coverage in the job summary, mutation tests (optional later: Stryker for TypeScript). A report-only check gets a one-week trial and then a gate or is dropped.
- **Required:** SonarQube Cloud runs on every push and pull request. Its quality gate is reported in the pull request and does not fail the build.
- **Workflows**:
  - `ci` with pinned action versions, `permissions: contents: read`, `concurrency`, `timeout-minutes` on every job and `paths-ignore` for `**/*.md`. It has a lint job whose tools are pinned releases checked against their SHA-256, a Go job, a Node job and a compose end-to-end job.
  - `codeql`: `security-extended` for `go` and `javascript-typescript`, on push, pull request and weekly.
  - `nightly`: Go native fuzzing (`go test -fuzz`) of the fetcher's address rules and the URL validation.
  - `release`: a version tag builds the Docker images and pushes them to GHCR with attestations; the deploy to the VMs is documented.
  - Dependabot, weekly, for `gomod`, `npm`, `github-actions` and `docker`, with major upgrades in their own pull requests.
- **Where the work goes.** Spec 001 (repository and dev stack) sets up linters and the first CI; a new CI and security spec adds scanners, CodeQL, Dependabot, nightly fuzzing and the report-only checks.

**Why.** Catches bugs and vulnerable dependencies before merge. dependency-check is a Java tool that needs an NVD API key, is slow and matches Go and npm packages poorly; `govulncheck` (Go vulnerability database) and `osv-scanner` (OSV) fit better.

**Rejected.** Checkstyle, SpotBugs and OWASP dependency-check (Java tools). Report-only for vulnerabilities (the repo is public and ships to the internet).

**Source.** Proposed by the agent; accepted by the user, 2026-12-08 ("I accept the proposals"). Sonar was first written as optional; the user made it required on 2026-12-10 ("Sonar should be a part of this, it is not optional"), with a quality gate that does not fail the build ("Quality gate should not fail"); the placement in spec 001 plus a new CI spec was in the accepted proposal.

**Amended (2026-12-11, Q-36).** Nightly fuzzing moves from the CI and security spec (009) to the fetcher spec (003): in P0 there is no fetcher to fuzz. The CI and security spec is spec 009, built in P0.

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

**Amended by D-036 (2026-12-10).** Rate limits for the artifact endpoints are no longer later: 120 requests per minute per IP, in the API, from Phase 2.

**Amended by D-040 (2026-12-11).** The API reads files through the local `Storage` implementation on VM 1's disk; the storage service of D-027 is not built.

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

**Amended by D-034 (2026-12-10).** The private network between the VMs is Tailscale: the port the storage service publishes for VM 1 binds only to VM 2's Tailscale address, and Tailscale ACLs allow only VM 1; the ingest worker on VM 2 can reach it over the local Docker network. The shared token stays as a second layer; mTLS is still the spec's choice.

**Superseded by D-040 (2026-12-11).** The storage service is not built: the API and the worker use the local `Storage` implementation on VM 1's disk, and the `Storage` interface stays.

## D-028 — Search across languages

**Decision.**
- **Scope.** Search is built for the languages of Turkey, the EU, the US and Canada, and Australia. Chinese, Japanese, Korean and other Asian languages are out of scope for now.
- Full-text search uses the PostgreSQL `simple` configuration (no stemming, no stop words), so it behaves the same for every language.
- Each menu has a `search_text` column built at ingest: name, cuisines, location text and item names, folded with `unaccent` and then plain lowercase. The query text goes through the same folding, so `I`, `İ`, `ı` and `i` all become `i` on both sides and the query's language never matters. A rare false match (for example `sik` and `sık`) is accepted.
- `pg_trgm` trigram indexes on `search_text` give partial and typo-tolerant matches.
- Ranking (D-019) uses `ts_rank` on the `simple` vector, with trigram similarity as a fallback when full-text finds nothing.
- The P2 gate adds a multilingual query set (Turkish, English, German, French, Spanish, Italian) over the gate data.
- **Amends D-014 and D-015.** Far East Asia leaves the first markets for now, and the ingest test set drops Far East scripts. Adding an Asian market later needs its own decision (word segmentation, for example `pgroonga`).

**Why.** One configuration that fails softly in every target language, with no extra service (D-013). Stemming is the first thing to give up.

**Rejected.** Per-language configurations (menus mix languages, and the query language is unknown). A language-aware lowercase mapper (proposed first; a query's language is unknown, so it would lowercase differently from the menu). Elasticsearch now (D-013).

**Source.** Proposed by the agent; accepted by the user, 2026-12-10 ("We don't plan to do Chinese, Japanese and Korean, or any asian languages yet. Let's leave them out."; plain folding instead of a language-aware mapper accepted).

## D-029 — Personal data and privacy

**Decision.**
- **Stored about a user:** the Google subject id, email and display name (scopes `openid email profile`). No avatar, no other Google data.
- **Account deletion is in v0.1 (P3).** It deletes the user, sessions, favorites, ratings and reports, if kept (D-036). Menus the user submitted stay (public catalog content) and their submitter reference is cleared. US-3.5 is MVP.
- **Privacy page** in English, linked from the footer: what is stored, why, for how long, where logs are kept (Grafana Cloud, EU region, D-037), how to delete the account, and the contact address `contact@menu.stream`.
- **Cookies.** Only the strictly necessary session cookie, set after sign-in; no analytics, no third-party scripts, so no consent banner.
- **Anonymous search** stores nothing about the visitor (D-006, Article VIII). Access logs keep the IP address and path but not the query text, for 14 days (D-037).
- **Legal review.** None planned; the user decided the privacy page needs no lawyer.

**Why.** Minimal data and a real deletion path are the cheapest way to meet the rules of the first markets (GDPR, KVKK).

**Rejected.** Deletion after v0.1 (the markets need it from day one). A consent banner (no non-essential cookies to ask about).

**Source.** Proposed by the agent; accepted by the user, 2026-12-10 ("Let's move account deletion into v0.1"; minimal data "is OK"; "No lawyer needed. contact[at]menu.stream").

**Amended by D-039 (2026-12-11).** When the Claude fallback is on, the content of a submitted page, PDF or image may be sent to Anthropic for extraction; the privacy page names Anthropic as a processor for this. No user data is sent.

## D-030 — Third-party content

**Decision.**
- **Identity.** The fetcher sends `User-Agent: menu.streamBot/1.0 (+https://menu.stream/bot)`; the `/bot` page says what the bot does and gives `contact@menu.stream`.
- **robots.txt.** The fetcher reads `robots.txt` of each host and refuses a URL that disallows our agent or `*`, with the refusal code `disallowed_by_robots` (added to D-018). The file is cached for 24 hours.
- **Takedown.** Requests go to `contact@menu.stream`. An administrator removes the menu (US-4.2): snapshot, file and thumbnail are deleted and the URL goes on a blocklist, so it cannot be resubmitted.
- **What is kept.** Sanitized text and structure for HTML, the original for PDF and images, a small thumbnail. Every menu page shows the source link and the date it was fetched.
- **Indexing.** Snapshots and artifacts are served with `X-Robots-Tag: noindex`, so the site is not a copy for search engines (D-017).

**Why.** The service stores and re-serves other people's pages; a polite bot, a clear takedown path and no indexing of copies keep the risk low.

**Rejected.** Ignoring robots.txt because a user asked for the fetch (we keep and republish the copy). Keeping content after a takedown for history.

**Source.** Proposed by the agent; accepted by the user, 2026-12-10 ("Yes" to robots.txt and the bot identity, to delete and blocklist on takedown, and to `noindex`).

## D-031 — Who is an administrator

**Decision.**
- Administrators are rows in an `admins` table in PostgreSQL (user id, granted by, granted at). The API checks the table on every admin request (Article II); there is no role in the session.
- **Granting and revoking.** The operator adds or removes a row by hand on VM 2, for a user who has signed in once: with a script, a command or an SQL statement; the Phase 4 spec picks one. Such rows record `granted by` as `operator`, and so do their `admin_actions` rows. An admin screen for it is decided in the Phase 4 spec.
- Revoking removes the row; the next admin request is refused.
- Every admin action (feature, hide, remove, blocklist, grant, revoke) is written to an `admin_actions` table: who, what, which menu or user, when.

**Why.** The role is data, changeable without a redeploy, and checked on the server per request.

**Rejected.** An environment list of emails (needs a redeploy to change; proposed first, not chosen).

**Source.** Proposed by the agent; accepted by the user, 2026-12-10 ("Admins should come from a DB table. admin_actions audit table is OK." Granting by hand with a script, a command or SQL: "I can do it manually").

**Amended by D-040 (2026-12-11).** The operator grants and revokes admins by hand on VM 1, since the database runs there.

## D-032 — Sessions and CSRF

**Decision.**
- **Sign-in.** Google authorization-code flow with PKCE, `state` and `nonce`; the ID token is verified; `email_verified` must be true.
- **Session.** An opaque random 256-bit token. Only its SHA-256 hash is stored, in a `sessions` table in PostgreSQL, with user id, created, last seen and expiry. The cookie is `__Host-session`: `Secure`, `HttpOnly`, `SameSite=Lax`, `Path=/`, no `Domain` (consistent with D-025 and D-026).
- **Lifetime.** 14 days idle, 60 days absolute (configurable). Sign-out and account deletion (D-029) delete the row.
- **CSRF.** Every request that changes data uses POST, PUT, PATCH or DELETE and must send an `Origin` header equal to the site origin, else 403; `SameSite=Lax` is the second layer. Bodies are JSON only. No CSRF tokens.
- **Cleanup.** A periodic job deletes expired sessions.
- **Development.** The dev stack is opened at `http://localhost`, where browsers accept `Secure` and `__Host-` cookies; not a LAN IP or a custom hostname.

**Why.** Revocation works at once, nothing is signed or decoded on the client, and the cookie never reaches the snapshot subdomain.

**Rejected.** Signed JWT cookies (hard to revoke). Redis for sessions (one more service, D-013). CSRF tokens (the Origin check plus SameSite is enough for a same-site JSON API).

**Source.** Proposed by the agent; accepted by the user, 2026-12-10 ("OK"; "localhost for dev is fine").

## D-033 — Job queue

**Decision.**
- Jobs live in a PostgreSQL `jobs` table (no extra broker, D-013). Workers claim a job with `SELECT ... FOR UPDATE SKIP LOCKED` and hold a lease of 10 minutes, renewed by a heartbeat; a crashed worker's job becomes claimable again after the lease runs out.
- **Order.** Oldest first, taking turns between users so one member's batch cannot starve others. Calls to the model run one at a time (D-015).
- **Retries.** When the model host is unreachable or answers 5xx, the job stays `pending` and is retried with exponential backoff from 1 minute up to 30 minutes. Other transient errors retry up to 3 times.
- **Give-up.** A job still pending after 48 hours (configurable) is refused with a new code `model_unavailable` (added to D-018), so the user is not left waiting forever.
- **Per-user limit.** Pending jobs count toward D-018's 3 concurrent jobs per user, also during a model outage: a member waits until a job finishes or gives up. This is accepted.
- **Duplicates.** A second submission of a URL that has a pending job returns the existing job id.
- **Retention.** Finished jobs are kept 30 days, then deleted.

**Why.** Fits D-018's rule that an outage is not a refusal, with the least moving parts.

**Rejected.** Redis or NATS (another service to run and back up). Retrying forever (a silent dead end for the user).

**Source.** Proposed by the agent; accepted by the user, 2026-12-10 ("Yes" to PostgreSQL; "Make it 48 hours"; pending jobs counting toward the limit "is acceptable").

**Amended by D-039 (2026-12-11).** A job that has waited 1 hour for the model may go to the Claude fallback within its budget; when the budget is spent, jobs wait for the Mac mini as before and the 48-hour give-up still applies.

## D-034 — The link to the Mac mini

**Decision.**
- **Network.** VM 1, VM 2 and the Mac mini are on one Tailscale network (tailnet). VM 2's workers call the model server over HTTP(S) on its Tailscale address. The model server binds only to the Tailscale interface and still requires its API key (D-015). Other access to the Mac mini is added through Tailscale ACLs when needed.
- **VM 1 to VM 2.** Both VMs are in the same datacenter and region and on the tailnet. The API reaches PostgreSQL and the storage service (D-027) on VM 2's Tailscale address; the ports they publish for VM 1 bind only to VM 2's Tailscale interface, and Tailscale ACLs allow only VM 1 on them. The ingest worker on VM 2 reaches both over the local Docker network. Tailscale normally connects the two VMs directly inside the datacenter; if it falls back to a relay (DERP), the extra hop is accepted.
- **ACLs.** Only VM 2 may reach the model server's port; VM 1 has no need for it.
- **Health.** The ingest worker probes the model server every 30 seconds (the models endpoint).
- **Circuit breaker.** After 3 failed probes or calls the worker stops claiming jobs that need the model for 60 seconds, doubling up to 5 minutes, until a probe succeeds (D-033). Jobs that need no model call are not held back.
- **Mac mini setup,** documented in the P5 deployment guide: Tailscale installed and started at boot, sleep disabled, the model server started by `launchd` at boot, automatic restart after a power cut.
- **Alerting.** The model probe feeds the worker heartbeat watched in D-037.

**Why.** Works behind NAT with no open ports and keeps the model off the public internet; the breaker stops a down host from burning attempts.

**Rejected.** Exposing the model server publicly behind its API key (a public attack surface). A hand-run WireGuard tunnel (proposed first; Tailscale does the same with less setup).

**Source.** Proposed by the agent; accepted by the user, 2026-12-10 ("We will have Tailscale. VMs and Mac Mini will be on the same Tailscale, and VMs will be able to send HTTP(s) request to Mac Mini"; circuit breaker "Fine"; for VM 1 to VM 2, "they can use their Tailscale addresses if that simplifies things" and "I'm ok with Tailscale routing the traffic through its relay servers. It is not a must." The ACL rules are the agent's addition).

**Amended by D-040 (2026-12-11).** The tailnet links only VM 1 and the Mac mini, and the ACL lets only VM 1 reach the model server's port; the VM 1 to VM 2 link and the ports for the storage service are gone, and PostgreSQL publishes no port.

## D-035 — Menu freshness

**Decision.**
- No automatic re-checks of stored menus in v0.1. A menu changes only when someone resubmits its URL (D-018, D-016).
- A resubmission within 1 hour of the last successful fetch of the same URL returns the existing menu without fetching again (configurable).
- Every menu page shows the date the snapshot was fetched and the link to the original (D-030), so readers can judge age. A dead original is not a problem: the snapshot stays.
- Later, in its own decision: a slow background re-check (for example monthly) that flags dead links or changed content for administrators.

**Why.** Nothing in the stories needs it, and each re-check costs model time on a single Mac mini.

**Rejected.** Weekly re-extraction of everything now (the model host is the bottleneck, D-015).

**Source.** Proposed by the agent; accepted by the user, 2026-12-10 ("1-hour guard is OK. We can do the dead-link later.").

## D-036 — Rate limits and reports

**Decision.**
- **Limits in the API,** per client IP for anonymous requests and per user for signed-in ones, with a token bucket. Starting values, configurable: search 60 per minute per IP; artifact endpoints (D-025) 120 per minute per IP; writes 60 per minute per user; sign-in attempts 10 per minute per IP. Answer: 429 with `Retry-After`. Submissions keep their own limits (D-018).
- **Client IP.** Caddy sets `X-Forwarded-For`; the API trusts it only from Caddy's address on the internal network.
- **State.** Counters live in the API's memory (one API instance in v0.1); they reset on restart, which is acceptable.
- **Reports (possible, settled in the Phase 4 spec).** If built: a member can report a menu with a reason: wrong data, not a menu, spam, copyright. One report per member per menu. Reports go to an administrator queue (Phase 4); nothing is hidden automatically. Anonymous visitors cannot report; the contact email of D-030 covers them.

**Why.** Protects the two VMs and the public search endpoint with no extra service; reports give administrators input without moderation tooling.

**Rejected.** Limits only in Caddy (it has no limiter in the standard build; a plugin means a custom image). Automatic hiding after N reports (abusable). Redis for counters (D-013).

**Source.** Proposed by the agent; accepted by the user, 2026-12-10 (limits "Fine"; reports "Possible", so they are left to the Phase 4 spec).

## D-037 — Operations

**Decision.**
- **Logs.** JSON to stdout, one line per request and event, with a request id and job id; Docker `json-file` driver with rotation (10 MB, 5 files) as the local buffer. Never logged: secrets, tokens, cookies, search query text (D-029).
- **Grafana Cloud (free tier).** A Grafana Alloy agent on VM 1 and VM 2 ships the container logs (Loki) and basic host and service metrics (Prometheus) to Grafana Cloud. The Grafana Cloud stack is in an EU region. Log retention is 14 days; the spec confirms that against the free tier's current terms. The privacy page names Grafana Cloud (EU) as the processor that keeps the logs (D-029). The Alloy token stays in env files (Article VII).
- **Endpoints.** `/healthz` (the process is up) and `/readyz` (database and, on the API, the storage service). The model host is not part of readiness: its absence does not stop search (D-015).
- **Uptime and alerts.** Grafana Cloud synthetic monitoring calls `https://menu.stream/api/readyz` and the site; alert rules cover it, the worker heartbeat (last job activity and model probe, D-034) and disk use on VM 2. Alerts go to email.
- **Free-tier limits.** Log and metric volume is kept within the free tier by dropping debug logs and keeping metric labels few; the spec checks the current limits.
- **Environments.** Development (the compose stack) and production. No staging: the CI compose end-to-end job runs the production images, and each release is smoke-tested on the dev stack first.
- **Backups.** As D-016; the P5 gate shows a restore.

**Why.** Hosted dashboards, logs and alerts without running a monitoring stack on the two VMs.

**Rejected.** A self-hosted Prometheus and Grafana (more to run on the same VMs). A staging environment (a third set of machines).

**Source.** Proposed by the agent; accepted by the user, 2026-12-10 ("We will use the Grafana Cloud free tier"; "We can use Grafana Cloud's EU regions". Alloy, synthetic monitoring and the alert list are the agent's design within it).

**Amended by D-039 (2026-12-11).** Metrics for fallback calls and spend; alerts at 80% of the monthly cap and when a cap is hit.

**Amended by D-040 (2026-12-11).** One Grafana Alloy agent, on VM 1; the disk alert watches VM 1, and readiness has no storage service to check.

## D-038 — Cuisine vocabulary

**Decision.**
- Cuisine is a fixed list of about 40 English values kept in the repo (for example Turkish, Italian, Japanese, Chinese, Korean, Indian, Mexican, American, French, Mediterranean, Middle Eastern, Seafood, Steakhouse, Pizza, Burgers, Cafe, Bakery, Vegetarian, Vegan, Other).
- The model is given the list and returns up to 3 values from it; any other value is dropped, and a menu with none gets `Other` (D-015's schema check).
- Stored as stable slugs. The cuisine filter and the menu page show the English labels (D-017); the list is the only place to add a cuisine.
- The ingest spec fixes the final list. Administrators editing a menu's cuisines is US-4.3, after v0.1.

**Why.** Free text from a model would give hundreds of spellings in many languages, and the filter (US-1.2) could not work.

**Rejected.** Free-text cuisines (an unusable filter). Learning the list from the data (unstable and hard to test).

**Source.** Proposed by the agent; accepted by the user, 2026-12-10 ("Fixed list").

## D-039 — Claude as a paid fallback for the model host

**Decision.**
- **The Mac mini stays the model.** In normal operation every extraction runs on the Mac mini (D-015). Claude, through Anthropic's API, is used only during a long outage of the Mac mini.
- **When.** A job that needs the model and has been pending for 1 hour (configurable) while the circuit breaker is open (D-034) may be sent to Claude. Short outages and model restarts never use it. Jobs that wait go oldest first, as in D-033.
- **Models.** Claude Haiku first. When Haiku's output fails validation (the schema of D-015, the checks of D-018, the cuisine list of D-038), the job is retried once with Claude Sonnet. Output that fails on Sonnet too is refused, as it would be from the local model. Opus is not used. The exact model versions are configuration.
- **Budget.** A cap of $20 per month and $2 per day (both configurable). The worker records each call's input and output tokens and its cost (from the token counts the API returns and the prices in configuration) in a `model_usage` table in PostgreSQL, and checks the spend before each call, so a cap is passed by at most one call. When a cap is reached, jobs wait for the Mac mini as before (D-033), and the 48-hour give-up still applies.
- **Off by default.** The operator turns it on in VM 2's configuration; the Anthropic API key lives in the env file (Article VII). Without a key the fallback does not exist.
- **Same contract.** Claude gets the same prompt and the same JSON schema, and its output goes through the same validation. Each menu records the provider and model that extracted it, so quality can be compared and menus re-extracted later.
- **Provider interface.** The worker calls models through a `ModelProvider` interface with two implementations: OpenAI-compatible (the Mac mini, D-003) and Anthropic's Messages API. Model calls stay one at a time (D-015).
- **Privacy.** The page text, PDF or image of a fallback job is sent to Anthropic; no user data is. The privacy page names Anthropic as a processor for this (D-029).
- **Monitoring.** Fallback calls and spend are metrics; alerts at 80% of the monthly cap and when a cap is hit (D-037).
- **Cost check before go-live.** The ingest test set (D-015) is run through Haiku and Sonnet to measure the cost per menu, and the prices in configuration are checked against Anthropic's current pricing.
- **When it's built.** Phase 5, with deployment.

**Why.** Long Mac mini outages (a power cut, a broken model install) would otherwise hold every submission for up to 48 hours. A time trigger and hard caps keep the cost small and predictable on a small budget, and Haiku first keeps most calls on the cheapest model.

**Rejected.** Opus (several times the cost for little gain on structured extraction). Sonnet only (more cost per menu than needed). Using Claude on any model error (blips and restarts would cost money). No fallback (long outages leave members waiting).

**Source.** Proposed by the user (a Claude fallback, preferring the Mac mini for budget); details proposed by the agent; accepted by the user, 2026-12-11 ("20$"; "1 Hour"; "Haiku first, with Sonnet when Haiku's output fails validation"; "This might be in P5 with deployment"). The $2 daily cap and the 80% alert are the agent's starting values.

**Amended by D-040 (2026-12-11).** The operator turns the fallback on in VM 1's configuration, where the worker that calls Claude now runs.

## D-040 — One VM

**Decision.**
- **One VM.** VM 1 (8 Intel CPUs, 24 GB RAM, 100 GB disk) runs every Compose service: Caddy, web export, API, PostgreSQL, ingest worker. VM 2 is dropped. The Mac mini model host (D-015, D-034) and the Claude fallback (D-039) are unchanged.
- **Storage.** The API and the worker use the local `Storage` implementation on VM 1's disk. The storage service of D-027 is not built; the `Storage` interface stays.
- **Network.** Tailscale links only VM 1 and the Mac mini. The ACL lets only VM 1 reach the model server's port. PostgreSQL publishes no port.
- **Isolation.** The public edge and the fetcher of untrusted content now share the host with the data:
  - only Caddy publishes ports;
  - separate Compose networks, so Caddy cannot reach the database;
  - non-root containers, read-only root file systems where possible;
  - CPU and memory limits on the worker.
- **Backups.** The external volume (D-016) is mounted on VM 1; database dumps and a file sync go there.
- **Operations.** One Grafana Alloy agent, on VM 1; the disk alert watches VM 1.

**Why.** Less to build and run: no storage service, no VM-to-VM link, one compose file and one env file. The hardware fits: about 25 GB for 100k menus (D-016); the model runs on the Mac mini.

**Rejected.** SQLite: it would rewrite D-013, D-028, D-032 and D-033 and limit writes to one process; PostgreSQL costs one container. Keeping VM 2 for backups.

**Consequence.** One machine is a single point of failure (it already was in effect, since the site needed both VMs). A later split stays cheap through the `Storage` interface and the database URL from configuration.

**Source.** Proposed by the user, 2026-12-11 ("One VM: yes"; "keep PostgreSQL"; "VM 2: drop it"). The isolation, ACL and backup details were proposed by the agent and are to be confirmed in review.

## D-041 — Operator-only submission until sign-in

**Decision.**
- **P1: operator only.** The submit endpoint built in P1 accepts requests only from the operator: a key from the env file (Article VII) or an internal command; the spec that builds it (spec 005) picks one. No unauthenticated public submit exists at any time.
- **Submitter.** Jobs and menus have a nullable submitter; operator submissions have none, as D-029 already allows for deleted accounts.
- **P3: members.** With sign-in and sessions (D-004, D-032), members submit through the form; the server checks the session (Article II), and the per-user limits of D-018 and the submission status of US-2.7 apply from then on. Whether the operator path stays after P3 is settled in the P3 spec.
- **Stories.** US-2.1, US-2.2, US-2.7 and US-2.8 keep "member"; in P1 the operator stands in for the member.

**Why.** Ingest (P1) is built before sign-in (P3), but submit needs a session checked on the server, and the limits count per user. An operator-only path keeps the phase order, passes the P1 gate (20 real links processed by hand) and never opens an unauthenticated submit.

**Rejected.** Moving sign-in before ingest (a larger P1; ingest waits on OAuth setup). An unauthenticated endpoint in P1, closed in P3 (against Article II).

**Source.** Gap found by the agent while comparing epics and phases; option 1 chosen by the user, 2026-12-11 ("Let's do option 1"). The key-or-command choice and leaving the operator path to the P3 spec were proposed by the agent.

---

## Questions and answers

| # | Question | Answer | Why it mattered | Decision |
| --- | --- | --- | --- | --- |
| Q-01 | Native mobile, responsive web, or both? Is QR in v0.1? | Responsive web only; mobile app maybe later from the web app | Scope of v0.1 | D-001 |
| Q-02 | What does the QR encode? | Mostly a URL; assume a URL until real QR menus are found | Cuts the QR flow | D-002 |
| Q-03 | How are items and prices read; is a model allowed? | Open; maybe a local OpenAI-compatible model on our VM | Extraction design | D-003, D-015 |
| Q-04 | What do Sign in and Favorites need; is search anonymous? | Anonymous search; Google sign-in for the rest | Access rules | D-004 |
| Q-05 | What do Featured and Avg. Customer Review mean? | Members rate 1–5; the average is the review. Administrator sets Featured | Sort definitions | D-005 |
| Q-06 | How is location found? | Browser API if possible, else user text; the agent suggested a "Near me" button with a text fallback | Location UX | D-006, D-014 |
| Q-07 | Who uploads; what is valid? | Any user, no owners; "valid" not defined yet | Roles | D-007, D-018 |
| Q-08 | Stack, hosting, license? | TypeScript and Go; two VPS with Docker Compose (web, data) | Architecture | D-008, D-009 |
| Q-09 | Confirm D-011 to D-013? | Yes, all three | Fetcher, contract and database are settled | D-011, D-012, D-013 |
| Q-10 | Which geocoder, which regions, suggestions as you type? | Nominatim public with a cache behind an interface; Turkey, EU, US/Canada, Australia, then Far East Asia; suggestions later | Geocoding design, language and currency scope | D-014 |
| Q-11 | VM specs, hosted model for development, headless browser, price category? | A Mac mini M1 16 GB hosts the model; VMs are 8 CPUs, 24 GB, 100 GB; hosted API for development is fine; postpone the headless browser; compute the price category | Where the model runs; extraction scope | D-015 |
| Q-12 | Where do files live, which domain, how many snapshot versions, where do backups go? | VM 2 disk behind an interface; subdomains of `menu.stream`; latest snapshot only; an external volume mounted on VM 2 | Storage and serving design | D-016 |
| Q-13 | Is Next.js fine; is search-engine visibility needed; which UI languages; how does the browser reach the API? | Next.js is fine; no search-engine goal; English only; same domain through `/api` | Rendering mode, i18n scope, cookies and CORS | D-017 |
| Q-14 | Is 3 items the right threshold; are price-less menus OK; aggregator pages; daily limit; live automatically? | 3 items; price-less OK; refuse aggregators; 20 per user per day; live automatically | Validation rules and submission flow | D-018 |
| Q-15 | Are the sort rules right; plain or damped average; Latest is updated or created; distance on cards? | Rules accepted, unrated and price-less last; plain average; last updated; distance shown and used only inside Most Relevant | Sort definitions and paging | D-019 |
| Q-16 | Public or private repo; business or free; which license; trademark? | Public repo at github.com/canmogol/menu.stream; free project; MIT; no trademark | License and what may be committed | D-020 |
| Q-17 | Which libraries for HTML, PDF, images and tests? | Accepted the proposals: goquery, poppler tools, pure-Go images behind an interface, Go testing, Vitest, Playwright | Fills the open rows of the tech stack | D-021 |
| Q-18 | Which static analysis and CVE checks; Sonar; fail or report on CVEs? | Accepted the proposals: Go and TypeScript equivalents, vulnerabilities fail the build at high or critical, Sonar, coverage and mutation report only | CI and supply-chain safety on a public repo | D-022 |
| Q-19 | Which reverse proxy; static export or a Node container; how are stored files served; strip `/api`? | Caddy; static export with `/menus/{id}` paths; the API streams the files, rate limiting later; strip `/api`; an internal storage service on VM 2 | Serving on VM 1 and access checks for artifacts | D-023, D-024, D-025, D-026, D-027 |
| Q-20 | Which search languages; how to handle accents and Turkish casing? | No Chinese, Japanese, Korean or other Asian languages yet | Search design and market scope | D-028 |
| Q-21 | Account deletion in v0.1; which user data; contact address; legal review? | Deletion in v0.1; minimal data OK; `contact@menu.stream`; no lawyer | Privacy in the first markets | D-029 |
| Q-22 | Obey robots.txt; delete and blocklist on takedown; noindex snapshots? | Yes to all | Handling other sites' content | D-030 |
| Q-23 | How does someone become an administrator? | A database table; audit table OK | Admin role | D-031 |
| Q-24 | Session storage, cookie, lifetime and CSRF? | OK as proposed | Sign-in security | D-032 |
| Q-25 | Queue in PostgreSQL; when does a pending job give up? | Yes; after 48 hours | Ingest reliability | D-033 |
| Q-26 | How is the Mac mini reached? | Tailscale for the VMs and the Mac mini; circuit breaker fine; VM 1 to VM 2 over Tailscale, a relay is acceptable | Private network to the model | D-034 |
| Q-27 | Automatic freshness checks? | 1-hour refetch guard; dead-link checks later | Model load and staleness | D-035 |
| Q-28 | Rate limits; member reports? | Limits fine; reports possible | Abuse protection | D-036 |
| Q-29 | Logs, health, uptime, staging? | Grafana Cloud free tier, EU region | Operations | D-037 |
| Q-30 | Cuisine as a fixed list? | Fixed list | Cuisine filter | D-038 |
| Q-31 | Is Sonar optional; does its quality gate fail the build? | No, it is part of the checks; the quality gate does not fail | CI | D-022 |
| Q-32 | Use Claude when the Mac mini is down, on a small budget? | Yes, as a fallback only: $20 a month; after 1 hour; Haiku first, Sonnet when validation fails; in P5 | Ingest during long outages, and cost | D-039 |
| Q-33 | Run on one VM; SQLite instead of PostgreSQL; keep VM 2? | One VM; keep PostgreSQL; drop VM 2 | Deployment | D-040 |
| Q-34 | Move `plan.md` and `user-stories.md` out of the root, to `docs/` or `product/`? | `product/` | Layout | D-010 |
| Q-35 | Ingest (P1) comes before sign-in (P3): how does submission work in P1? | Operator-only submit in P1; members from P3 | Submission and limits | D-041 |
| Q-36 | Phase 0: number of the CI and security spec; does nightly fuzzing belong in P0? | Spec 009, built in P0; fuzzing moves to the fetcher spec (003) | CI | D-022 |

---

## Open items to settle before implementation

None. D-001 to D-041 are all Accepted. Left to specs: member reports (D-036, Phase 4 spec), the final cuisine list (D-038, ingest spec), the admin screen (D-031, Phase 4 spec). New questions get a new `D-NNN` with status Open or Proposed.
