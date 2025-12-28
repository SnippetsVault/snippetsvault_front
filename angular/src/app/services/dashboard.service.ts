import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {BehaviorSubject, Observable} from 'rxjs';
import {environment} from '../../environments/environment';
import {DashboardOverviewResponse, DashboardTeamOverview, DashboardVaultOverview} from '../models/dashboard.model';

@Injectable({providedIn: 'root'})
export class DashboardService {
  private readonly baseUrl = `${environment.apiUrl}/dashboard`;
  private readonly personalVaultsSubject = new BehaviorSubject<DashboardVaultOverview[]>([]);
  readonly personalVaults$ = this.personalVaultsSubject.asObservable();
  private hasLoadedPersonalVaults = false;
  private readonly teamsSubject = new BehaviorSubject<DashboardTeamOverview[]>([]);
  readonly teams$ = this.teamsSubject.asObservable();
  private hasLoadedTeams = false;

  constructor(private http: HttpClient) {}

  getOverview(): Observable<DashboardOverviewResponse> {
    return this.http.get<DashboardOverviewResponse>(this.baseUrl);
  }

  getPersonalVaults(): Observable<DashboardVaultOverview[]> {
    return this.http.get<DashboardVaultOverview[]>(`${this.baseUrl}/vaults`);
  }

  loadPersonalVaults(force = false): void {
    if (this.hasLoadedPersonalVaults && !force) {
      return;
    }

    this.getPersonalVaults().subscribe({
      next: (vaults) => {
        this.personalVaultsSubject.next(vaults);
        this.hasLoadedPersonalVaults = true;
      },
      error: () => {
        this.personalVaultsSubject.next([]);
      }
    });
  }

  getTeams(): Observable<DashboardTeamOverview[]> {
    return this.http.get<DashboardTeamOverview[]>(`${this.baseUrl}/teams`);
  }

  loadTeams(force = false): void {
    if (this.hasLoadedTeams && !force) {
      return;
    }

    this.getTeams().subscribe({
      next: (teams) => {
        this.teamsSubject.next(teams);
        this.hasLoadedTeams = true;
      },
      error: () => {
        this.teamsSubject.next([]);
      }
    });
  }
}
