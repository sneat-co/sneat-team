import { Route } from '@angular/router';
import { SpaceComponentBaseParams } from '@sneat/space-components';
import { retrospectusRoutes } from '@sneat/ext-scrumspace-retrospectives';

// Thin, team-only space shell. It provides SpaceComponentBaseParams (which
// resolves the active space from the :spaceType/:spaceID route params) to all
// children, then mounts ONLY the team product's pages — unlike sneat-app's
// @sneat/space-pages, which bundles every extension. This keeps sneat.team
// decoupled while reusing the published @sneat/space-components context wiring.
//
// The Sprints & Retros (retrospectus / ScrumSpace) pages come from the
// published @sneat/ext-scrumspace-retrospectives package. Its routes carry the
// canActivateRetrospectus guard, gating them to work-team space types
// (team/company) — deep links on other space types bounce back to the space
// page. Reachable at:
//   space/:spaceType/:spaceID/retros                 — retro flow entry
//   space/:spaceType/:spaceID/retrospective?id={id}  — a specific retrospective
export const teamSpaceRoutes: Route[] = [
  {
    path: '',
    providers: [SpaceComponentBaseParams],
    children: [
      {
        // team-specific side menu (the shared space menu) rendered into the
        // app shell's named "menu" outlet on space routes.
        path: '',
        loadComponent: () =>
          import('@sneat/space-components').then((m) => m.SpaceMenuComponent),
        outlet: 'menu',
      },
      {
        // The team space's main page is the retro flow entry.
        path: '',
        pathMatch: 'full',
        redirectTo: 'retros',
      },
      // Sprints & Retros space pages from the published scrumspace package
      // (guarded by canActivateRetrospectus inside the package).
      ...retrospectusRoutes,
    ],
  },
];
