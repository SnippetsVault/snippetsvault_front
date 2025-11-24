import {CanActivateFn, Router} from '@angular/router';
import {inject} from '@angular/core';
import {catchError, map, of} from 'rxjs';
import {AuthService} from '../services/auth.service';
import {TokenStorageService} from '../services/token-storage.service';
import {UserService} from '../services/user.service';

export const authGuard: CanActivateFn = () => {
  const tokenService = inject(TokenStorageService);
  const authService = inject(AuthService);
  const router = inject(Router);
  const userService = inject(UserService);

  const token = tokenService.getAccessToken();
  if (!token) {
    router.navigate(['/signin']);
    return of(false);
  }

  return userService.getOrLoadUser(() => authService.checkUserRole() as any).pipe(
    map(() => true),
    catchError(() => {
      tokenService.clearTokens();
      userService.setUser(null);
      router.navigate(['/signin']);
      return of(false);
    }),
  );
};
