import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';
import {CreateVaultPayload, VaultSummary} from '../models/vault.model';

@Injectable({providedIn: 'root'})
export class VaultService {
  private readonly baseUrl = `${environment.apiUrl}/vault`;

  constructor(private http: HttpClient) {}

  getPersonalVaults(): Observable<VaultSummary[]> {
    return this.http.get<VaultSummary[]>(this.baseUrl);
  }

  createVault(payload: CreateVaultPayload): Observable<{message: string; id: string; createdAt: string}> {
    return this.http.post<{message: string; id: string; createdAt: string}>(this.baseUrl, payload);
  }
}
