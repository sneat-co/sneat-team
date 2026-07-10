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
├── browser/                 # the static SPA to serve / upload to hosting
│   ├── index.html
│   ├── main-*.js, chunk-*.js, styles-*.css
│   └── svg/ …               # ionicons + assets
├── prerendered-routes.json
└── 3rdpartylicenses.txt
```

Deploy the contents of `dist/apps/team-app/browser` as the site root
(SPA fallback to `index.html`). This matches `project.json`'s
`serve-static` `staticFilePath: dist/apps/team-app/browser`.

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
