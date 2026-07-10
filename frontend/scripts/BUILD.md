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

| gate  | command                                                  | result |
|-------|----------------------------------------------------------|--------|
| install | `pnpm install`                                         | clean  |
| build | `pnpm nx build team-app --configuration=production`      | pass   |
| lint  | `pnpm nx lint team-app`                                   | pass   |
| test  | `pnpm nx test team-app`                                   | pass (6/6) |

## Known upstream gap (retros pages)

`@sneat/ext-scrumspace-retrospectives@0.1.0` is published as raw TypeScript
source whose page/service files import three sneat libs that were NOT published
to npm (`@sneat/ext-meeting`, `@sneat/datetime`, `@sneat/timer`) and contain a
latent bug (`RetrospectiveService.sneatApiService`). The retro ROUTE structure +
space-type gating (team/company only) are live via a local placeholder page
(`app/space/retros/team-retros-placeholder.page.ts`). Once those deps are
published and the bug fixed, swap the placeholder for `...retrospectusRoutes`
from the package in `app/space/team-space.routes.ts`.
