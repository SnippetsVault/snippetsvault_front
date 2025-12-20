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
import {ItemCreateModalComponent} from '../../../modals/item-create-modal/item-create-modal.component';
import {ButtonComponent} from '../../../components/button/button.component';
import {WorkspaceMode, WorkspaceService} from '../../../services/workspace.service';
import {Subscription} from 'rxjs';

@Component({
  selector: 'app-dashboard-header-layout',
  imports: [
    CommonModule,
    RouterModule,
    ThemeToggleButtonComponent,
    DashboardUserDropdownLayoutComponent,
    TranslatePipe,
    ItemCreateModalComponent,
    ButtonComponent,
  ],
  templateUrl: './dashboard-header-layout.component.html',
})
export class DashboardHeaderLayoutComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() user: UserAccount | null = null;
  isApplicationMenuOpen = false;
  readonly isMobileOpen$;
  isItemCreateModalOpen = false;
  currentMode: WorkspaceMode = 'PERSONAL';

  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;
  @ViewChild('headerElement') headerElement?: ElementRef<HTMLElement>;
  private resizeObserver?: ResizeObserver;
  private subscription = new Subscription();

  constructor(
    public sidebarService: SidebarService,
    private workspaceService: WorkspaceService
  ) {
    this.isMobileOpen$ = this.sidebarService.isMobileOpen$;
  }

  ngOnInit() {
    this.subscription.add(
      this.workspaceService.mode$.subscribe(mode => {
        this.currentMode = mode;
      })
    );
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

  openItemCreateModal() {
    this.isItemCreateModalOpen = true;
  }

  closeItemCreateModal() {
    this.isItemCreateModalOpen = false;
  }

  setMode(mode: WorkspaceMode) {
    this.workspaceService.setMode(mode);
  }
}
