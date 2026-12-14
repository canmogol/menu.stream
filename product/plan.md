# menu.stream — Plan

How menu.stream gets built: architecture, modules, phases with exit gates, the testing approach and the spec-driven workflow for each feature.
Product scope lives in `product/mission.md`, feature order in `product/roadmap.md`, technology in `product/tech-stack.md`, and the reasons behind each choice in `product/decisions.md`.

Last updated: 2026-12-11

---

## 1. Architecture in one page

```
Browser (responsive web app, TypeScript)
          │ HTTPS
┌─────────▼──────────────── VM 1 (Docker Compose) ────────────────┐
│  Caddy ──► Web export (Next.js, static)                         │
│    └─────► API (Go): search, accounts, favorites,               │
│            ratings, admin, submit                               │
│  PostgreSQL ◄── API, Ingest worker (Go)                         │
│  Storage (snapshots, files, thumbnails): local disk             │
│  Ingest worker: Fetch ► Validate ► Extract ► Store ► Thumbnail  │
│  Model calls ──► Mac mini M1 (OpenAI-compatible, D-015)         │
│  Fallback ───► Claude, Anthropic API (paid, capped, D-039)      │
└─────────────────────────────────────────────────────────────────┘
```

Machines: one VM, VM 1, runs every Compose service (D-040); a remote Mac mini hosts the model server (D-015) outside Compose. Claude through Anthropic's API is an optional paid fallback when the Mac mini is down (D-039).

Flows (from the diagram):
1. **Submit.** The client sends menu data (url + client). Validate checks that it is a valid menu. Extract reads HTML (single or multi page), PDF or image. Store keeps the snapshot or file and the thumbnail, and inserts or updates the metadata in the database. The submit call is asynchronous (job id; status `pending`, `processed` or `refused`, D-018). When processed, the client gets "menu link processed": menu url, snapshot and thumbnail data. Processed menus go live automatically.
2. **Search.** The client sends a query with filters (location, cuisine, price, text) and a sort. Search reads the database and returns cards, 20 per page with a cursor; sorts follow D-019.
3. **Account.** Google sign-in; favorites, ratings and submissions need a session.

## 2. Modules

| Module | Folder | Language | Responsibility |
| --- | --- | --- | --- |
| Web app | `web/` | TypeScript | Search UI, filters, sort, cards, menu page, account menu, submit form |
| API | `api/` | Go | HTTP endpoints, sessions, authorization, OpenAPI contract |
| HTTP server | `api/cmd/api/`, `api/internal/httpserver/` | Go | Entry point; router, request id and logging middleware, `/healthz` |
| Fetcher | `api/internal/fetch/` | Go | The one hardened URL fetcher (D-011) |
| Ingest | `api/internal/ingest/` | Go | Validate, extract, store, thumbnail; job queue |
| Search | `api/internal/search/` | Go | Query, filters, sorts, geocoding interface |
| Store | `api/internal/store/` | Go | Database access, file storage interface |
| Contract | `api/openapi.yaml` | YAML | Source of truth for the API (D-012) |
| Deploy | `deploy/caddy/`, `compose.yaml`, `.github/workflows/` | Caddyfile, Compose, YAML | Caddy config for dev and production, dev stack, CI; the Compose file and env file for VM 1 come in Phase 5 (D-040) |

The folder names `web/`, `api/` (with `cmd/api` and `internal/httpserver`), `deploy/caddy/`, `compose.yaml` and `.github/workflows/` are fixed by spec 001 (AC-01). The other `api/internal/` folders and `api/openapi.yaml` are named by the specs that add them.

## 3. Data (first sketch)

