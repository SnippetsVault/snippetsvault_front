import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable, finalize, of, shareReplay, tap} from 'rxjs';
import {environment} from '../../environments/environment';
import {UserAccount} from '../models/user-account.model';
import {UserService} from './user.service';

@Injectable({providedIn: 'root'})
export class AccountService {
  private loading$?: Observable<UserAccount>;

  constructor(private http: HttpClient,
              private userService: UserService) {}

  loadAccount(forceRefresh = false): Observable<UserAccount> {
    const cached = this.userService.currentUser;
    const hasFullAccount = cached?.connections !== undefined;

    if (cached && hasFullAccount && !forceRefresh) {
      return of(cached);
    }

    if (!this.loading$ || forceRefresh) {
      this.loading$ = this.http.get<UserAccount>(`${environment.apiUserUrl}/account`).pipe(
        tap((account) => this.userService.setUser({...cached, ...account})),
        finalize(() => {
          this.loading$ = undefined;
        }),
        shareReplay(1),
      );
    }

    return this.loading$;
  }
}
