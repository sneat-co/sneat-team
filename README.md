# sneat-team

Product repo for **Sneat.team** — the marketed home of the team-rituals suite
(Sprints & Retros, daily standups, and an anonymous team mood pulse), built on
the Sneat platform. The public site is [sneat.team](https://sneat.team).

Sneat.team is the work-team counterpart to the family-facing Sneat.app umbrella:
the same auth + spaces + contactus + calendarius foundation, but branded for
small-business and agile teams and defaulting to **team** spaces. The
retrospectus (Sprints & Retros / ScrumSpace) extension is gated to team/company
space types — it deliberately never surfaces in the family umbrella.

## Where the app lives today (interim)

The Sneat.team app's Angular/Ionic composition root is currently assembled in
[`sneat-co/sneat-apps`](https://github.com/sneat-co/sneat-apps) as the
**`team-app`** project (`apps/team-app`), a sibling of `sneat-app`. It reuses
the in-workspace `libs/scrumspace/{retrospectives,dailyscrum,scrummodels}`
extension and mounts the retrospectus routes for free via the shared
`@sneat/space-pages` space routing.

Why there and not here: the ScrumSpace libraries (`@sneat/ext-scrumspace-*`)
are not yet published to npm, so this repo cannot consume them as a standalone
Nx workspace. Assembling `team-app` inside `sneat-apps` (where the libraries
live) was the pragmatic path to ship a real, deployed app. **Follow-up:** once
`@sneat/ext-scrumspace-retrospectives` / `-scrummodels` / `-dailyscrum` are
published, this repo's `frontend/` scaffold becomes the in-repo composition
root and the app moves out of `sneat-apps`.

The `frontend/` tree here is still the `sneat-ext-template` scaffold (the
`contract` / `internal` / `shared` triad on the standard Sneat app shell) and is
retained as the destination for that move.

## Deployment (root-mount on sneat.team)

The site is a single Cloudflare Worker (`sneat-team`) served from
[`sneat-co/sneat.team-website`](https://github.com/sneat-co/sneat.team-website):

- The Astro landing owns `/` (and reserved public paths: sitemap, robots,
  favicon, og image, `/waitlist`).
- The Angular app is **root-mounted** — its SPA shell is stored as
  `dist/index.app.html` and served for every non-reserved deep link (`/login`,
  `/space/…`, `/my`, …) so the client router takes over. See
  `scripts/assemble-app.mjs` and `worker.js` in that repo (ADR 0001 root-mount
  pattern, mirroring requoter.app / rsvp.express).
- `POST /waitlist` stores signups in the `sneat_team_waitlist` KV namespace.

The `team-app` production build (from `sneat-apps`) is vendored into the website
repo's `app-dist/` and folded into the landing `dist/` at build time.

## Stack

- **Nx** workspace (`@nx/angular` 22), **Angular 21** + **Ionic 8**
- **Firebase** auth via the shared Sneat platform packages (`@sneat/app`,
  `@sneat/auth-ui`, …), foundational packages at **0.22**
- **Vitest** unit tests, **Playwright** e2e

## Standards

Build against the shared platform standards:

- **[Sneat extension standards](https://github.com/sneat-co/sneat-libs/blob/main/docs/extension-standards/README.md)** — backend wiring, frontend apps, and UX conventions.
- **[Frontend UX standards](https://github.com/sneat-co/sneat-specs/blob/main/standards/frontend-ux/README.md)** — cards, buttons, lists, page layout, forms, modals, and loading/empty/error states.
- **[Screen flows & the UI component checklist](https://github.com/sneat-co/sneat-specs/blob/main/standards/frontend-ux/flows.md)** — read **before** building any form, page, or wizard.
