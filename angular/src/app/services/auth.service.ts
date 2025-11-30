import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';

export interface SignInPayload {
  email: string;
  password: string;
  remember?: boolean;
  recaptchaToken?: string | null;
}

export interface SignUpPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: {
    first: string;
    second: string;
  };
  language?: string;
  acceptTerms?: boolean;
  recaptchaToken?: string | null;
}

export interface ResetPasswordPayload {
  password: string;
  passwordConfirmation?: string;
  recaptchaToken?: string | null;
}

export interface TwoStepVerifyPayload {
  code: string;
  backup_code?: string;
  email?: string;
  password?: string;
  recaptchaToken?: string | null;
}

export interface ProviderTwoStepPayload {
  code?: string;
  backup_code?: string;
  challenge: string;
  recaptchaToken?: string | null;
  remember?: boolean;
}

export type SocialProvider = 'google' | 'github' | 'gitlab';

@Injectable({providedIn: 'root'})
export class AuthService {

  constructor(private http: HttpClient) {}

  signIn(payload: SignInPayload): Observable<unknown> {
    return this.http.post(`${environment.apiAuthUrl}/login`, payload);
  }

  signUp(payload: SignUpPayload): Observable<unknown> {
    return this.http.post(`${environment.apiAuthUrl}/register`, payload);
  }

  requestPasswordReset(email: string, recaptchaToken?: string | null): Observable<unknown> {
    return this.http.post(`${environment.apiAuthUrl}/forgot-password`, {email, recaptchaToken});
  }

  resetPassword(token: string, payload: ResetPasswordPayload): Observable<unknown> {
    return this.http.put(`${environment.apiAuthUrl}/reset-password/${encodeURIComponent(token)}`, payload);
  }

  createPassword(token: string, payload: ResetPasswordPayload): Observable<unknown> {
    return this.http.put(`${environment.apiAuthUrl}/create-password/${encodeURIComponent(token)}`, payload);
  }

  verifyTwoStep(payload: TwoStepVerifyPayload): Observable<unknown> {
    return this.http.post(`${environment.apiAuthUrl}/login`, payload);
  }

  verifyProviderTwoStep(provider: SocialProvider, payload: ProviderTwoStepPayload): Observable<unknown> {
    return this.http.post(`${environment.apiAuthUrl}/2fa/oauth/${provider}`, payload);
  }

  refresh(refresh_token: string): Observable<unknown> {
    return this.http.post(`${environment.apiAuthUrl}/refresh`, {refresh_token});
  }

  verifyAccount(token: string): Observable<unknown> {
    return this.http.get(`${environment.apiAuthUrl}/confirm-email/${token}`);
  }

  checkUserRole(): Observable<unknown> {
    return this.http.get(`${environment.apiUserUrl}/check-user`);
  }

  logout(refresh_token: string): Observable<unknown> {
    return this.http.post(`${environment.apiAuthUrl}/logout`, {refresh_token});
  }

  socialConnectUrl(provider: SocialProvider, targetPath?: string): string {
    const baseUrl = `${environment.apiAuthUrl}/connect/${provider}`;

    if (!targetPath) {
      return baseUrl;
    }

    return `${baseUrl}?_target_path=${encodeURIComponent(targetPath)}`;
  }
}
