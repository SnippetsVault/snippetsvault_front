import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkspaceService } from '../../services/workspace.service';
import {DashboardService} from '../../services/dashboard.service';
import { TranslatePipe } from '../../pipe/translate.pipe';
import {DataTableComponent} from '../../components/table/data-table/data-table.component';
import {TableColumn} from '../../components/table/table.model';
import { DashboardVaultsSectionComponent } from '../../sections/dashboard-vaults-section/dashboard-vaults-section.component';
import { DashboardTeamsSectionComponent } from '../../sections/dashboard-teams-section/dashboard-teams-section.component';
import {DashboardRecentItem, DashboardStat} from '../../models/dashboard.model';
import {VaultCreateModalComponent} from '../../modals/vault-create-modal/vault-create-modal.component';
import {TeamCreateModalComponent} from '../../modals/team-create-modal/team-create-modal.component';
import {Subscription} from 'rxjs';
import {TimeAgoPipe} from '../../pipe/time-ago.pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    TranslatePipe,
    DataTableComponent,
    DashboardVaultsSectionComponent,
    DashboardTeamsSectionComponent,
    VaultCreateModalComponent,
    TeamCreateModalComponent,
    TimeAgoPipe
  ],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit, OnDestroy {
  @ViewChild('itemNameTemplate', { static: true }) itemNameTemplate!: TemplateRef<any>;
  @ViewChild('itemPreviewTemplate', { static: true }) itemPreviewTemplate!: TemplateRef<any>;
  @ViewChild('itemTypeTemplate', { static: true }) itemTypeTemplate!: TemplateRef<any>;
  @ViewChild('itemActionTemplate', { static: true }) itemActionTemplate!: TemplateRef<any>;
  @ViewChild(DashboardVaultsSectionComponent) vaultsSection?: DashboardVaultsSectionComponent;
  @ViewChild(DashboardTeamsSectionComponent) teamsSection?: DashboardTeamsSectionComponent;

  personalStats: DashboardStat[] = [];
  recentItems: DashboardRecentItem[] = [];

  recentColumns: TableColumn[] = [];
  isVaultModalOpen = false;
  isTeamModalOpen = false;
  isLoading = true;
  private overviewSubscription?: Subscription;
  private loadingSubscription?: Subscription;

  constructor(
    public workspaceService: WorkspaceService,
    private dashboardService: DashboardService
  ) {}

  ngOnInit(): void {
    this.recentColumns = [
      { header: 'dashboard.recent.name', field: 'name', type: 'template', template: this.itemNameTemplate, isMain: true },
      { header: 'dashboard.recent.preview', field: 'preview', type: 'template', template: this.itemPreviewTemplate },
      { header: 'dashboard.recent.date', field: 'date', type: 'template', template: this.itemTypeTemplate },
      { header: 'dashboard.recent.action', field: 'id', type: 'template', template: this.itemActionTemplate, className: 'text-right' }
    ];

    this.overviewSubscription = this.dashboardService.overview$.subscribe(overview => {
      if (overview) {
        this.personalStats = overview.personal.stats;
        this.recentItems = overview.personal.recentItems;
      }
    });

    this.loadingSubscription = this.dashboardService.isOverviewLoading$.subscribe(isLoading => {
      this.isLoading = isLoading;
    });

    this.dashboardService.loadOverview();
  }

  ngOnDestroy(): void {
    this.overviewSubscription?.unsubscribe();
    this.loadingSubscription?.unsubscribe();
  }

  openVaultModal(): void {
    this.isVaultModalOpen = true;
  }

  closeVaultModal(): void {
    this.isVaultModalOpen = false;
  }

  handleVaultCreated(): void {
    this.isVaultModalOpen = false;
    this.workspaceService.refreshVaults();
    this.vaultsSection?.refreshVaults();
    this.dashboardService.loadOverview(true);
  }

  openTeamModal(): void {
    this.isTeamModalOpen = true;
  }

  closeTeamModal(): void {
    this.isTeamModalOpen = false;
  }

  handleTeamCreated(): void {
    this.isTeamModalOpen = false;
    this.workspaceService.refreshVaults();
    this.teamsSection?.refreshTeams();
    this.dashboardService.loadOverview(true);
  }
}
