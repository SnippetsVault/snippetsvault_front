import {Injectable} from '@angular/core';
import {BehaviorSubject, Observable, of, finalize, shareReplay, tap} from 'rxjs';
import {UserProfile} from '../models/user-profile.model';

@Injectable({providedIn: 'root'})
export class UserService {
  private readonly userSubject = new BehaviorSubject<UserProfile | null>(null);
  readonly user$ = this.userSubject.asObservable();
  private loading$?: Observable<UserProfile>;

  setUser(user: UserProfile | null) {
    this.userSubject.next(user);
  }

  get currentUser(): UserProfile | null {
    return this.userSubject.value;
  }

  getOrLoadUser(loader: () => Observable<UserProfile>): Observable<UserProfile> {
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
}
