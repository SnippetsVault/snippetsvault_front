import {Component, Input, OnDestroy} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Router, RouterModule} from '@angular/router';
import {DropdownComponent} from '../../../components/dropdown/dropdown.component';
import {DropdownItemTwoComponent} from '../../../components/dropdown/dropdown-item/dropdown-item.component-two';
import {HeaderDropdownService} from '../../../services/header-dropdown.service';
import {Subscription, finalize} from 'rxjs';
import {AuthService} from '../../../services/auth.service';
import {TokenStorageService} from '../../../services/token-storage.service';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {ModalComponent} from '../../../components/modal/modal.component';
import {UserAccount} from '../../../models/user-account.model';
import {environment} from '../../../../environments/environment';

@Component({
  selector: 'app-dashboard-user-dropdown-layout',
  templateUrl: './dashboard-user-dropdown-layout.component.html',
  imports: [CommonModule, RouterModule, DropdownComponent, DropdownItemTwoComponent, TranslatePipe, ModalComponent]
})
export class DashboardUserDropdownLayoutComponent implements OnDestroy {
  isOpen = false;
  private dropdownSub?: Subscription;
  @Input() user: UserAccount | null = null;
  showLogoutModal = false;

  constructor(
    private headerDropdownService: HeaderDropdownService,
    private authService: AuthService,
    private tokenStorage: TokenStorageService,
    private router: Router,
  ) {
    this.dropdownSub = this.headerDropdownService.currentOpen$.subscribe((open) => {
      this.isOpen = open === 'user';
    });
  }

  toggleDropdown() {
    this.headerDropdownService.toggle('user');
  }

  closeDropdown() {
    this.headerDropdownService.close('user');
  }

  openLogoutModal() {
    this.showLogoutModal = true;
  }

  closeLogoutModal() {
    this.showLogoutModal = false;
  }

  confirmLogout() {
    const refreshToken = this.tokenStorage.getRefreshToken() || '';
    this.authService.logout(refreshToken).pipe(
      finalize(() => {
        this.tokenStorage.clearTokens();
        this.closeDropdown();
        this.closeLogoutModal();
        this.router.navigate(['/signin']);
      })
    ).subscribe({
      next: () => {},
      error: () => {},
    });
  }

  ngOnDestroy() {
    this.dropdownSub?.unsubscribe();
  }

  get avatarUrl(): string {
    const avatar = this.user?.avatar;
    if (!avatar) {
      return '/images/user/owner.png';
    }

    const isAbsolute = avatar.startsWith('http://') || avatar.startsWith('https://');
    return isAbsolute ? avatar : `${environment.backendBaseUrl}${avatar}`;
  }
}
