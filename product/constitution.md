# menu.stream — Constitution

The rules every feature must follow. A feature's `plan.md` must pass the constitution check below before tasks are written. Changing an article needs a new entry in `decisions.md` that says why.

Version 1.2 · Ratified 2026-12-08 · Amended 2026-12-08 (Article VI: the model host, D-015) · Amended 2026-12-11 (Article VI: one VM, D-040)

---

## Articles

### I. Spec before code
No production code without a spec: `specs/NNN-<slug>/spec.md`, `plan.md`, `tasks.md`. Every task names the acceptance criteria (AC-NN) it proves. The docs are the source of truth.
*Source: D-010*

### II. Search is public, writes need an account
Search, filters, sort and menu pages work without signing in. Submitting a menu, favorites and ratings need a signed-in user. Administrator actions need the administrator role. Authorization is checked on the server for every request.
*Source: D-004*

### III. Every submitted URL is untrusted
The server fetches user-supplied URLs only through one fetcher that: allows only http and https; blocks private, loopback, link-local and metadata addresses (also after redirects and DNS resolution); limits redirects, size and time; and runs without credentials. No other code fetches user URLs.
*Source: D-011*

### IV. Fetched content is never executed
HTML, PDF and images from the web are parsed, not run. Stored snapshots are served from a separate origin or with a strict Content-Security-Policy and no scripts. Text from menus is escaped wherever it's shown.
*Source: D-011*

### V. The model is behind an interface
Extraction may use a model only through an OpenAI-compatible API, with the base URL, model name and key from configuration. The model's output is treated as untrusted input and validated against a schema before it's stored. The service works with any compatible model, local or hosted.
*Source: D-003*

### VI. One simple deployment
The system runs as Docker Compose on one VM. The model server runs on a separate Mac mini, reached over a private network with an API key. No other orchestrator in v0.1. Every service has a health check and its configuration comes from environment variables.
*Source: D-009*

### VII. Secrets stay out of the repo
Keys, OAuth client secrets and database passwords come from environment variables or files outside the repository. Nothing secret is logged.
*Source: D-009*

### VIII. Location is the user's choice
The browser's location is requested only after the user taps "Near me". Anonymous search locations aren't stored. A denied or missing location falls back to text entry.
*Source: D-006*

### IX. A typed contract between web and API
The web app and the API share a written API contract (OpenAPI), kept in the repo. A change to the API changes the contract in the same pull request.
*Source: D-008, D-012*

### X. Tested and traceable
Every acceptance criterion is covered by a test or a manual check listed in `tasks.md`. Every security bug gets a regression test first.
*Source: D-010*

---

## Constitution check (copy into every plan.md)

| Article | Question | Result |
| --- | --- | --- |
| I | Is there a spec with numbered acceptance criteria? | |
| II | Are public and signed-in actions separated and checked on the server? | |
| III | Does every fetch of a user URL go through the one fetcher? | |
| IV | Is fetched content parsed, escaped and never run? | |
| V | Is model use behind the OpenAI-compatible interface, with output validated? | |
| VI | Does it fit one VM with Docker Compose? | |
| VII | Are secrets outside the repo and the logs? | |
| VIII | Is location used only on the user's action? | |
| IX | Is the API contract updated? | |
| X | Does each AC have a test or manual check? | |
