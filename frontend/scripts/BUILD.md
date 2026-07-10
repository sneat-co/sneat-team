# Building the Sneat.team app (for deploy / goal-3 cutover)

## Command

```bash
pnpm install                 # clean install of published @sneat/* + deps
pnpm build:app               # == nx build team-app --configuration=production
# or directly:
pnpm nx build team-app --configuration=production
```

`build:app` is defined in `package.json` `scripts` and runs the production
configuration (output hashing, budgets).

## Output (dist) — what goal 3 deploys

```
dist/apps/team-app/
└── browser/                 # the static SPA to serve / upload to hosting
    ├── index.html           # <base href="/">, <team-root></team-root>
    ├── favicon.ico
    ├── main-*.js, chunk-*.js (hashed), styles-*.css
```

The bundle is a flat, self-contained SPA — no subdirectories, no
`prerendered-routes.json` and no `3rdpartylicenses.txt` (ionicons/assets are
inlined into the hashed chunks). Deploy the contents of
`dist/apps/team-app/browser` as the site root (SPA fallback to `index.html`).
This matches `project.json`'s `serve-static`
`staticFilePath: dist/apps/team-app/browser`.

## Vendoring the app into sneat.team-website (source of truth for app-dist/)

The live site is a single Cloudflare Worker in
[`sneat-co/sneat.team-website`](https://github.com/sneat-co/sneat.team-website)
that **root-mounts a committed `app-dist/` bundle** (its `scripts/assemble-app.mjs`
folds it into the Astro landing `dist/`). As of the goal-3 cutover, THIS repo is
the source of that bundle (previously it came from `sneat-apps`).

To refresh the website's `app-dist/` from a fresh build:

```bash
# from frontend/, with a sibling sneat.team-website checkout:
pnpm vendor:app-dist
# or point at an explicit app-dist/ (e.g. a worktree):
node scripts/vendor-app-dist.mjs /path/to/sneat.team-website/app-dist
```

`scripts/vendor-app-dist.mjs` runs the production build, sanity-checks
`browser/index.html`, then **cleanly** replaces the target `app-dist/`
(delete-then-copy) so stale hashed chunks never linger. Default dest is
`../../sneat.team-website/app-dist` (a sibling checkout next to this repo);
override with the first arg or `SNEAT_WEBSITE_APP_DIST`. After it runs, review &
commit `app-dist/` in the website repo and push — its CI (`pnpm build` ->
`assemble-app.mjs` -> Cloudflare deploy) does the rest.

## Gates (all green as of assembly)

| gate    | command                                             | result     |
| ------- | --------------------------------------------------- | ---------- |
| install | `pnpm install`                                      | clean      |
| build   | `pnpm nx build team-app --configuration=production` | pass       |
| lint    | `pnpm nx lint team-app`                             | pass       |
| test    | `pnpm nx test team-app`                             | pass (6/6) |

## Retros wiring (resolved)

The Sprints & Retros pages are mounted from the published, COMPILED
`@sneat/ext-scrumspace-retrospectives@0.1.1` (partial-Ivy ng-packagr output)
via `...retrospectusRoutes` in `app/space/team-space.routes.ts`. Its
`canActivateRetrospectus` guard gates the pages to work-team space types
(team/company). The package's real peers are installed by the app per
convention: `@sneat/ext-meeting@0.1.0`, `@sneat/datetime@0.1.0`,
`@sneat/timer@0.1.0`, `@sneat/ext-scrumspace-scrummodels@0.1.1`.
(The 0.1.0 source-only publish that blocked this — unpublished deps + a
`RetrospectiveService` class-fields bug — was fixed upstream in 0.1.1.)
