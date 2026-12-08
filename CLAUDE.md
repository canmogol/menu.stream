# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this repo is

menu.stream: a responsive web app (TypeScript) and API (Go) to search restaurant menus. Users submit a menu link; the backend validates it, extracts the menu, stores a snapshot or file and a thumbnail, and keeps the metadata searchable. The repo is planned with spec-driven development. **The docs in this repo are the source of truth**; nothing outside it (chat notes, the diagram image) overrides them. The layout follows jharness.dev. The repo is public (https://github.com/canmogol/menu.stream) and MIT-licensed (D-020): never commit secrets, only `.env.example` templates.

## Read first

| File | Why |
| --- | --- |
| `product/constitution.md` | Rules every change must follow. Read before planning or coding. |
| `product/decisions.md` | Decisions (`D-NNN`) and open items. Don't contradict accepted ones. |
| `product/roadmap.md` | Phases, items and gates. |
| `product/tech-stack.md` | Technologies and default limits. |
| `product/mission.md`, `user-stories.md`, `plan.md` | Scope, stories, architecture and modules. |
| `specs/NNN-<slug>/` | The feature being worked on: `spec.md`, `plan.md`, `tasks.md`. |
| `docs/menu.stream Diagram.drawio.svg` | The original sketch of the UI and the ingest flow. |

## How work is done

- No production code without a spec (constitution Article I). While only docs exist, write no code.
- Every feature: `specs/NNN-<slug>/` with `spec.md` (numbered AC-NN), `plan.md` (with the filled constitution check) and `tasks.md` (each task names its AC). Tick tasks `- [x]` as they are done.
- If a design would fail a constitution row, raise it with the user instead of writing it.
- Settled architecture goes into `product/decisions.md` (index row, `## D-NNN` section, Q&A row, `Last updated`) after the user confirms. Never change an accepted decision silently. `Proposed` and `Open` items need the user's answer first.
- Work on branches and open pull requests to `master`; the user merges.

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

## Current status and handoff

Status as of 2026-12-08. Docs only; no code and no specs yet. The repo is connected to GitHub and `master` holds the docs (PRs #1 and #2 are merged).

**Done**
- `product/` (mission, constitution v1.1, decisions, roadmap, tech-stack), `user-stories.md`, `plan.md` and this file are written.
- Decisions D-001 to D-022 are all Accepted; none is open. The diagram (`docs/menu.stream Diagram.drawio.svg`) was read and is summarized in `plan.md` and `product/tech-stack.md`.
- The repo is connected to https://github.com/canmogol/menu.stream, with the MIT `LICENSE` and a stub `README.md`.
- The diagrams live in `docs/`.
- `.jharness/` (`settings.json`, `network.rules` with `allow github.com:443`) is committed.

**Waiting on the user**
- The user reads the docs, then says "go ahead". Change docs the user asks for first; start no spec before that.

**Git workflow here**
- Work goes on a branch and reaches `master` through a pull request that the user merges.
- The agent can add, commit and read git, but it cannot create or switch branches, push without credentials, open pull requests, or stage `.jharness/`. The user does those in a terminal.
- So the user creates the branch (`git switch -c <name>`); the agent edits and commits; the user pushes, opens the PR and merges.

**Next, in this order**
1. Finish the Phase 0 items still unchecked in `product/roadmap.md`: tick the repo, `LICENSE` and README item once the README is more than a stub.
2. `specs/001-repository-and-dev-stack`, then `specs/002-api-contract-and-health`, then the rest of the list in `plan.md` section 7. A separate CI and security spec covers the scanners, CodeQL, Dependabot, fuzzing and report-only checks (D-022).
3. Each spec gets `spec.md`, `plan.md` (with the filled constitution check) and `tasks.md`, in the format of jharness.dev, e.g. `specs/106-sonar-report/`.

**Ask the user before doing**
- **The README:** what it should say beyond "A menu aggregate."
- **Sonar:** the user never answered; D-022 treats it as optional and report only.

**Unverified**
- The model shortlist and the speed estimates in D-015 come from the agent's own knowledge, not from the web or a measurement. The ingest spec must test them.
- D-022 was based on a read of jharness.dev's `.github/` and root `pom.xml` only, not on its D-135, D-136 or specs 102, 103 and 107.
- Of jharness.dev's specs only 106 (`spec.md`, `tasks.md`) was read, so read a `plan.md` there before writing the first spec. It lives in `/Users/can/projects/canmogol/jharness.dev`, which must be mounted again in a new session (`.jharness/settings.json` has no mounts now).

**Conventions the user asked for**
- Concise, bullet-listed, technical answers.
- A short progress note at the start of each step.
- No code until the specs exist.
