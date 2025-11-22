import {Component, OnDestroy} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Router, RouterModule} from '@angular/router';
import {DropdownComponent} from '../../../components/dropdown/dropdown.component';
import {DropdownItemTwoComponent} from '../../../components/dropdown/dropdown-item/dropdown-item.component-two';
import {HeaderDropdownService} from '../../../services/header-dropdown.service';
import {Subscription, finalize} from 'rxjs';
import {AuthService} from '../../../services/auth.service';
import {TokenStorageService} from '../../../services/token-storage.service';

@Component({
  selector: 'app-dashboard-user-dropdown-layout',
  templateUrl: './dashboard-user-dropdown-layout.component.html',
  imports: [CommonModule, RouterModule, DropdownComponent, DropdownItemTwoComponent]
})
export class DashboardUserDropdownLayoutComponent implements OnDestroy {
  isOpen = false;
  private dropdownSub?: Subscription;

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

  onLogout() {
    const refreshToken = this.tokenStorage.getRefreshToken() || '';
    this.authService.logout(refreshToken).pipe(
      finalize(() => {
        this.tokenStorage.clearTokens();
        this.closeDropdown();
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
}
