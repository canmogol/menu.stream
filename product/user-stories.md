# menu.stream — User Stories

High-level user stories for stakeholders. Each story names who it serves, what they get, and how we'll know it works. Detailed acceptance criteria go into each feature's `specs/NNN-feature/spec.md`.

Priority: **MVP** = needed for v0.1 · **Later** = after v0.1.
Phase refers to `product/roadmap.md`.
Epics group stories by user goal; phases are the build order, so an epic's stories can land in a later or earlier phase.

Last updated: 2026-12-11

---

## Personas

| Persona | Who they are | What they care about |
| --- | --- | --- |
| **Visitor** | Anyone looking for a place to eat, not signed in | Finding menus fast, without an account |
| **Member** | A visitor signed in with Google | Saving favorites, rating, adding menus |
| **Administrator** | Runs the catalog | Featuring good menus, keeping bad data out |
| **Operator** | Deploys and runs the service | Simple deployment, health checks, backups |
| **Contributor** | Works on menu.stream itself | Clear specs, fast local setup |

---

## Epic 1 — Find menus

| ID | Story | Acceptance (high level) | Priority | Phase |
| --- | --- | --- | --- | --- |
| US-1.1 | As a visitor, I want to type words and see matching menus, so I can find a place by name, dish or cuisine. | Text search over name, location, cuisine and menu items; no sign-in | MVP | P2 |
| US-1.2 | As a visitor, I want to filter by location, cuisine and price ($, $$, $$$), so I only see what fits. | Filters combine; the result list and count update | MVP | P2 |
| US-1.3 | As a visitor, I want to sort by most relevant, featured, cost low to high, cost high to low, average review or latest, so I can order the results my way. | Six sort options with the rules of D-019; ties end in the menu id; unrated and price-less menus last; cursor paging | MVP | P2 |
| US-1.4 | As a visitor, I want each result to show a thumbnail, name, location, cuisine and price, so I can pick without opening it. | Card with logo or screenshot thumbnail, name, location, cuisine, price category | MVP | P2 |
| US-1.5 | As a visitor, I want to tap "Near me" to use my location, or type a city or area if I can't or won't share it, so location filtering always works. | Browser location only on tap; denied or unavailable falls back to a text box; cards show the distance when known | MVP | P2 |
| US-1.6 | As a visitor, I want to open a menu and see its snapshot or file, so I can read it even if the original is gone. | Menu page shows the stored snapshot or PDF/image and a link to the original | MVP | P2 |
| US-1.7 | As a visitor on a phone, I want the same app to work on a small screen, so I don't need a separate app. | Responsive layout from 360 px wide | MVP | P2 |

## Epic 2 — Add menus

| ID | Story | Acceptance (high level) | Priority | Phase |
| --- | --- | --- | --- | --- |
| US-2.1 | As a member, I want to paste a menu link and send it, so the menu becomes searchable. | URL submitted; the user gets a processed menu link with snapshot and thumbnail data | MVP | P1 |
| US-2.2 | As a member, I want to be told when the link is not a valid menu, so I can fix or drop it. | Refusal code and message (D-018): unreachable, unsupported type, too large or small, not a menu (fewer than 3 items, or a page of many restaurants); nothing is stored | MVP | P1 |
| US-2.3 | As a member, I want HTML pages (single or multi page), PDFs and images to work, so most menus are covered. | The three source types are extracted into one metadata shape | MVP | P1 |
| US-2.4 | As the operator, I want submitted URLs fetched safely, so a bad link can't reach our network. | Private addresses, huge files and slow servers are refused | MVP | P1 |
| US-2.5 | As a member, I want a menu that already exists to be updated, not duplicated. | Same menu URL updates the existing entry (insert or update) | MVP | P1 |
| US-2.7 | As a member, I want to see my submission as pending, processed or refused, so I know when it is searchable. | Job status via polling; refusal shows a code and message; pending survives a model outage | MVP | P1 |
| US-2.8 | As the operator, I want limits per member, so one account can't flood the system. | 20 submissions per day and 3 concurrent jobs, configurable | MVP | P1 |
| US-2.6 | As a member, I want to upload a QR image and get the menu, so I can use a QR I photographed. | A QR holding a URL is decoded and handled as US-2.1 | Later | After v0.1 |

## Epic 3 — Account

| ID | Story | Acceptance (high level) | Priority | Phase |
| --- | --- | --- | --- | --- |
| US-3.1 | As a visitor, I want to sign in with Google, so I can use favorites, ratings and submissions. | Google sign-in and sign-out; the account menu shows Sign in, Favorites, Sign out | MVP | P3 |
| US-3.2 | As a member, I want to see my favorites in one list, so I can find them again. | Add and remove a favorite on any card; Favorites page | MVP | P3 |
| US-3.3 | As a member, I want to rate a menu from 1 to 5 stars, so others see what's good. | One rating per member per menu, changeable | MVP | P3 |
| US-3.4 | As a visitor, I want to see a menu's average rating, so I can trust the sort by review. | Average and count shown; the sort uses the average | MVP | P3 |
| US-3.5 | As a member, I want to delete my account and data. | Account, sessions, favorites and ratings removed; submitted menus stay without a submitter (D-029) | MVP | P3 |

## Epic 4 — Administration

| ID | Story | Acceptance (high level) | Priority | Phase |
| --- | --- | --- | --- | --- |
| US-4.1 | As an administrator, I want to mark menus as featured, so they come first in the Featured sort. | Admin-only toggle; featured order is defined | MVP | P4 |
| US-4.2 | As an administrator, I want to hide or remove a menu, so spam and wrong data leave the catalog. | Admin-only; hidden menus leave search | MVP | P4 |
| US-4.3 | As an administrator, I want to correct a menu's metadata by hand. | Edit cuisine, price category and location | Later | After v0.1 |

## Epic 5 — Run it

| ID | Story | Acceptance (high level) | Priority | Phase |
| --- | --- | --- | --- | --- |
| US-5.1 | As the operator, I want to deploy with Docker Compose on one VM, so setup is simple. | VM 1 starts from one compose file and one env file (D-040) | MVP | P0, P5 |
| US-5.2 | As the operator, I want health checks and logs, so I can see when something is down. | Every service has a health endpoint; structured logs | MVP | P5 |
| US-5.3 | As the operator, I want database and snapshot backups, so I can recover. | A documented, tested backup and restore | MVP | P5 |
| US-5.4 | As a contributor, I want to start the whole system locally with one command. | Compose file for development | MVP | P0 |

---

## Traceability

Every feature spec lists the story IDs it covers; every story ends up in at least one spec before its phase starts.
