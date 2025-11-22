import {CanActivateFn, Router} from '@angular/router';
import {inject} from '@angular/core';
import {catchError, map, of} from 'rxjs';
import {AuthService} from '../services/auth.service';
import {TokenStorageService} from '../services/token-storage.service';

export const authGuard: CanActivateFn = () => {
  const tokenService = inject(TokenStorageService);
  const authService = inject(AuthService);
  const router = inject(Router);

  const token = tokenService.getAccessToken();
  if (!token) {
    router.navigate(['/signin']);
    return of(false);
  }

  return authService.checkUserRole().pipe(
    map(() => true),
    catchError(() => {
      tokenService.clearTokens();
      router.navigate(['/signin']);
      return of(false);
    }),
  );
};
