# menu.stream

A responsive web app (TypeScript) and API (Go) to search restaurant menus. Users submit a menu link; the backend validates it, extracts the menu, stores a snapshot or file and a thumbnail, and keeps the metadata searchable.

## Status

Phase 0 (foundations) is in progress; see [product/roadmap.md](product/roadmap.md).

## Where things are

| Path | What it holds |
| --- | --- |
| `web/` | Web app (Next.js, TypeScript, static export) |
| `api/` | API (Go); entry point `api/cmd/api` |
| `deploy/caddy/` | The Caddy config for dev and production |
| `compose.yaml` | The dev stack: `web`, `api`, `db` |
| `.github/workflows/ci.yml` | CI: `go`, `web`, `lint` and `e2e` jobs |
| [product/mission.md](product/mission.md) | What menu.stream is, its users and its scope |
| [product/constitution.md](product/constitution.md) | Rules every feature must follow, and the check each plan must pass |
| [product/roadmap.md](product/roadmap.md) | Features by phase (P0–P5), with the gate that closes each phase |
| [product/tech-stack.md](product/tech-stack.md) | Technology choices, the deployment layout and default limits |
| [product/decisions.md](product/decisions.md) | Every decision, why it was made, and the questions behind it |
| [product/plan.md](product/plan.md) | How menu.stream gets built: architecture, modules, phases and the first specs |
| [product/user-stories.md](product/user-stories.md) | User stories by role, with their phase |
| [specs/](specs/) | One folder per feature (`specs/NNN-<slug>/`): `spec.md`, `plan.md`, `tasks.md` |
| [docs/](docs/) | Diagram, manual checks, gate records, security suites (see Documentation) |
| [CHANGELOG.md](CHANGELOG.md) | Changes by release |
| [AGENTS.md](AGENTS.md) | Guidance for coding agents working in this repo |
| [AGENTS-RULES.md](AGENTS-RULES.md) | The user's working rules for agents, imported by `AGENTS.md` |

## Prerequisites

| Need | For | Version | Where it is pinned |
| --- | --- | --- | --- |
| Docker with Compose v2 | Starting the stack | `docker compose version` must work | n/a |
| Go | Go checks | 1.26.0 | `api/go.mod` |
| Node.js (with npm) | Web checks | 26 | `web/.nvmrc` |
| golangci-lint | Go checks | v2.16.0 | `.github/workflows/ci.yml`; config in `api/.golangci.yml` |
| [jq](https://jqlang.org/) | Reading the logs (optional) | any | n/a |

Go, Node and golangci-lint are needed only to run the checks outside Docker. Keep them at the versions above, or local results can differ from CI.

## Local start

1. From the repository root, run `docker compose up --build --wait`. It builds the images and waits until every service is healthy.
2. Open http://localhost:8080/ for the placeholder page and http://localhost:8080/api/healthz for the API (`{"status":"ok"}`). Any other path, such as `/nope` or `/api/nope`, returns `404`.
3. Stop it with `docker compose down`. Add `-v` (`docker compose down -v`) to also delete the database volume.

Notes:
- Only `web` publishes a port, on `127.0.0.1`. The database is reachable only on the Compose network.
- `compose.yaml` reads `WEB_PORT` (default `8080`), `SITE_ADDRESS` and `POSTGRES_PASSWORD` from the environment or from a `.env` file. `.env.example` is the template: `cp .env.example .env`, then edit `.env`.
- The default database password is for development only. `.env` is git-ignored; never commit secrets.

## Running the checks locally

CI runs the same checks (`.github/workflows/ci.yml`). Run them before opening a pull request.

Go checks, from `api/` (AC-08):

1. `go mod verify`
2. `go mod tidy`, then `git diff --exit-code` (the module files must not change)
3. `golangci-lint run` (linters `errcheck`, `gosec`, `govet`, `revive`, `staticcheck`; formatters `gofmt` and `goimports`; config in `api/.golangci.yml`)
4. `go vet ./...`
5. `go test -race -cover ./...`

Web checks, from `web/` (AC-09):

1. `npm ci --ignore-scripts`
2. `npm run typecheck`
3. `npm run lint`
4. `npm run format:check` (`npm run format` fixes the files)
5. `npm test`
6. `npm run build`

The stack check (the `e2e` job) is `docker compose up --build --wait` and the URLs under Local start. Checks CI can't run are in [docs/manual-checks.md](docs/manual-checks.md).

## How a feature gets built

1. Write `specs/NNN-<slug>/spec.md`: user stories and numbered acceptance criteria (`AC-NN`).
2. Answer open questions; record architectural ones in `product/decisions.md` as `D-NNN`.
3. Write `plan.md`: design, contracts and the constitution check.
4. Write `tasks.md`: ordered tasks (`TNNN`), each tied to an acceptance criterion.
5. Implement on a branch and open a pull request to `master`; every acceptance criterion needs a passing test or a manual check (Article X).

## IDs used in the docs

| ID | Means | Defined in |
| --- | --- | --- |
| `P0`–`P5` | Roadmap phase | `product/roadmap.md` |
| `US-N.N` | User story | `product/user-stories.md` |
| `D-NNN` | Accepted decision | `product/decisions.md` |
| `Q-NN` | Question behind a decision (Q&A table) | `product/decisions.md` |
| `NNN-<slug>` | Feature: its spec folder | `specs/` |
| `AC-NN` | Acceptance criterion, numbered per spec | `specs/NNN-<slug>/spec.md` |
| `TNNN` | Task, numbered per spec | `specs/NNN-<slug>/tasks.md` |
| Article I–X | Constitution rule | `product/constitution.md` |
| `INJ-NN` | Prompt-injection security case | `docs/security-suites.md` |

## Documentation

| Document | For |
| --- | --- |
| [docs/menu.stream Diagram.drawio.svg](docs/menu.stream%20Diagram.drawio.svg) | The original sketch of the UI and the ingest flow |
| [docs/manual-checks.md](docs/manual-checks.md) | Checks CI can't run, one section per spec, with results |
| [docs/gates/TEMPLATE.md](docs/gates/TEMPLATE.md) | The record of a phase gate run; copy it to `docs/gates/pN-gate.md` |
| [docs/security-suites.md](docs/security-suites.md) | Prompt-injection cases (`INJ-NN`) for the extraction model |

## Reading the logs

The API writes one JSON line per request and event to stdout (D-037). To read them as `key=value` lines, pipe them through [`jq`](https://jqlang.org/):

```sh
# The API on its own (from api/)
go run ./cmd/api | jq -rR '(fromjson? | to_entries | map("\(.key)=\(.value)") | join(" ")) // .'

# The dev stack; --no-log-prefix drops the "api-1  | " prefix
docker compose logs -f --no-log-prefix api | jq -rR '(fromjson? | to_entries | map("\(.key)=\(.value)") | join(" ")) // .'

# Only errors
docker compose logs --no-log-prefix api | jq -cR 'fromjson? | select(.level == "ERROR")'
```

A request line then reads:

```
time=2026-12-12T15:10:02Z level=INFO msg=request method=GET path=/healthz status=200 duration_ms=0.41 request_id=9f2c...
```

Lines that aren't JSON pass through unchanged. Each request line carries a `request_id`, which is also sent in the `X-Request-Id` response header. Plain `docker compose logs` shows all services (`web` is Caddy, `db` is PostgreSQL).

## License

The source code is under the [MIT License](LICENSE) (D-020).
