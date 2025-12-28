import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {BehaviorSubject, Observable, tap} from 'rxjs';
import {environment} from '../../environments/environment';
import {DashboardOverviewResponse, DashboardTeamOverview, DashboardVaultOverview} from '../models/dashboard.model';

@Injectable({providedIn: 'root'})
export class DashboardService {
  private readonly baseUrl = `${environment.apiUrl}/dashboard`;

  private readonly overviewSubject = new BehaviorSubject<DashboardOverviewResponse | null>(null);
  readonly overview$ = this.overviewSubject.asObservable();
  private readonly isOverviewLoadingSubject = new BehaviorSubject<boolean>(true);
  readonly isOverviewLoading$ = this.isOverviewLoadingSubject.asObservable();
  private hasLoadedOverview = false;

  private readonly personalVaultsSubject = new BehaviorSubject<DashboardVaultOverview[]>([]);
  readonly personalVaults$ = this.personalVaultsSubject.asObservable();
  private readonly isPersonalVaultsLoadingSubject = new BehaviorSubject<boolean>(true);
  readonly isPersonalVaultsLoading$ = this.isPersonalVaultsLoadingSubject.asObservable();
  private hasLoadedPersonalVaults = false;

  private readonly teamsSubject = new BehaviorSubject<DashboardTeamOverview[]>([]);
  readonly teams$ = this.teamsSubject.asObservable();
  private readonly isTeamsLoadingSubject = new BehaviorSubject<boolean>(true);
  readonly isTeamsLoading$ = this.isTeamsLoadingSubject.asObservable();
  private hasLoadedTeams = false;

  constructor(private http: HttpClient) {}

  loadOverview(force = false): void {
    if (this.hasLoadedOverview && !force) {
      this.isOverviewLoadingSubject.next(false);
      // On lance quand même la requête en background pour mettre à jour les données
      this.fetchOverview().subscribe();
      return;
    }

    this.isOverviewLoadingSubject.next(true);
    this.fetchOverview().subscribe({
      next: () => this.isOverviewLoadingSubject.next(false),
      error: () => this.isOverviewLoadingSubject.next(false)
    });
  }

  private fetchOverview(): Observable<DashboardOverviewResponse> {
    return this.http.get<DashboardOverviewResponse>(this.baseUrl).pipe(
      tap(overview => {
        this.overviewSubject.next(overview);
        this.hasLoadedOverview = true;
      })
    );
  }

  loadPersonalVaults(force = false): void {
    if (this.hasLoadedPersonalVaults && !force) {
      this.isPersonalVaultsLoadingSubject.next(false);
      // Background refresh
      this.fetchPersonalVaults().subscribe();
      return;
    }

    this.isPersonalVaultsLoadingSubject.next(true);
    this.fetchPersonalVaults().subscribe({
      next: () => this.isPersonalVaultsLoadingSubject.next(false),
      error: () => this.isPersonalVaultsLoadingSubject.next(false)
    });
  }

  private fetchPersonalVaults(): Observable<DashboardVaultOverview[]> {
    return this.http.get<DashboardVaultOverview[]>(`${this.baseUrl}/vaults`).pipe(
      tap(vaults => {
        this.personalVaultsSubject.next(vaults);
        this.hasLoadedPersonalVaults = true;
      })
    );
  }

  loadTeams(force = false): void {
    if (this.hasLoadedTeams && !force) {
      this.isTeamsLoadingSubject.next(false);
      // Background refresh
      this.fetchTeams().subscribe();
      return;
    }

    this.isTeamsLoadingSubject.next(true);
    this.fetchTeams().subscribe({
      next: () => this.isTeamsLoadingSubject.next(false),
      error: () => this.isTeamsLoadingSubject.next(false)
    });
  }

  private fetchTeams(): Observable<DashboardTeamOverview[]> {
    return this.http.get<DashboardTeamOverview[]>(`${this.baseUrl}/teams`).pipe(
      tap(teams => {
        this.teamsSubject.next(teams);
        this.hasLoadedTeams = true;
      })
    );
  }
}
