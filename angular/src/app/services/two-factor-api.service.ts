import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';

interface BackupCodesResponse {
  message: string;
  backup_codes: string[];
}

interface GooglePreparationResponse {
  message: string;
  secret: string;
  provisioning_uri: string;
}

@Injectable({providedIn: 'root'})
export class TwoFactorApiService {
  constructor(private http: HttpClient) {}

  prepareEmail(): Observable<{message: string}> {
    return this.http.post<{message: string}>(`${environment.apiAuthUrl}/2fa/email`, {});
  }

  confirmEmail(code: string): Observable<BackupCodesResponse> {
    return this.http.post<BackupCodesResponse>(`${environment.apiAuthUrl}/2fa/email`, {code});
  }

  prepareGoogle(): Observable<GooglePreparationResponse> {
    return this.http.post<GooglePreparationResponse>(`${environment.apiAuthUrl}/2fa/google`, {});
  }

  confirmGoogle(code: string): Observable<BackupCodesResponse> {
    return this.http.post<BackupCodesResponse>(`${environment.apiAuthUrl}/2fa/google`, {code});
  }

  renewBackupCodes(): Observable<BackupCodesResponse> {
    return this.http.post<BackupCodesResponse>(`${environment.apiAuthUrl}/2fa/backup-codes/renew`, {});
  }

  requestDisable(password: string): Observable<{message: string}> {
    return this.http.post<{message: string}>(`${environment.apiAuthUrl}/2fa/disable`, {password});
  }

  confirmDisable(code: string): Observable<{message: string}> {
    return this.http.post<{message: string}>(`${environment.apiAuthUrl}/2fa/disable`, {code});
  }
}
