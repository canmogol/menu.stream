# menu.stream — Mission

Last updated: 2026-12-11

## Pitch

menu.stream is a free, open-source (MIT) responsive web app where anyone can search restaurant menus by cuisine, price and location, and where any signed-in user can add a menu by pasting its link. The service reads the page or file, stores a snapshot and a thumbnail, and keeps the menu's metadata searchable.

## The problem

- **Menus are scattered.** They live on restaurant sites as HTML pages, PDFs and photos. Search engines don't show them side by side.
- **They can't be compared.** There's no common way to filter by cuisine, price category or location, or to sort by cost or rating.
- **Menus change or disappear.** A link that works today may be a 404 tomorrow.

## Who it's for

| User | Need |
| --- | --- |
| Visitor | Find a place to eat by cuisine, price and location, without signing in |
| Member | Save favorites, rate menus and add menus they found |
| Administrator | Choose which menus are featured and keep the catalog clean |
| Operator | Run the service on one VM with Docker Compose (D-040) |

## The solution

- **Link in, searchable menu out.** The user submits a URL; the backend validates it, extracts the menu and its metadata, stores a snapshot or file and a thumbnail, and returns the processed menu link.
- **Search for everyone.** Anonymous search with filters (location, cuisine, price, text) and sort (most relevant, featured, cost, average review, latest).
- **Accounts only where needed.** Google sign-in for submitting, favorites and ratings.
- **Responsive web first.** One web app for phone and desktop; a mobile app may be built from it later (D-001).

## Principles

The binding rules are in `constitution.md`. In short: specs before code; search is public, writes need an account; every submitted URL is untrusted; the extraction model sits behind an OpenAI-compatible interface; simple deployment.

## Scope for v0.1

In:
- Responsive web app: search, filter, sort, results with thumbnails, menu detail.
- Submit a menu by URL (HTML single or multi page, PDF, image).
- Validation, extraction, snapshot or file storage, thumbnail generation.
- Google sign-in, favorites, ratings (1–5 stars) and the average review.
- Account deletion and a privacy page (D-029).
- Administrator-set "Featured".
- Docker Compose deployment on one VM (D-040).

Out (for now):
- Native mobile apps (D-001).
- QR image upload: a QR is assumed to hold a URL, so it's the same as submitting a URL until real QR menus are found (D-002).
- Restaurant owner accounts or claims; there is no owner concept (D-007).
- Orders, reservations, payments, user reviews with text.

## Success measures

- A submitted menu link is searchable within minutes (target set in the ingest spec).
- A search with filters returns results in under 1 second for the first page (target set in the search spec).
- A fresh deployment from the repo on one empty VM works from the README alone (D-040).
