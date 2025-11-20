import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {DashboardSidebarLayoutComponent} from './dashboard-sidebar-layout/dashboard-sidebar-layout.component';
import {RouterModule} from '@angular/router';
import {SidebarService} from '../../services/sidebar.service';
import {DashboardHeaderLayoutComponent} from './dashboard-header-layout/dashboard-header-layout.component';

@Component({
  selector: 'app-dashboard-layout',
  imports: [
    CommonModule,
    RouterModule,
    DashboardSidebarLayoutComponent,
    DashboardHeaderLayoutComponent
  ],
  templateUrl: './dashboard-layout.component.html',
})

export class DashboardLayoutComponent {
  readonly isExpanded$;
  readonly isHovered$;
  readonly isMobileOpen$;

  constructor(public sidebarService: SidebarService) {
    this.isExpanded$ = this.sidebarService.isExpanded$;
    this.isHovered$ = this.sidebarService.isHovered$;
    this.isMobileOpen$ = this.sidebarService.isMobileOpen$;
  }

  closeSidebar() {
    this.sidebarService.setMobileOpen(false);
  }

}

