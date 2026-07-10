import { Route } from '@angular/router';
import { AuthGuard } from '@angular/fire/auth-guard';
import { redirectToLoginIfNotSignedIn } from '@sneat/auth-core';
import { spaceHomeRedirectGuard } from '@sneat/space-services';

export const appRoutes: Route[] = [
  {
    // Authenticated landing: lists the user's spaces (defaulting new spaces to
    // the team type — see team-home-page). Unauthenticated visitors are
    // redirected to /login by the auth guard.
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./home/team-home-page.component').then(
        (m) => m.TeamHomePageComponent,
      ),
    canActivate: [AuthGuard],
    data: { authGuardPipe: () => redirectToLoginIfNotSignedIn },
  },
  {
    // Space-scoped routes host the team pages (Sprints & Retros), mirroring
    // sneat-app's space/:spaceType/:spaceID mount point. The retros routes are
    // gated to work-team space types by the scrumspace guard.
    path: 'space/:spaceType/:spaceID',
    loadChildren: () =>
      import('./space/team-space.routes').then((m) => m.teamSpaceRoutes),
  },
  {
    // sneat-auth-menu-item navigates here on sign-out; mirror sneat-app and
    // redirect to the login page (where the sign-in form is shown).
    path: 'signed-out',
    pathMatch: 'full',
    redirectTo: 'login',
  },
  {
    // Personal area, guarded. The side menu's sneat-auth-menu-item "signed in as"
    // row links to /my.
    path: 'my',
    canActivate: [AuthGuard],
    data: { authGuardPipe: () => redirectToLoginIfNotSignedIn },
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'profile' },
      {
        // Space-less entry that the shared spaceHomeRedirectGuard sends to the
        // user's active-or-team space's retros page. If the user has no team
        // space yet, the guard falls through and the home page (spaces list)
        // renders so they can create/pick one.
        path: 'retros',
        canActivate: [spaceHomeRedirectGuard('retros')],
        data: { title: 'My retrospectives' },
        loadComponent: () =>
          import('./home/team-home-page.component').then(
            (m) => m.TeamHomePageComponent,
          ),
      },
      {
        path: 'profile',
        data: { title: 'My profile' },
        loadComponent: () =>
          import('./my/my-profile-page.component').then(
            (m) => m.MyProfilePageComponent,
          ),
      },
    ],
  },
];
