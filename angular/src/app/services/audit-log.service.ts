import {Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';
import {AuditLog} from '../models/audit-log.model';

@Injectable({providedIn: 'root'})
export class AuditLogService {
  private readonly baseUrl = `${environment.apiUrl}/audit`;

  constructor(private http: HttpClient) {}

  getRecentActivity(limit = 50, offset = 0): Observable<AuditLog[]> {
    const params = this.buildParams(limit, offset);
    return this.http.get<AuditLog[]>(`${this.baseUrl}/activity`, {params});
  }

  getTeamAudit(teamId: string, limit = 100, offset = 0): Observable<AuditLog[]> {
    const params = this.buildParams(limit, offset);
    return this.http.get<AuditLog[]>(`${environment.apiUrl}/team/${teamId}/audit`, {params});
  }

  private buildParams(limit: number, offset: number): HttpParams {
    return new HttpParams()
      .set('limit', limit)
      .set('offset', offset);
  }
}
