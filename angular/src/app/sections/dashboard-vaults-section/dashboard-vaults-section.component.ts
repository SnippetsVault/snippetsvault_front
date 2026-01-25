import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '../../pipe/translate.pipe';
import { ButtonComponent } from '../../components/button/button.component';
import { DashboardVaultOverview } from '../../models/dashboard.model';
import { DashboardService } from '../../services/dashboard.service';
import { Subscription } from 'rxjs';
import { DataTableComponent } from '../../components/table/data-table/data-table.component';
import { TableAction, TableColumn } from '../../components/table/table.model';
import { TimeAgoPipe } from '../../pipe/time-ago.pipe';
import { TeamService } from '../../services/team.service';
import { TeamVault } from '../../models/team.model';

@Component({
  selector: 'app-dashboard-vaults-section',
  standalone: true,
  imports: [CommonModule, TranslatePipe, ButtonComponent, DataTableComponent, TimeAgoPipe],
  templateUrl: './dashboard-vaults-section.component.html'
})
export class DashboardVaultsSectionComponent implements OnInit, OnDestroy, OnChanges {
  @ViewChild('vaultNameTemplate', { static: true }) vaultNameTemplate!: TemplateRef<any>;
  @ViewChild('vaultDescriptionTemplate', { static: true }) vaultDescriptionTemplate!: TemplateRef<any>;
  @ViewChild('vaultElementsTemplate', { static: true }) vaultElementsTemplate!: TemplateRef<any>;
  @ViewChild('vaultUpdatedTemplate', { static: true }) vaultUpdatedTemplate!: TemplateRef<any>;
  @ViewChild('vaultActionsTemplate', { static: true }) vaultActionsTemplate!: TemplateRef<any>;

  personalVaults: DashboardVaultOverview[] = [];
  vaultColumns: TableColumn[] = [];
  vaultActions: TableAction[] = [];
  isLoading = true;
  viewMode: 'cards' | 'list' = 'cards';
  @Input() teamId: string | null = null;
  @Input() vaults: TeamVault[] | null = null;
  @Output() createVault = new EventEmitter<void>();

  private subscription?: Subscription;
  private loadingSubscription?: Subscription;

  constructor(
    private dashboardService: DashboardService,
    private teamService: TeamService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.route.parent?.params.subscribe(params => {
      if (!this.teamId) {
        this.teamId = params['id'] || null;
      }
      this.updateVaultActions();
      this.loadVaults();
    });

    this.vaultColumns = [
      { header: 'dashboard.personal.vaults.columns.name', field: 'name', type: 'template', template: this.vaultNameTemplate, isMain: true },
      { header: 'dashboard.personal.vaults.columns.description', field: 'description', type: 'template', template: this.vaultDescriptionTemplate },
      { header: 'dashboard.personal.vaults.columns.elements', field: 'count', type: 'template', template: this.vaultElementsTemplate },
      { header: 'dashboard.personal.vaults.columns.updated', field: 'updatedAt', type: 'template', template: this.vaultUpdatedTemplate },
      { header: 'vault.list.columns.actions', field: 'actions', type: 'template', template: this.vaultActionsTemplate }
    ];

    this.updateVaultActions();
    this.loadVaults();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['teamId'] || changes['vaults']) {
      this.updateVaultActions();
      this.loadVaults();
    }
  }

  private loadVaults(): void {
    if (this.vaults) {
      this.personalVaults = this.vaults.map(v => this.mapTeamVaultToOverview(v));
      this.isLoading = false;
      return;
    }

    if (this.teamId) {
      this.isLoading = true;
      this.teamService.getTeamVaults(this.teamId).subscribe({
        next: (vaults) => {
          this.personalVaults = vaults.map(v => this.mapTeamVaultToOverview(v));
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        }
      });
      return;
    }

    if (!this.subscription) {
      this.subscription = this.dashboardService.personalVaults$.subscribe(vaults => {
        if (!this.teamId && !this.vaults) {
          this.personalVaults = vaults;
        }
      });
      this.loadingSubscription = this.dashboardService.isPersonalVaultsLoading$.subscribe(isLoading => {
        if (!this.teamId && !this.vaults) {
          this.isLoading = isLoading;
        }
      });
      this.dashboardService.loadPersonalVaults();
    } else {
      this.dashboardService.loadPersonalVaults();
    }
  }

  private mapTeamVaultToOverview(vault: TeamVault): DashboardVaultOverview {
    return {
      id: vault.id,
      name: vault.name,
      description: null,
      count: 0,
      icon: vault.icon || 'mdi-safe-square-outline',
      color: vault.color || 'blue',
      isDefault: vault.isDefault || false,
      updatedAt: vault.updatedAt
    };
  }

  private updateVaultActions(): void {
    this.vaultActions = [];
  }

  private getVaultRoute(vaultId: string): string[] {
    if (this.teamId) {
      return ['/dashboard', 'teams', this.teamId, 'vaults', vaultId];
    }
    return ['/dashboard', 'vaults', vaultId];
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
    this.router.navigate(this.getVaultRoute(vaultId));
  }

  getVaultColorClass(color: string): string {
    const colorMap: { [key: string]: string } = {
      'blue': 'bg-blue-500/10 text-blue-400',
      'sky': 'bg-sky-500/10 text-sky-400',
      'cyan': 'bg-cyan-500/10 text-cyan-400',
      'teal': 'bg-teal-500/10 text-teal-400',
      'emerald': 'bg-emerald-500/10 text-emerald-400',
      'green': 'bg-green-500/10 text-green-400',
      'lime': 'bg-lime-500/10 text-lime-400',
      'yellow': 'bg-yellow-500/10 text-yellow-400',
      'amber': 'bg-amber-500/10 text-amber-400',
      'orange': 'bg-orange-500/10 text-orange-400',
      'red': 'bg-red-500/10 text-red-400',
      'rose': 'bg-rose-500/10 text-rose-400',
      'pink': 'bg-pink-500/10 text-pink-400',
      'indigo': 'bg-indigo-500/10 text-indigo-400',
      'purple': 'bg-purple-500/10 text-purple-400'
    };
    return colorMap[color] || 'bg-blue-500/10 text-blue-400';
  }
}
