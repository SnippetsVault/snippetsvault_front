import {AfterViewInit, Component, ElementRef, HostListener, Input, OnDestroy, ViewChild} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {SidebarService} from '../../../services/sidebar.service';
import {ThemeToggleButtonComponent} from '../../../components/common/theme-toggle/theme-toggle-button.component';
import {
  DashboardUserDropdownLayoutComponent
} from '../dashboard-user-dropdown-layout/dashboard-user-dropdown-layout.component';
import {
  DashboardLanguageDropdownLayoutComponent
} from '../dashboard-language-dropdown-layout/dashboard-language-dropdown-layout.component';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {UserAccount} from '../../../models/user-account.model';
import {LayoutService} from '../../../services/layout.service';

@Component({
  selector: 'app-dashboard-header-layout',
  imports: [
    CommonModule,
    RouterModule,
    ThemeToggleButtonComponent,
    DashboardUserDropdownLayoutComponent,
    DashboardLanguageDropdownLayoutComponent,
    TranslatePipe,
  ],
  templateUrl: './dashboard-header-layout.component.html',
})
export class DashboardHeaderLayoutComponent implements AfterViewInit, OnDestroy {
  @Input() user: UserAccount | null = null;
  isApplicationMenuOpen = false;
  readonly isMobileOpen$;

  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;
  @ViewChild('headerElement') headerElement?: ElementRef<HTMLElement>;
  private resizeObserver?: ResizeObserver;

  constructor(public sidebarService: SidebarService,
              private layoutService: LayoutService) {
    this.isMobileOpen$ = this.sidebarService.isMobileOpen$;
  }

  handleToggle() {
    this.isApplicationMenuOpen = false;
    this.sidebarService.toggleMobileOpen();
  }

  toggleApplicationMenu() {
    const willOpen = !this.isApplicationMenuOpen;

    this.isApplicationMenuOpen = willOpen;

    if (willOpen) {
      this.sidebarService.setMobileOpen(false);
    }
  }

  ngAfterViewInit() {
    document.addEventListener('keydown', this.handleKeyDown);
    this.observeHeader();
    this.syncSidebarForViewport();
  }

  ngOnDestroy() {
    document.removeEventListener('keydown', this.handleKeyDown);
    this.resizeObserver?.disconnect();
    this.layoutService.clearHeaderOffset();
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

  private observeHeader() {
    const element = this.headerElement?.nativeElement;
    if (!element) {
      this.layoutService.clearHeaderOffset();
      return;
    }

    const updateOffset = () => {
      this.layoutService.setHeaderOffset(element.offsetHeight);
    };

    updateOffset();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => updateOffset());
      this.resizeObserver.observe(element);
    }
  }

  private syncSidebarForViewport() {
    if (window.innerWidth >= 1280) {
      this.sidebarService.setMobileOpen(false);
    }
  }
}
