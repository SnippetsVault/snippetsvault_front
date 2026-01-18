import {Component, EventEmitter, Input, OnDestroy, OnInit, Output, TemplateRef, ViewChild} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, Router} from '@angular/router';
import {TranslatePipe} from '../../pipe/translate.pipe';
import {ButtonComponent} from '../../components/button/button.component';
import {DashboardVaultOverview} from '../../models/dashboard.model';
import {DashboardService} from '../../services/dashboard.service';
import {Subscription} from 'rxjs';
import {DataTableComponent} from '../../components/table/data-table/data-table.component';
import {TableAction, TableColumn} from '../../components/table/table.model';
import {TimeAgoPipe} from '../../pipe/time-ago.pipe';

@Component({
  selector: 'app-dashboard-vaults-section',
  standalone: true,
  imports: [CommonModule, TranslatePipe, ButtonComponent, DataTableComponent, TimeAgoPipe],
  templateUrl: './dashboard-vaults-section.component.html'
})
export class DashboardVaultsSectionComponent implements OnInit, OnDestroy {
  @ViewChild('vaultNameTemplate', { static: true }) vaultNameTemplate!: TemplateRef<any>;
  @ViewChild('vaultDescriptionTemplate', { static: true }) vaultDescriptionTemplate!: TemplateRef<any>;
  @ViewChild('vaultElementsTemplate', { static: true }) vaultElementsTemplate!: TemplateRef<any>;
  @ViewChild('vaultUpdatedTemplate', { static: true }) vaultUpdatedTemplate!: TemplateRef<any>;

  personalVaults: DashboardVaultOverview[] = [];
  vaultColumns: TableColumn[] = [];
  vaultActions: TableAction[] = [];
  isLoading = true;
  viewMode: 'cards' | 'list' = 'cards';
  @Output() createVault = new EventEmitter<void>();

  private subscription?: Subscription;
  private loadingSubscription?: Subscription;

  constructor(
    private dashboardService: DashboardService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.vaultColumns = [
      { header: 'dashboard.personal.vaults.columns.name', field: 'name', type: 'template', template: this.vaultNameTemplate, isMain: true },
      { header: 'dashboard.personal.vaults.columns.description', field: 'description', type: 'template', template: this.vaultDescriptionTemplate },
      { header: 'dashboard.personal.vaults.columns.elements', field: 'count', type: 'template', template: this.vaultElementsTemplate },
      { header: 'dashboard.personal.vaults.columns.updated', field: 'updatedAt', type: 'template', template: this.vaultUpdatedTemplate }
    ];
    this.vaultActions = [
      { label: 'dashboard.view.open', icon: 'mdi mdi-open-in-new', link: (row) => ['./', row.id] }
    ];
    this.subscription = this.dashboardService.personalVaults$.subscribe(vaults => {
      this.personalVaults = vaults;
    });
    this.loadingSubscription = this.dashboardService.isPersonalVaultsLoading$.subscribe(isLoading => {
      this.isLoading = isLoading;
    });
    this.dashboardService.loadPersonalVaults();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.loadingSubscription?.unsubscribe();
  }

  onCreateClick(event: Event) {
    event.stopPropagation();
    this.createVault.emit();
  }

  setViewMode(mode: 'cards' | 'list'): void {
    this.viewMode = mode;
  }

  refreshVaults(): void {
    this.dashboardService.loadPersonalVaults(true);
  }

  openVault(vaultId: string): void {
    this.router.navigate(['./', vaultId], {relativeTo: this.route});
  }
}
