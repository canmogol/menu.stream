# Manual checks

Checks CI can't run, one section per spec, with their results (constitution Article X). Run the checks of a spec before its pull request is merged, then add a row to its results table: date, OS, Docker version, result (pass or fail, with a note on a failure) and who ran it.

## How to run them

1. Use a clean clone: `git clone https://github.com/canmogol/menu.stream.git` into a new folder, with no `.env` file and no earlier Compose volumes for it.
2. Follow the steps of the spec's section below.
3. Record the result in that section's table. Do not edit earlier rows.

## Spec 001: repository and dev stack

Covers AC-06 and AC-07. Run it once on macOS and once on Linux.

Prerequisite: Docker with Compose v2 (`docker compose version` works). Port 8080 on `127.0.0.1` is free; if not, set `WEB_PORT` (see `.env.example`) and use that port below.

1. Clone the repository and `cd` into it. Check that `.env` does not exist.
2. Run `docker compose up --build --wait`. It ends without an error and `docker compose ps` lists `web`, `api` and `db` as healthy.
3. Open http://localhost:8080/ in a browser: the placeholder page shows "menu.stream".
4. Open http://localhost:8080/api/healthz: it returns status `200` and `{"status":"ok"}`.
5. Open http://localhost:8080/api/nope: it returns `404` (from the API).
6. Open http://localhost:8080/nope: it returns `404` and the exported 404 page.
7. Run `docker compose ps` and check that only `web` publishes a port, as `127.0.0.1:8080->8080/tcp`; `db` and `api` publish none.
8. Run `git status`: nothing new is untracked or changed by the stack (no secret was written to the repository).
9. Run `docker compose down -v`: the containers, networks and the database volume are removed.

## Results

### Spec 001

| Date | OS | Docker version | Result | By |
| --- | --- | --- | --- | --- |
|  |  |  |  |  |
