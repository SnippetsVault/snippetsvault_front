import {HttpErrorResponse, HttpInterceptorFn} from '@angular/common/http';
import {inject} from '@angular/core';
import {Router} from '@angular/router';
import {Observable, catchError, finalize, map, shareReplay, switchMap, throwError} from 'rxjs';
import {AuthService} from '../services/auth.service';
import {TokenStorageService} from '../services/token-storage.service';

let refreshInProgress = false;
let refreshToken$: Observable<string> | null;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenStorageService);
  const authService = inject(AuthService);
  const router = inject(Router);

  const excludedAuthHeaderUrls = ['/auth/refresh'];
  const shouldExcludeAuthHeader = excludedAuthHeaderUrls.some((url) => req.url.includes(url));

  const accessToken = tokenService.getAccessToken();
  const authReq = !shouldExcludeAuthHeader && accessToken ? req.clone({setHeaders: {Authorization: `Bearer ${accessToken}`}}) : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      const shouldTryRefresh = (error.status === 401 || error.status === 403) && !shouldExcludeAuthHeader;

      if (!shouldTryRefresh) {
        return throwError(() => error);
      }

      const refreshToken = tokenService.getRefreshToken();
      if (!refreshToken) {
        tokenService.clearTokens();
        router.navigate(['/signin']);
        return throwError(() => error);
      }

      if (!refreshInProgress) {
        refreshInProgress = true;
        refreshToken$ = authService.refresh(refreshToken).pipe(
          map((resp: any) => {
            const newAccess = resp?.token || resp?.access_token;
            const newRefresh = resp?.refresh_token || refreshToken;

            if (newAccess && newRefresh) {
              tokenService.setTokens(newAccess, newRefresh);
              return newAccess;
            }

            throw error;
          }),
          finalize(() => {
            refreshInProgress = false;
          }),
          shareReplay(1),
        );
      }

      if (!refreshToken$) {
        return throwError(() => error);
      }

      return refreshToken$.pipe(
        switchMap((newAccess: string) => {
          const retryRequest = req.clone({setHeaders: {Authorization: `Bearer ${newAccess}`}});
          return next(retryRequest);
        }),
        catchError((refreshErr) => {
          tokenService.clearTokens();
          router.navigate(['/signin']);
          return throwError(() => refreshErr);
        }),
      );
    })
  );
};
