import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { SpaceBaseComponent } from '@sneat/space-components';

// PLACEHOLDER for the Sprints & Retros (retrospectus / ScrumSpace) space page.
//
// The real retro UI lives in @sneat/ext-scrumspace-retrospectives, but that
// package@0.1.0 cannot be compiled against the published dependency set yet: its
// page/service source imports three sneat libs that were not published to npm
// (@sneat/ext-meeting, @sneat/datetime, @sneat/timer) and ships a latent bug
// (RetrospectiveService.sneatApiService). This stub keeps the retros route +
// space-type gating (team/company only) live and the production build green
// until those upstream deps are published — then swap this for the package's
// RetrospectivePageComponent via `...retrospectusRoutes` (see team-space.routes).
@Component({
  selector: 'team-retros-placeholder',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <ion-header>
      <ion-toolbar color="light">
        <ion-buttons slot="start"><ion-menu-button /></ion-buttons>
        <ion-title>Retrospectives</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-card>
        <ion-card-header>
          <ion-card-title>Sprints &amp; Retros — coming soon</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <p>
            The retrospectives experience for this team space is being wired up.
          </p>
          <p>
            It ships in <code>&#64;sneat/ext-scrumspace-retrospectives</code>,
            which is pending publication of its
            <code>&#64;sneat/ext-meeting</code>,
            <code>&#64;sneat/datetime</code> and <code>&#64;sneat/timer</code>
            dependencies.
          </p>
        </ion-card-content>
      </ion-card>
    </ion-content>
  `,
})
export class TeamRetrosPlaceholderPage extends SpaceBaseComponent {
  constructor() {
    super();
  }
}
