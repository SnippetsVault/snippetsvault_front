import {Injectable} from '@angular/core';
import {BehaviorSubject, Observable, of, switchMap, tap, shareReplay, forkJoin, map} from 'rxjs';
import {VaultService} from './vault.service';
import {VaultSummary} from '../models/vault.model';
import {TeamService} from './team.service';
import {TeamDetail} from '../models/team.model';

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

  private readonly vaultsSubject = new BehaviorSubject<VaultSummary[]>([]);
  readonly vaults$ = this.vaultsSubject.asObservable();

  private readonly teamVaultsSubject = new BehaviorSubject<TeamVaultGroup[]>([]);
  readonly teamVaults$ = this.teamVaultsSubject.asObservable();

  private readonly isLoadingVaultsSubject = new BehaviorSubject<boolean>(false);
  readonly isLoadingVaults$ = this.isLoadingVaultsSubject.asObservable();

  constructor(
    private vaultService: VaultService,
    private teamService: TeamService
  ) {
    const savedMode = localStorage.getItem('workspace_mode') as WorkspaceMode;
    if (savedMode && (savedMode === 'PERSONAL' || savedMode === 'TEAMS')) {
      this.modeSubject.next(savedMode);
    }

    this.refreshVaults();
  }

  setMode(mode: WorkspaceMode) {
    if (this.modeSubject.value !== mode) {
      this.modeSubject.next(mode);
      localStorage.setItem('workspace_mode', mode);
      this.refreshVaults();
    }
  }

  get currentMode(): WorkspaceMode {
    return this.modeSubject.value;
  }

  refreshVaults() {
    this.isLoadingVaultsSubject.next(true);
    this.vaultsSubject.next([]);
    this.teamVaultsSubject.next([]);

    const mode = this.currentMode;

    if (mode === 'PERSONAL') {
      this.vaultService.getPersonalVaults().pipe(
        tap(vaults => {
          this.vaultsSubject.next(vaults);
          this.teamVaultsSubject.next([]);
          this.isLoadingVaultsSubject.next(false);
        }),
        shareReplay(1)
      ).subscribe({
        error: () => {
          this.vaultsSubject.next([]);
          this.isLoadingVaultsSubject.next(false);
        }
      });
    } else {
      this.teamService.getTeams().pipe(
        switchMap(teams => {
          if (teams.length === 0) {
            return of([]);
          }
          const teamDetails$ = teams.map(team => this.teamService.getTeam(team.id));
          return forkJoin(teamDetails$);
        }),
        map((teamsDetails: TeamDetail[]) => {
          return teamsDetails.map(team => ({
            teamName: team.name,
            teamId: team.id,
            vaults: team.vaults.map(v => ({
              id: v.id,
              name: v.name,
              description: null,
              members: 0,
              createdAt: v.createdAt,
              updatedAt: v.updatedAt
            }))
          }));
        }),
        tap((teamGroups: TeamVaultGroup[]) => {
          this.teamVaultsSubject.next(teamGroups);
          this.vaultsSubject.next([]);
          this.isLoadingVaultsSubject.next(false);
        }),
        shareReplay(1)
      ).subscribe({
        error: () => {
          this.teamVaultsSubject.next([]);
          this.isLoadingVaultsSubject.next(false);
        }
      });
    }
  }
}
