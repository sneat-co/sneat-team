// Main entry point for the Sneat.team app — the marketed home of the
// team-rituals suite (Sprints & Retros / ScrumSpace). Composition root: the
// same platform wiring as the requoter/schoolus per-product apps, but branded
// as Sneat.team and defaulting to work-team spaces (requiredSpaceType: 'team').
// The retrospectus (Sprints & Retros) routes are mounted via the space shell
// (see team-space.routes) from the published @sneat/ext-scrumspace-*
// packages, gated to team/company space types by canActivateRetrospectus.
import { bootstrapApplication } from '@angular/platform-browser';
import {
  provideRouter,
  withComponentInputBinding,
  withRouterConfig,
} from '@angular/router';
import {
  getStandardSneatProviders,
  provideAppInfo,
  provideRolesByType,
} from '@sneat/app';
import { authRoutes } from '@sneat/auth-ui';
import { provideTeamInternal } from '@sneat/extension-team-internal';
import { App } from './app/app';
import { appRoutes } from './app/app.routes';
import { teamAppEnvironmentConfig } from './environments/environment';
import { registerIonicons } from './register-ionicons';

bootstrapApplication(App, {
  providers: [
    ...getStandardSneatProviders(teamAppEnvironmentConfig),
    // Bind the team contract token (TEAM_SERVICE) to its concrete
    // implementation. The app is the composition root and wires -internal.
    ...provideTeamInternal(),
    // appId 'team' + requiredSpaceType 'team': Sneat.team defaults new spaces to
    // the work-team type, which is also what unlocks the retrospectus routes.
    provideAppInfo({
      appId: 'team',
      appTitle: 'Sneat.team',
      requiredSpaceType: 'team',
    }),
    // withComponentInputBinding: routed pages receive route params as inputs.
    // paramsInheritanceStrategy 'always': child routes (e.g. the retros pages
    // under space/:spaceType/:spaceID) inherit the parent space route's
    // :spaceType/:spaceID params — the retrospectus guard relies on this.
    provideRouter(
      [...appRoutes, ...authRoutes],
      withComponentInputBinding(),
      withRouterConfig({ paramsInheritanceStrategy: 'always' }),
    ),
    provideRolesByType(undefined),
  ],
}).catch((err) => console.error(err));

registerIonicons();
