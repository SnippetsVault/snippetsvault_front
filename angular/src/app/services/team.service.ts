import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';
import {CreateTeamPayload, InviteMemberPayload, TeamDetail, TeamSummary} from '../models/team.model';

@Injectable({providedIn: 'root'})
export class TeamService {
  private readonly baseUrl = `${environment.apiUrl}/team`;

  constructor(private http: HttpClient) {}

  getTeams(): Observable<TeamSummary[]> {
    return this.http.get<TeamSummary[]>(this.baseUrl);
  }

  getTeam(id: string): Observable<TeamDetail> {
    return this.http.get<TeamDetail>(`${this.baseUrl}/${id}`);
  }

  createTeam(payload: CreateTeamPayload): Observable<{message: string; id: string; createdAt: string}> {
    return this.http.post<{message: string; id: string; createdAt: string}>(this.baseUrl, payload);
  }

  updateTeam(id: string, payload: CreateTeamPayload): Observable<{message: string; updatedAt: string}> {
    return this.http.put<{message: string; updatedAt: string}>(`${this.baseUrl}/${id}`, payload);
  }

  deleteTeam(id: string): Observable<{message: string; deletedAt: string}> {
    return this.http.delete<{message: string; deletedAt: string}>(`${this.baseUrl}/${id}`);
  }

  inviteMembers(id: string, payload: InviteMemberPayload): Observable<{message: string}> {
    return this.http.post<{message: string}>(`${this.baseUrl}/${id}/invite`, payload);
  }

  archiveTeam(id: string): Observable<{message: string; isArchived: boolean}> {
    return this.http.post<{message: string; isArchived: boolean}>(`${this.baseUrl}/${id}/archive`, {});
  }

  getArchivedTeams(): Observable<TeamSummary[]> {
    return this.http.get<TeamSummary[]>(`${this.baseUrl}/archived`);
  }

  restoreTeam(id: string): Observable<{message: string; updatedAt: string}> {
    return this.http.post<{message: string; updatedAt: string}>(`${this.baseUrl}/${id}/restore`, {});
  }
}
