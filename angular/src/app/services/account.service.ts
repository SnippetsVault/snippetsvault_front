import { Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable, finalize, of, shareReplay, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { UserAccount } from '../models/user.model';
import { UserService } from './user.service';
import { FORM_ERROR_CONTEXT, FormErrorKey } from '../models/form.model';
import { LanguageCode } from './translation.service';

@Injectable({ providedIn: 'root' })
export class AccountService {
  private loading$?: Observable<UserAccount>;

  constructor(private http: HttpClient,
    private userService: UserService) { }

  loadAccount(forceRefresh = false): Observable<UserAccount> {
    const cached = this.userService.currentUser;
    const hasFullAccount = cached?.connections !== undefined;

    if (cached && hasFullAccount && !forceRefresh) {
      return of(cached);
    }

    if (!this.loading$ || forceRefresh) {
      this.loading$ = this.http.get<UserAccount>(`${environment.apiUserUrl}/account`).pipe(
        tap((account) => this.userService.setUser({ ...cached, ...account })),
        finalize(() => {
          this.loading$ = undefined;
        }),
        shareReplay(1),
      );
    }

    return this.loading$;
  }

  changePassword(
    payload: { currentPassword: string; newPassword: string; confirmPassword: string },
    formErrorKey?: FormErrorKey
  ): Observable<{ message: string }> {
    const body = {
      currentPassword: payload.currentPassword,
      newPassword: payload.newPassword,
      confirmPassword: payload.confirmPassword,
    };

    return this.http.put<{ message: string }>(`${environment.apiUserUrl}/change-password`, body, this.withFormContext(formErrorKey));
  }

  changeFullName(
    payload: { firstName: string; lastName: string },
    formErrorKey?: FormErrorKey
  ): Observable<{ message: string }> {
    const body = {
      firstName: payload.firstName,
      lastName: payload.lastName,
    };

    return this.http.put<{ message: string }>(`${environment.apiUserUrl}/change-fullname`, body, this.withFormContext(formErrorKey));
  }

  requestEmailChange(
    email: string,
    formErrorKey?: FormErrorKey
  ): Observable<{ message: string }> {
    const body = { email };
    return this.http.put<{ message: string }>(`${environment.apiUserUrl}/change-email`, body, this.withFormContext(formErrorKey));
  }

  confirmEmailChange(
    payload: { email: string; code: string },
    formErrorKey?: FormErrorKey
  ): Observable<{ message: string }> {
    const body = {
      email: payload.email,
      code: payload.code,
    };

    return this.http.put<{ message: string }>(`${environment.apiUserUrl}/change-email`, body, this.withFormContext(formErrorKey));
  }

  changeLanguage(language: LanguageCode): Observable<{ message: string; language: string }> {
    const body = { language };
    return this.http.put<{ message: string; language: string }>(`${environment.apiUserUrl}/change-language`, body);
  }

  requestPasswordCreation(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${environment.apiUserUrl}/request-password-creation`, {});
  }

  getTrialStatus(): Observable<{ trialUsed: boolean }> {
    return this.http.get<{ trialUsed: boolean }>(`${environment.apiUserUrl}/trial-status`);
  }

  getSubscriptionDetails(): Observable<any> {
    return this.http.get<any>(`${environment.apiUserUrl}/subscription`);
  }

  private withFormContext(formErrorKey?: FormErrorKey): { context: HttpContext } | undefined {
    if (!formErrorKey) {
      return undefined;
    }
    const context = new HttpContext().set(FORM_ERROR_CONTEXT, formErrorKey);
    return { context };
  }
}
