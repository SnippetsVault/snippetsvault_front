import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, finalize, shareReplay, tap } from 'rxjs';
import { UserAccount } from '../models/user.model';
import { LanguageCode, TranslationService } from './translation.service';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly userSubject = new BehaviorSubject<UserAccount | null>(null);
  readonly user$ = this.userSubject.asObservable();
  private loading$?: Observable<UserAccount>;

  constructor(private translationService: TranslationService) { }

  setUser(user: UserAccount | null) {
    this.userSubject.next(user);
    this.applyUserLanguage(user);
  }

  get currentUser(): UserAccount | null {
    return this.userSubject.value;
  }

  getOrLoadUser(loader: () => Observable<UserAccount>): Observable<UserAccount> {
    const cached = this.userSubject.value;
    if (cached) {
      return of(cached);
    }

    if (!this.loading$) {
      this.loading$ = loader().pipe(
        tap((user) => this.setUser(user)),
        finalize(() => {
          this.loading$ = undefined;
        }),
        shareReplay(1),
      );
    }

    return this.loading$;
  }

  private applyUserLanguage(user: UserAccount | null) {
    const language = user?.language?.toLowerCase();
    const isSupported = language === 'fr' || language === 'en';
    if (!isSupported) {
      return;
    }
    this.translationService.setLanguage(language as LanguageCode, false);
  }
}
