# menu.stream
A menu aggregate.

## Where things are

| Path | What it holds |
| --- | --- |
| `product/mission.md` | What menu.stream is, its users and its scope |
| `product/constitution.md` | Rules every feature must follow, and the check each plan must pass |
| `product/roadmap.md` | Features by phase (P0–P5), with the gate that closes each phase |
| `product/tech-stack.md` | Technology choices, the deployment layout and default limits |
| `product/decisions.md` | Every decision, why it was made, and the questions behind it |
| `product/plan.md` | How menu.stream gets built: architecture, modules, phases and the first specs |
| `product/user-stories.md` | User stories by role, with their phase |
| `specs/NNN-<slug>/` | One folder per feature: `spec.md`, `plan.md`, `tasks.md` |
| `docs/security-suites.md` | The prompt-injection, malicious-repository, sandbox-escape and runaway-code cases (headers only for now) |
| `AGENTS.md` | Guidance for coding agents working in this repo |
| `AGENTS-RULES.md` | The user's working rules for agents, imported by `AGENTS.md` |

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
| `REPO-NN` | Malicious-repository security case | `docs/security-suites.md` |
| `ESC-NN` | Sandbox-escape security case | `docs/security-suites.md` |
| `RUN-NN` | Runaway-code security case | `docs/security-suites.md` |

## How a feature gets built

1. Write `specs/NNN-<slug>/spec.md`: user stories and numbered acceptance criteria (`AC-NN`).
2. Answer open questions; record architectural ones in `product/decisions.md` as `D-NNN`.
3. Write `plan.md`: design, contracts and the constitution check.
4. Write `tasks.md`: ordered tasks (`TNNN`), each tied to an acceptance criterion.
5. Implement on a branch and open a pull request to `master`; every acceptance criterion needs a passing test or a manual check (Article X).

## Status

Docs only; no code yet. Decisions D-001 to D-041 are accepted. Spec 001 (repository and dev stack) is written; implementing it is next and opens Phase 0. No phase gate has run yet; each run is recorded in `docs/gates/` from `docs/gates/TEMPLATE.md`.

## Documentation

| Document | For |
| --- | --- |
| [docs/menu.stream Diagram.drawio.svg](docs/menu.stream%20Diagram.drawio.svg) | The original sketch of the UI and the ingest flow |
| [docs/manual-checks.md](docs/manual-checks.md) | Checks CI can't run, one section per spec, with results |
| [docs/gates/TEMPLATE.md](docs/gates/TEMPLATE.md) | The record of a phase gate run; copy it to `docs/gates/pN-gate.md` |

## License

The source code is under the [MIT License](LICENSE) (D-020).
