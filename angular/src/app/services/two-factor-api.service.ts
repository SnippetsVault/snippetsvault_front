import {Injectable} from '@angular/core';
import {HttpClient, HttpContext} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';
import {FormErrorKey} from '../models/form-layout.models';
import {FORM_ERROR_CONTEXT} from '../models/http-context-tokens';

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

  prepareEmail(formErrorKey?: FormErrorKey): Observable<{message: string}> {
    return this.http.post<{message: string}>(`${environment.apiAuthUrl}/2fa/email`, {}, this.withFormContext(formErrorKey));
  }

  confirmEmail(code: string, formErrorKey?: FormErrorKey): Observable<BackupCodesResponse> {
    return this.http.post<BackupCodesResponse>(`${environment.apiAuthUrl}/2fa/email`, {code}, this.withFormContext(formErrorKey));
  }

  prepareGoogle(formErrorKey?: FormErrorKey): Observable<GooglePreparationResponse> {
    return this.http.post<GooglePreparationResponse>(`${environment.apiAuthUrl}/2fa/google`, {}, this.withFormContext(formErrorKey));
  }

  confirmGoogle(code: string, formErrorKey?: FormErrorKey): Observable<BackupCodesResponse> {
    return this.http.post<BackupCodesResponse>(`${environment.apiAuthUrl}/2fa/google`, {code}, this.withFormContext(formErrorKey));
  }

  renewBackupCodes(): Observable<BackupCodesResponse> {
    return this.http.post<BackupCodesResponse>(`${environment.apiAuthUrl}/2fa/backup-codes/renew`, {});
  }

  requestDisable(password: string, formErrorKey?: FormErrorKey): Observable<{message: string}> {
    return this.http.post<{message: string}>(`${environment.apiAuthUrl}/2fa/disable`, {password}, this.withFormContext(formErrorKey));
  }

  confirmDisable(code: string, formErrorKey?: FormErrorKey): Observable<{message: string}> {
    return this.http.post<{message: string}>(`${environment.apiAuthUrl}/2fa/disable`, {code}, this.withFormContext(formErrorKey));
  }

  private withFormContext(formErrorKey?: FormErrorKey): {context: HttpContext} | undefined {
    if (!formErrorKey) {
      return undefined;
    }
    const context = new HttpContext().set(FORM_ERROR_CONTEXT, formErrorKey);
    return {context};
  }
}
