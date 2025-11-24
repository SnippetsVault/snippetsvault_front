import {Component, ElementRef, Input, ViewChild} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {SidebarService} from '../../../services/sidebar.service';
import {ThemeToggleButtonComponent} from '../../../components/common/theme-toggle/theme-toggle-button.component';
import {
  DashboardNotificationDropdownLayoutComponent
} from '../dashboard-notification-dropdown-layout/dashboard-notification-dropdown-layout.component';
import {
  DashboardUserDropdownLayoutComponent
} from '../dashboard-user-dropdown-layout/dashboard-user-dropdown-layout.component';
import {
  DashboardLanguageDropdownLayoutComponent
} from '../dashboard-language-dropdown-layout/dashboard-language-dropdown-layout.component';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {UserProfile} from '../../../models/user-profile.model';

@Component({
  selector: 'app-dashboard-header-layout',
  imports: [
    CommonModule,
    RouterModule,
    ThemeToggleButtonComponent,
    DashboardNotificationDropdownLayoutComponent,
    DashboardUserDropdownLayoutComponent,
    DashboardLanguageDropdownLayoutComponent,
    TranslatePipe,
  ],
  templateUrl: './dashboard-header-layout.component.html',
})
export class DashboardHeaderLayoutComponent {
  @Input() user: UserProfile | null = null;
  isApplicationMenuOpen = false;
  readonly isMobileOpen$;

  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

  constructor(public sidebarService: SidebarService) {
    this.isMobileOpen$ = this.sidebarService.isMobileOpen$;
  }

  handleToggle() {
    this.isApplicationMenuOpen = false;

    if (window.innerWidth >= 1280) {
      this.sidebarService.toggleExpanded();
    } else {
      this.sidebarService.toggleMobileOpen();
    }
  }

  toggleApplicationMenu() {
    const willOpen = !this.isApplicationMenuOpen;

    this.isApplicationMenuOpen = willOpen;

    if (willOpen) {
      this.sidebarService.setExpanded(false);
      this.sidebarService.setMobileOpen(false);
    }
  }

  ngAfterViewInit() {
    document.addEventListener('keydown', this.handleKeyDown);
  }

  ngOnDestroy() {
    document.removeEventListener('keydown', this.handleKeyDown);
  }

  handleKeyDown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
      event.preventDefault();
      this.searchInput?.nativeElement.focus();
    }
  };
}
