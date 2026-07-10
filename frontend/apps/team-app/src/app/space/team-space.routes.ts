import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Route,
  Router,
  UrlTree,
} from '@angular/router';
import { SpaceComponentBaseParams } from '@sneat/space-components';
// Space-type gate from the published scrumspace package. This is the only part
// of @sneat/ext-scrumspace-retrospectives that compiles against the published
// dependency set — see the NOTE below on why the retro PAGES cannot be mounted
// from the published package yet.
import { isRetrospectusEnabledForSpaceType } from '@sneat/ext-scrumspace-retrospectives/space-types';

// getSpaceRouteParam reads a space route param (spaceType/spaceID). With the
// app's paramsInheritanceStrategy: 'always' it is on route.paramMap directly;
// the pathFromRoot walk is a fallback. Mirrors the guard shipped in
// @sneat/ext-scrumspace-retrospectives/src/lib/retrospectus-routes.ts.
function getSpaceRouteParam(
  route: ActivatedRouteSnapshot,
  name: string,
): string | null {
  const own = route.paramMap.get(name);
  if (own) {
    return own;
  }
  for (const r of [...(route.pathFromRoot || [])].reverse()) {
    const v = r.paramMap.get(name);
    if (v) {
      return v;
    }
  }
  return null;
}

// canActivateRetrospectus gates the retro routes to work-team space types
// (team/company) using the PUBLISHED predicate; deep links on family/private
// spaces bounce back to the space page. Behaviourally identical to the guard
// exported by the scrumspace package (which we cannot import wholesale — see
// NOTE), so it stays in lock-step via isRetrospectusEnabledForSpaceType.
export const canActivateRetrospectus: CanActivateFn = (
  route,
): boolean | UrlTree => {
  const spaceType = getSpaceRouteParam(route, 'spaceType');
  if (isRetrospectusEnabledForSpaceType(spaceType)) {
    return true;
  }
  const router = inject(Router);
  const spaceID = getSpaceRouteParam(route, 'spaceID');
  return spaceType && spaceID
    ? router.createUrlTree(['/space', spaceType, spaceID])
    : router.createUrlTree(['/']);
};

// Thin, team-only space shell. It provides SpaceComponentBaseParams (which
// resolves the active space from the :spaceType/:spaceID route params) to all
// children, then mounts ONLY the team product's pages — unlike sneat-app's
// @sneat/space-pages, which bundles every extension. This keeps sneat.team
// decoupled while reusing the published @sneat/space-components context wiring.
//
// NOTE (retros pages): @sneat/ext-scrumspace-retrospectives@0.1.0 is published
// as raw TypeScript source whose page/service files import three sneat libs that
// were NOT published to npm (@sneat/ext-meeting, @sneat/datetime, @sneat/timer)
// and contain a latent bug (RetrospectiveService.sneatApiService). So the retro
// PAGES cannot be compiled from the published package yet — mounting
// retrospectusRoutes breaks the production build. Until those deps are
// published, the retros ROUTE STRUCTURE + SPACE-TYPE GATING (what this app
// needs to wire) are live here, pointing at a local placeholder page. Swap the
// placeholder for `...retrospectusRoutes` from the package once ext-meeting /
// datetime / timer are published and the service bug is fixed.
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
      {
        // Sprints & Retros flow entry (gated to work-team space types). Reachable
        // at space/:spaceType/:spaceID/retros.
        path: 'retros',
        pathMatch: 'full',
        data: { title: 'Retrospectives' },
        canActivate: [canActivateRetrospectus],
        loadComponent: () =>
          import('./retros/team-retros-placeholder.page').then(
            (m) => m.TeamRetrosPlaceholderPage,
          ),
      },
      {
        // A specific retrospective, selected via ?id={meetingID}. Same gating.
        path: 'retrospective',
        pathMatch: 'full',
        data: { title: 'Retrospective' },
        canActivate: [canActivateRetrospectus],
        loadComponent: () =>
          import('./retros/team-retros-placeholder.page').then(
            (m) => m.TeamRetrosPlaceholderPage,
          ),
      },
    ],
  },
];
