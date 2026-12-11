@AGENTS-RULES.md

# AGENTS.md

Guidance for agents when working in this repository.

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

Status as of 2026-12-11. Docs and spec 001 (spec, plan, tasks); no code yet. `master` is at the merge of PR #12.

**Done**
- `product/` (mission, constitution v1.2, decisions, roadmap, tech-stack), `user-stories.md`, `plan.md` and this file are written.
- Decisions D-001 to D-040 are all Accepted; none is open. D-040 (PR #9): one VM runs everything, PostgreSQL stays, VM 2 and the storage service are dropped.
- Spec 001 (`specs/001-repository-and-dev-stack/`) is merged (PRs #7, #10, #12); no task is done yet.
- The agent guide is `AGENTS.md`, with `AGENTS-RULES.md`; `CLAUDE.md` only imports `AGENTS.md` (PR #8).
- `.jharness/`: `network.rules` allows `github.com:443` and `api.github.com:443`; `settings.json` has no mounts.

**Waiting on the user**
- The OK to start implementing spec 001.

**Git workflow here**
- Work goes on a branch and reaches `master` through a pull request that the user merges.
- The agent can add, commit and read git, it can create or switch branches, push to GitHub, open pull requests.
- The user merges the PR.
- Base every PR on `master`; don't stack PRs. PR #11 was based on #10's branch and merged there after #10 was merged, so its change missed `master` (redone in #12).

**Next, in this order**
1. Implement spec 001 (T001 to T018). Its T016 and T017 write the README and tick the Phase 0 items in `product/roadmap.md`.
2. `specs/002-api-contract-and-health`, then the rest of the list in `plan.md` section 7. A separate CI and security spec covers the scanners, CodeQL, Dependabot, fuzzing, SonarQube Cloud and the report-only checks (D-022).
3. Each spec gets `spec.md`, `plan.md` (with the filled constitution check) and `tasks.md`, in the format of jharness.dev, e.g. `specs/106-sonar-report/`.

**Unverified**
- The model shortlist and the speed estimates in D-015 come from the agent's own knowledge, not from the web or a measurement. The ingest spec must test them.
- D-022 was based on a read of jharness.dev's `.github/` and root `pom.xml` only, not on its D-135, D-136 or specs 102, 103 and 107.
- Of jharness.dev's specs, only 106 (`spec.md`, `tasks.md`) is recorded as read; whether a `plan.md` there was read before spec 001 is not recorded. jharness.dev lives in `/Users/can/projects/canmogol/jharness.dev`; mount it when it is needed.

**Conventions the user asked for**
- Concise, bullet-listed, technical answers.
- A short progress note at the start of each step.
- No code until the specs exist.
