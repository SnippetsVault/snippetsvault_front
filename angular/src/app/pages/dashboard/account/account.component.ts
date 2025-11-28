import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Observable} from 'rxjs';
import {AccountService} from '../../../services/account.service';
import {UserAccount, UserConnection} from '../../../models/user-account.model';
import {environment} from '../../../../environments/environment';
import {TranslatePipe} from '../../../pipe/translate.pipe';

@Component({
  selector: 'app-account',
  templateUrl: './account.component.html',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
})
export class AccountComponent {
  readonly account$: Observable<UserAccount>;

  constructor(private accountService: AccountService) {
    this.account$ = this.accountService.loadAccount();
  }

  avatarUrl(account: UserAccount): string {
    const avatar = account?.avatar;
    if (!avatar) {
      return '/images/user/owner.png';
    }

    const isAbsolute = avatar.startsWith('http://') || avatar.startsWith('https://');
    return isAbsolute ? avatar : `${environment.backendBaseUrl}${avatar}`;
  }

  providerLabel(provider: string): string {
    const normalized = provider?.toLowerCase() ?? '';
    if (normalized === 'google') {
      return 'Google';
    }
    if (normalized === 'github') {
      return 'GitHub';
    }
    if (normalized === 'gitlab') {
      return 'GitLab';
    }
    if (normalized === 'local') {
      return 'Email / Password';
    }
    return provider || '—';
  }

  badgeClass(enabled = false): string {
    return enabled
      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-100'
      : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300';
  }

  trackConnection(index: number, connection: UserConnection): string {
    return connection.id || index.toString();
  }
}
