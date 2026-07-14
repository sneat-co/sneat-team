import { TEAM_SERVICE } from './team-service';
import { TeamService } from './services';
import { provideTeam } from './provide-team';

describe('provideTeam', () => {
  it('provides TeamService and binds it to TEAM_SERVICE', () => {
    const providers = provideTeam();
    expect(providers).toContain(TeamService);
    expect(providers).toContainEqual({
      provide: TEAM_SERVICE,
      useExisting: TeamService,
    });
  });
});
