import {Injectable} from '@angular/core';
import {BehaviorSubject, combineLatest, map} from 'rxjs';
import {VaultService} from './vault.service';
import {VaultSummary} from '../models/vault.model';
import {TeamService} from './team.service';
import {TeamDetail} from '../models/team.model';
import {DashboardService} from './dashboard.service';

export type WorkspaceMode = 'PERSONAL' | 'TEAMS';

export interface TeamVaultGroup {
  teamName: string;
  teamId: string;
  vaults: VaultSummary[];
}

@Injectable({
  providedIn: 'root'
})
export class WorkspaceService {
  private readonly modeSubject = new BehaviorSubject<WorkspaceMode>('PERSONAL');
  readonly mode$ = this.modeSubject.asObservable();

  readonly vaults$;
  readonly teamVaults$;

  private readonly isLoadingVaultsSubject = new BehaviorSubject<boolean>(false);
  readonly isLoadingVaults$ = this.isLoadingVaultsSubject.asObservable();

  constructor(
    private vaultService: VaultService,
    private teamService: TeamService,
    private dashboardService: DashboardService
  ) {
    const savedMode = localStorage.getItem('workspace_mode') as WorkspaceMode;
    if (savedMode && (savedMode === 'PERSONAL' || savedMode === 'TEAMS')) {
      this.modeSubject.next(savedMode);
    }

    this.refreshVaults();

    this.vaults$ = combineLatest([
      this.mode$,
      this.vaultService.personalVaults$
    ]).pipe(
      map(([mode, vaults]) => mode === 'PERSONAL' ? vaults : [])
    );

    this.teamVaults$ = combineLatest([
      this.mode$,
      this.teamService.teamsWithDetails$
    ]).pipe(
      map(([mode, teams]) => {
        if (mode === 'TEAMS') {
          return this.mapTeamsToGroups(teams);
        }
        return [];
      })
    );
  }

  setMode(mode: WorkspaceMode) {
    if (this.modeSubject.value !== mode) {
      this.modeSubject.next(mode);
      localStorage.setItem('workspace_mode', mode);
    }
  }

  get currentMode(): WorkspaceMode {
    return this.modeSubject.value;
  }

  refreshVaults() {
    this.isLoadingVaultsSubject.next(true);

    this.vaultService.loadPersonalVaults();
    this.teamService.loadTeamsWithDetails();

    // Refresh dashboard data if needed
    this.dashboardService.loadPersonalVaults(true);
    this.dashboardService.loadTeams(true);
    this.dashboardService.loadOverview(true);

    setTimeout(() => this.isLoadingVaultsSubject.next(false), 500);
  }

  private mapTeamsToGroups(teams: TeamDetail[]): TeamVaultGroup[] {
    return teams.map(team => ({
      teamName: team.name,
      teamId: team.id,
      vaults: team.vaults.map(v => ({
        id: v.id,
        name: v.name,
        description: null,
        members: 0,
        createdAt: v.createdAt,
        updatedAt: v.updatedAt,
        isDefault: v.isDefault
      }))
    }));
  }
}
