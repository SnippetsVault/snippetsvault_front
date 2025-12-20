import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {BehaviorSubject, Observable, tap} from 'rxjs';
import {environment} from '../../environments/environment';
import {CreateVaultPayload, VaultDetail, VaultSummary} from '../models/vault.model';

@Injectable({providedIn: 'root'})
export class VaultService {
  private readonly baseUrl = `${environment.apiUrl}/vault`;

  private readonly personalVaultsSubject = new BehaviorSubject<VaultSummary[]>([]);
  readonly personalVaults$ = this.personalVaultsSubject.asObservable();

  constructor(private http: HttpClient) {}

  loadPersonalVaults(): void {
    this.http.get<VaultSummary[]>(this.baseUrl).subscribe({
      next: (vaults) => this.personalVaultsSubject.next(vaults),
      error: () => this.personalVaultsSubject.next([])
    });
  }

  getPersonalVaults(): Observable<VaultSummary[]> {
    return this.http.get<VaultSummary[]>(this.baseUrl);
  }

  getVault(id: string): Observable<VaultDetail> {
    return this.http.get<VaultDetail>(`${this.baseUrl}/${id}`);
  }

  createVault(payload: CreateVaultPayload): Observable<{message: string; id: string; createdAt: string}> {
    return this.http.post<{message: string; id: string; createdAt: string}>(this.baseUrl, payload).pipe(
      tap(() => {
        if (!payload.teamId) {
          this.loadPersonalVaults();
        }
      })
    );
  }

  updateVault(id: string, payload: CreateVaultPayload): Observable<{message: string; updatedAt: string}> {
    return this.http.put<{message: string; updatedAt: string}>(`${this.baseUrl}/${id}`, payload).pipe(
      tap(() => {
        if (!payload.teamId) {
          this.loadPersonalVaults();
        }
      })
    );
  }

  deleteVault(id: string): Observable<{message: string; deletedAt: string}> {
    return this.http.delete<{message: string; deletedAt: string}>(`${this.baseUrl}/${id}`).pipe(
      tap(() => this.loadPersonalVaults())
    );
  }

  archiveVault(id: string): Observable<{message: string; isArchived: boolean}> {
    return this.http.post<{message: string; isArchived: boolean}>(`${this.baseUrl}/${id}/archive`, {}).pipe(
      tap(() => this.loadPersonalVaults())
    );
  }

  getArchivedVaults(): Observable<VaultSummary[]> {
    return this.http.get<VaultSummary[]>(`${this.baseUrl}/archived`);
  }

  restoreVault(id: string): Observable<{message: string; updatedAt: string}> {
    return this.http.post<{message: string; updatedAt: string}>(`${this.baseUrl}/${id}/restore`, {}).pipe(
      tap(() => this.loadPersonalVaults())
    );
  }
}
