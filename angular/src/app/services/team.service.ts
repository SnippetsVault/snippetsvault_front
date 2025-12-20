import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {BehaviorSubject, forkJoin, Observable, of, switchMap, tap} from 'rxjs';
import {environment} from '../../environments/environment';
import {CreateTeamPayload, InviteMemberPayload, TeamDetail, TeamSummary} from '../models/team.model';

@Injectable({providedIn: 'root'})
export class TeamService {
  private readonly baseUrl = `${environment.apiUrl}/team`;

  private readonly teamsWithDetailsSubject = new BehaviorSubject<TeamDetail[]>([]);
  readonly teamsWithDetails$ = this.teamsWithDetailsSubject.asObservable();

  constructor(private http: HttpClient) {}

  loadTeamsWithDetails(): void {
    this.http.get<TeamSummary[]>(this.baseUrl).pipe(
      switchMap(teams => {
        if (teams.length === 0) {
          return of([]);
        }
        const teamDetails$ = teams.map(team => this.getTeam(team.id));
        return forkJoin(teamDetails$);
      })
    ).subscribe({
      next: (details) => this.teamsWithDetailsSubject.next(details),
      error: () => this.teamsWithDetailsSubject.next([])
    });
  }

  getTeams(): Observable<TeamSummary[]> {
    return this.http.get<TeamSummary[]>(this.baseUrl);
  }

  getTeam(id: string): Observable<TeamDetail> {
    return this.http.get<TeamDetail>(`${this.baseUrl}/${id}`);
  }

  createTeam(payload: CreateTeamPayload): Observable<{message: string; id: string; createdAt: string}> {
    return this.http.post<{message: string; id: string; createdAt: string}>(this.baseUrl, payload).pipe(
      tap(() => this.loadTeamsWithDetails())
    );
  }

  updateTeam(id: string, payload: CreateTeamPayload): Observable<{message: string; updatedAt: string}> {
    return this.http.put<{message: string; updatedAt: string}>(`${this.baseUrl}/${id}`, payload).pipe(
      tap(() => this.loadTeamsWithDetails())
    );
  }

  deleteTeam(id: string): Observable<{message: string; deletedAt: string}> {
    return this.http.delete<{message: string; deletedAt: string}>(`${this.baseUrl}/${id}`).pipe(
      tap(() => this.loadTeamsWithDetails())
    );
  }

  inviteMembers(id: string, payload: InviteMemberPayload): Observable<{message: string}> {
    return this.http.post<{message: string}>(`${this.baseUrl}/${id}/invite`, payload).pipe(
      tap(() => this.loadTeamsWithDetails())
    );
  }

  archiveTeam(id: string): Observable<{message: string; isArchived: boolean}> {
    return this.http.post<{message: string; isArchived: boolean}>(`${this.baseUrl}/${id}/archive`, {}).pipe(
      tap(() => this.loadTeamsWithDetails())
    );
  }

  getArchivedTeams(): Observable<TeamSummary[]> {
    return this.http.get<TeamSummary[]>(`${this.baseUrl}/archived`);
  }

  restoreTeam(id: string): Observable<{message: string; updatedAt: string}> {
    return this.http.post<{message: string; updatedAt: string}>(`${this.baseUrl}/${id}/restore`, {}).pipe(
      tap(() => this.loadTeamsWithDetails())
    );
  }
}
