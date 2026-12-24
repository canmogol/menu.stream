@AGENTS-RULES.md

# AGENTS.md

Guidance for agents when working in this repository.

## What this repo is

menu.stream: a responsive web app (TypeScript) and API (Go) to search restaurant menus. Users submit a menu link; the backend validates it, extracts the menu, stores a snapshot or file and a thumbnail, and keeps the metadata searchable. The repo is planned with spec-driven development. **The docs in this repo are the source of truth**; nothing outside it (chat notes, the diagram image) overrides them. The repo is public (https://github.com/canmogol/menu.stream) and MIT-licensed (D-020): never commit secrets, only `.env.example` templates.

## Read first

| File | Why |
| --- | --- |
| `product/constitution.md` | Rules every change must follow. Read before planning or coding. |
| `product/decisions.md` | Decisions (`D-NNN`) and open items. Don't contradict accepted ones. |
| `product/roadmap.md` | Phases, items and gates. |
| `product/tech-stack.md` | Technologies and default limits. |
| `product/mission.md`, `product/user-stories.md`, `product/plan.md` | Scope, stories, architecture and modules. |
| `specs/NNN-<slug>/` | The feature being worked on: `spec.md`, `plan.md`, `tasks.md`. |
| `docs/menu.stream Diagram.drawio.svg` | The original sketch of the UI and the ingest flow. |
| `docs/security-suites.md` | Prompt-injection cases (`INJ-NN`) for the extraction model. |
| `docs/manual-checks.md` | Checks CI can't run, one section per spec, with results (Article X). |
| `docs/gates/TEMPLATE.md` | The record of a phase gate run; copy it to `docs/gates/pN-gate.md`. |

## Finding the current state

| To find | Check |
| --- | --- |
| Where `master` is | `git log`, or `fn.syncState()` |
| Open pull requests | `fn.openPullRequests()`; one pull request: `fn.pullRequest(n)` |
| Spec progress | The ticks in `specs/NNN-<slug>/tasks.md` |
| Phase progress | The ticks in `product/roadmap.md`; gate runs in `docs/gates/` |
| Decisions and their status | The index of `product/decisions.md` |
| What to build next | `product/plan.md` section 7 and `product/roadmap.md` |

Do not write status into this file; it goes stale.

## Repo layout

Folders, from `product/plan.md` section 2 and spec 001 (AC-01):

| Path | Holds |
| --- | --- |
| `web/` | Web app (TypeScript, Next.js) |
| `api/` | API (Go); entry point `api/cmd/api`; `api/internal/httpserver/`; later `api/internal/{fetch,ingest,search,store}/` and `api/openapi.yaml` |
| `deploy/caddy/` | The Caddy config for dev and production |
| `compose.yaml` | The dev stack (root) |
| `.github/workflows/` | CI |

Commands to start the stack and run the checks are in `README.md`.

## How work is done

- No production code without a spec (constitution Article I): write code only for a merged spec (spec, plan, tasks).
- Every feature: `specs/NNN-<slug>/` with `spec.md` (numbered AC-NN), `plan.md` (with the filled constitution check) and `tasks.md` (each task names its AC). Tick tasks `- [x]` as they are done.
- If a design would fail a constitution row, raise it with the user instead of writing it.
- Settled architecture goes into `product/decisions.md` (index row, `## D-NNN` section, Q&A row, `Last updated`) after the user confirms. Never change an accepted decision silently. `Proposed` and `Open` items need the user's answer first.
- Tasks in `tasks.md`: `[P]` marks tasks that can run in parallel with other `[P]` tasks in the same group (defined in spec 001's `tasks.md`).
- Git: branch from `master`, one pull request per change, the user merges.
  - The agent may add, commit, create or switch branches, push and open pull requests.
  - Base every pull request on `master`; never stack them. PR #11 was based on #10's branch and merged there, so its change missed `master` (redone in #12).
  - Branch names: short kebab-case after the spec or decision, e.g. `spec-001-repository-and-dev-stack`, `d-041-operator-submit`.
- Start each step with a short progress note.
- Spec status (the `Status` line of `spec.md` and `plan.md`): Draft until implementation starts; In progress from the first implementation PR; Done in the PR that finishes it (`product/plan.md` section 6).

## Definition of done for a PR

- Every AC has a passing test or a manual check recorded in `docs/manual-checks.md` (Article X).
- The spec's tasks are ticked in `tasks.md`.
- CI is green; until the CI workflow exists (spec 001, Group 4), the PR body lists the local results of `go test`, `go vet` and the npm scripts instead.
- `CHANGELOG.md` has an entry once it exists (spec 001, T016); finishing a spec also updates its status and the roadmap items (`product/plan.md` section 6).
- The OpenAPI and regression-test rules are under Code rules.

## Code rules (from the constitution)

- Search is public; submit, favorites and ratings need a session; admin actions need the admin role; checked on the server.
- Every user-supplied URL is fetched only through the one fetcher (http/https, no private addresses, limits).
- Fetched content is parsed and escaped, never executed; snapshots are served under a strict CSP.
- Models are called only through the OpenAI-compatible interface; their output is validated against a schema.
- Secrets come from environment variables or files outside the repo; never log them.
- The OpenAPI file changes in the same pull request as the API.
- Every security bug gets a regression test first.

## Writing docs

Short and specific: tables for comparisons, numbered lists for steps, one idea per bullet. Keep the formats of the `product/` files and the spec files.

## Open checks

- The model shortlist and the speed estimates in D-015 come from the agent's own knowledge, not from the web or a measurement. The ingest spec must test them.

## Agent tooling (`.jharness/`)

- `network.rules`: allows `github.com:443` and `api.github.com:443` (git and pull requests), `proxy.golang.org:443` (Go modules), `sum.golang.org:443` (Go checksum database), `registry.npmjs.org:443` (npm packages), `nodejs.org:443` (Node release index, to find the LTS version), `gcr.io:443`, `auth.docker.io:443` and `registry-1.docker.io:443` (base-image digests), `raw.githubusercontent.com:443` (official image Dockerfiles, such as docker-library/postgres and caddy-docker).
- Custom agent `tester` (`agents/tester/`): runs the Go and npm tests and reports failures briefly; read-only, never edits code.
- Custom agent `runner` (`agents/runner/`): reports builds, tests and lint on the local Gemma model. Start it only with `fn.runLocal("runner", 'fn.check("go")')`, never with a plain request or `fn.briefSubagent`. When you only need the result, call `fn.check` directly.
- Saved functions are in `.jharness/functions/`; list them with `api.functions()` and change them only with `api.saveFunction`.
- `api.saveFunction` writes the description as the file's first comment line; pass code without its own leading comment, or the line is doubled.
- Send a follow-up on files an idle subagent already worked on to that agent: `fn.briefSubagent(task, {agent: "sub-N"})` sends it with `api.messageAgent`. Spawn a new one only when no idle agent fits, or when a smaller model is enough and the idle one carries a large context.

Brief subagents with `fn.briefSubagent`: it passes `AGENTS-RULES.md` on, as that file requires.
