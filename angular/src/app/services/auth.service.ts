import {Injectable} from '@angular/core';
import {HttpClient, HttpContext} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';
import {FORM_ERROR_CONTEXT, FormErrorKey} from '../models/form.model';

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

export interface ResendTwoFactorPayload {
  provider: 'email';
  email?: string;
  challenge?: string;
  oauth_provider?: SocialProvider;
  recaptchaToken?: string | null;
}

@Injectable({providedIn: 'root'})
export class AuthService {

  constructor(private http: HttpClient) {}

  signIn(payload: SignInPayload, formErrorKey?: FormErrorKey): Observable<unknown> {
    return this.http.post(`${environment.apiAuthUrl}/login`, payload, this.withFormContext(formErrorKey));
  }

  signUp(payload: SignUpPayload, formErrorKey?: FormErrorKey): Observable<unknown> {
    return this.http.post(`${environment.apiAuthUrl}/register`, payload, this.withFormContext(formErrorKey));
  }

  requestPasswordReset(email: string, recaptchaToken?: string | null, formErrorKey?: FormErrorKey): Observable<unknown> {
    return this.http.post(
      `${environment.apiAuthUrl}/forgot-password`,
      {email, recaptchaToken},
      this.withFormContext(formErrorKey)
    );
  }

  resetPassword(token: string, payload: ResetPasswordPayload, formErrorKey?: FormErrorKey): Observable<unknown> {
    return this.http.put(
      `${environment.apiAuthUrl}/reset-password/${encodeURIComponent(token)}`,
      payload,
      this.withFormContext(formErrorKey)
    );
  }

  createPassword(token: string, payload: ResetPasswordPayload, formErrorKey?: FormErrorKey): Observable<unknown> {
    return this.http.put(
      `${environment.apiAuthUrl}/create-password/${encodeURIComponent(token)}`,
      payload,
      this.withFormContext(formErrorKey)
    );
  }

  verifyTwoStep(payload: TwoStepVerifyPayload, formErrorKey?: FormErrorKey): Observable<unknown> {
    return this.http.post(`${environment.apiAuthUrl}/login`, payload, this.withFormContext(formErrorKey));
  }

  verifyProviderTwoStep(provider: SocialProvider, payload: ProviderTwoStepPayload, formErrorKey?: FormErrorKey): Observable<unknown> {
    return this.http.post(
      `${environment.apiAuthUrl}/2fa/oauth/${provider}`,
      payload,
      this.withFormContext(formErrorKey)
    );
  }

  resendTwoFactorCode(payload: ResendTwoFactorPayload, formErrorKey?: FormErrorKey): Observable<unknown> {
    return this.http.post(`${environment.apiAuthUrl}/2fa/resend`, payload, this.withFormContext(formErrorKey));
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

  private withFormContext(formErrorKey?: FormErrorKey): {context: HttpContext} | undefined {
    if (!formErrorKey) {
      return undefined;
    }
    const context = new HttpContext().set(FORM_ERROR_CONTEXT, formErrorKey);
    return {context};
  }
}