| Entity | Main fields |
| --- | --- |
| Menu | id, source url, kind (html, pdf, image), name, cuisine, price category, location text, latitude, longitude, snapshot or file ref, thumbnail ref, extracted by (provider and model, D-039), featured, hidden, created, updated |
| Menu item | menu id, name, price |
| User | id, Google subject, email, name |
| Admin | user id, granted by, granted at (D-031); actions in `admin_actions` |
| Session | token hash, user id, created, last seen, expiry (D-032) |
| Job | id, user id, url, status, attempts, lease, next try, refusal code (D-033) |
| Blocked URL | url, reason, admin user id, created (D-030) |
| Report | user id, menu id, reason, created, unique per user and menu; only if the Phase 4 spec keeps reports (D-036) |
| Favorite | user id, menu id |
| Rating | user id, menu id, stars 1–5, unique per user and menu |
| Model usage | job id, provider, model, input tokens, output tokens, cost, created; for the fallback budget (D-039) |

The ingest spec and the search spec finalize this.

## 4. Phases and exit gates

| Phase | Content | Gate |
| --- | --- | --- |
| P0 Foundations | Repo, layout, contract, dev compose, CI, health | Fresh clone starts everything with one command; CI green |
| P1 Ingest | Fetcher, validate, extract, store, thumbnail | 20 real menu links processed; hostile links refused |
| P2 Search and browse | Search, filters, sorts, Near me, cards, menu page | Anonymous search on phone and desktop; first page under 1 s |
| P3 Accounts | Google sign-in, submit form, favorites, ratings | Writes refused without a session; review sort works |
| P4 Administration | Admin role, featured, hide | Only admins can feature or hide |
| P5 Deploy | One-VM compose (D-040), TLS, logs, backups, Claude fallback (D-039), guide | An empty VM set up from the README; restore shown |

## 5. Testing approach

| Level | What | How |
| --- | --- | --- |
| Unit | Fetcher address rules, validation rules, sort order, rating average | Go tests; TypeScript tests for the web app |
| Contract | API matches `openapi.yaml` | Generated types compile; contract tests against the API |
| Ingest | Mixed HTML, PDF and image menus | A fixed set of sample menus served locally; expected metadata checked in |
| Security | Private addresses, redirects to them, huge files, slow servers, script in snapshots | Regression test first for every security bug |
| Static analysis and CVEs | Style, bug finders, vulnerable dependencies and images | The checks of D-022 in CI; high and critical findings fail the build |
| End to end | Submit, then search, then open the menu | Compose stack in CI |
| Manual | Phone layout, Near me flow, Google sign-in | Checklist in `docs/manual-checks.md` (created in P0) |

The extraction model is faked in automated tests with a replay of recorded responses; real-model runs are a manual gate check.

## 6. Spec-driven workflow

1. Pick the next roadmap item; create `specs/NNN-<slug>/` with `spec.md`, `plan.md`, `tasks.md`.
2. `spec.md`: summary, roadmap items, user stories, numbered acceptance criteria (AC-NN), out of scope.
3. `plan.md`: design and the constitution check (every row filled).
4. `tasks.md`: tasks in groups, each naming its AC; a traceability table at the end.
5. Implement in task order, ticking each task; open a pull request.
6. On finish: the spec status, the roadmap items and `CHANGELOG.md` are updated.

## 7. Proposed first specs

| Spec | Title | Covers |
| --- | --- | --- |
| 001 | Repository and dev stack | US-5.4; P0 |
| 002 | API contract and health | D-012; P0 |
| 003 | Safe URL fetcher | US-2.4; D-011 |
| 004 | Validate and extract | US-2.2, US-2.3; D-015, D-018 |
| 005 | Store, thumbnails and submit endpoint | US-2.1, US-2.5; D-016 |
| 006 | Search, filters and sorts | US-1.1 to US-1.3; D-019 |
| 007 | Near me and location | US-1.5; D-014 |
| 008 | Web: results and menu page | US-1.4, US-1.6, US-1.7; D-017 |
| 009 | CI and security checks | D-022; P0 |

The numbers are proposals and may change when the user reviews them. Specs are built in phase order, so 009 is built in P0, after 002.
