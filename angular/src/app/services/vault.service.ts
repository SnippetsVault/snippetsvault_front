import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';
import {CreateVaultPayload, VaultDetail, VaultSummary} from '../models/vault.model';

@Injectable({providedIn: 'root'})
export class VaultService {
  private readonly baseUrl = `${environment.apiUrl}/vault`;

  constructor(private http: HttpClient) {}

  getPersonalVaults(): Observable<VaultSummary[]> {
    return this.http.get<VaultSummary[]>(this.baseUrl);
  }

  getVault(id: string): Observable<VaultDetail> {
    return this.http.get<VaultDetail>(`${this.baseUrl}/${id}`);
  }

  createVault(payload: CreateVaultPayload): Observable<{message: string; id: string; createdAt: string}> {
    return this.http.post<{message: string; id: string; createdAt: string}>(this.baseUrl, payload);
  }

  updateVault(id: string, payload: CreateVaultPayload): Observable<{message: string; updatedAt: string}> {
    return this.http.put<{message: string; updatedAt: string}>(`${this.baseUrl}/${id}`, payload);
  }

  deleteVault(id: string): Observable<{message: string; deletedAt: string}> {
    return this.http.delete<{message: string; deletedAt: string}>(`${this.baseUrl}/${id}`);
  }

  archiveVault(id: string): Observable<{message: string; isArchived: boolean}> {
    return this.http.post<{message: string; isArchived: boolean}>(`${this.baseUrl}/${id}/archive`, {});
  }

  getArchivedVaults(): Observable<VaultSummary[]> {
    return this.http.get<VaultSummary[]>(`${this.baseUrl}/archived`);
  }

  restoreVault(id: string): Observable<{message: string; updatedAt: string}> {
    return this.http.post<{message: string; updatedAt: string}>(`${this.baseUrl}/${id}/restore`, {});
  }
}
