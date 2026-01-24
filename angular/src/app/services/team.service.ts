import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, forkJoin, Observable, of, switchMap, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreateTeamPayload, InviteMemberPayload, TeamDetail, TeamSummary, TeamVault } from '../models/team.model';

@Injectable({ providedIn: 'root' })
export class TeamService {
  private readonly baseUrl = `${environment.apiUrl}/team`;

  private readonly teamsWithDetailsSubject = new BehaviorSubject<TeamDetail[]>([]);
  readonly teamsWithDetails$ = this.teamsWithDetailsSubject.asObservable();
  private readonly isTeamsWithDetailsLoadingSubject = new BehaviorSubject<boolean>(true);
  readonly isTeamsWithDetailsLoading$ = this.isTeamsWithDetailsLoadingSubject.asObservable();
  private hasLoadedTeamsWithDetails = false;

  constructor(private http: HttpClient) { }

  loadTeamsWithDetails(force = false): void {
    if (this.hasLoadedTeamsWithDetails && !force) {
      this.isTeamsWithDetailsLoadingSubject.next(false);
      return;
    }

    this.isTeamsWithDetailsLoadingSubject.next(true);
    this.http.get<TeamDetail[]>(`${this.baseUrl}?details=true`).subscribe({
      next: (teams) => {
        this.teamsWithDetailsSubject.next(teams);
        this.isTeamsWithDetailsLoadingSubject.next(false);
        this.hasLoadedTeamsWithDetails = true;
      },
      error: () => {
        this.isTeamsWithDetailsLoadingSubject.next(false);
      }
    });
  }

  getTeams(): Observable<TeamSummary[]> {
    return this.http.get<TeamSummary[]>(this.baseUrl);
  }

  getTeam(id: string): Observable<TeamDetail> {
    return this.http.get<TeamDetail>(`${this.baseUrl}/${id}`);
  }

  getTeamVaults(id: string): Observable<TeamVault[]> {
    return this.http.get<TeamVault[]>(`${this.baseUrl}/${id}/vaults`);
  }

  createTeam(payload: CreateTeamPayload): Observable<{ message: string; id: string; createdAt: string }> {
    return this.http.post<{ message: string; id: string; createdAt: string }>(this.baseUrl, payload).pipe(
      tap(() => this.loadTeamsWithDetails(true))
    );
  }

  updateTeam(id: string, payload: CreateTeamPayload): Observable<{ message: string; updatedAt: string }> {
    return this.http.put<{ message: string; updatedAt: string }>(`${this.baseUrl}/${id}`, payload).pipe(
      tap(() => this.loadTeamsWithDetails(true))
    );
  }

  deleteTeam(id: string): Observable<{ message: string; deletedAt: string }> {
    return this.http.delete<{ message: string; deletedAt: string }>(`${this.baseUrl}/${id}`).pipe(
      tap(() => this.loadTeamsWithDetails(true))
    );
  }

  inviteMembers(id: string, payload: InviteMemberPayload): Observable<{ message: string; sent: boolean }> {
    return this.http.post<{ message: string; sent: boolean }>(`${this.baseUrl}/${id}/invite`, payload).pipe(
      tap(() => this.loadTeamsWithDetails(true))
    );
  }

  archiveTeam(id: string): Observable<{ message: string; isArchived: boolean }> {
    return this.http.post<{ message: string; isArchived: boolean }>(`${this.baseUrl}/${id}/archive`, {}).pipe(
      tap(() => this.loadTeamsWithDetails(true))
    );
  }

  getArchivedTeams(): Observable<TeamSummary[]> {
    return this.http.get<TeamSummary[]>(`${this.baseUrl}/archived`);
  }

  restoreTeam(id: string): Observable<{ message: string; updatedAt: string }> {
    return this.http.post<{ message: string; updatedAt: string }>(`${this.baseUrl}/${id}/restore`, {}).pipe(
      tap(() => this.loadTeamsWithDetails(true))
    );
  }
}
