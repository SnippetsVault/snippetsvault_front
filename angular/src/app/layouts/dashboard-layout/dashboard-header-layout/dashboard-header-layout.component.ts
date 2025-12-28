import {AfterViewInit, Component, ElementRef, HostListener, Input, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {SidebarService} from '../../../services/sidebar.service';
import {ThemeToggleButtonComponent} from '../../../components/common/theme-toggle/theme-toggle-button.component';
import {
  DashboardUserDropdownLayoutComponent
} from '../dashboard-user-dropdown-layout/dashboard-user-dropdown-layout.component';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {UserAccount} from '../../../models/user.model';
import {Subscription} from 'rxjs';
import {BreadcrumbComponent} from '../../../components/common/breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-dashboard-header-layout',
  imports: [
    CommonModule,
    RouterModule,
    ThemeToggleButtonComponent,
    DashboardUserDropdownLayoutComponent,
    TranslatePipe,
    BreadcrumbComponent
  ],
  templateUrl: './dashboard-header-layout.component.html',
})
export class DashboardHeaderLayoutComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() user: UserAccount | null = null;
  isApplicationMenuOpen = false;
  readonly isMobileOpen$;

  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;
  private resizeObserver?: ResizeObserver;
  private subscription = new Subscription();

  constructor(
    public sidebarService: SidebarService,
  ) {
    this.isMobileOpen$ = this.sidebarService.isMobileOpen$;
  }

  ngOnInit() {}

  handleToggle() {
    this.isApplicationMenuOpen = false;
    this.sidebarService.toggleMobileOpen();
  }

  ngAfterViewInit() {
    document.addEventListener('keydown', this.handleKeyDown);
    this.syncSidebarForViewport();
  }

  ngOnDestroy() {
    document.removeEventListener('keydown', this.handleKeyDown);
    this.resizeObserver?.disconnect();
    this.subscription.unsubscribe();
  }

  handleKeyDown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
      event.preventDefault();
      this.searchInput?.nativeElement.focus();
    }
  };

  @HostListener('window:resize')
  handleWindowResize() {
    this.syncSidebarForViewport();
  }

  private syncSidebarForViewport() {
    if (window.innerWidth >= 1280) {
      this.sidebarService.setMobileOpen(false);
    }
  }

}
