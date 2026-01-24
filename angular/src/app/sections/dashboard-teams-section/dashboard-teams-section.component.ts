import { Component, EventEmitter, OnDestroy, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslatePipe } from '../../pipe/translate.pipe';
import { ButtonComponent } from '../../components/button/button.component';
import { DashboardTeamOverview } from '../../models/dashboard.model';
import { DashboardService } from '../../services/dashboard.service';
import { Subscription } from 'rxjs';
import { DataTableComponent } from '../../components/table/data-table/data-table.component';
import { TableAction, TableColumn } from '../../components/table/table.model';
import { TimeAgoPipe } from '../../pipe/time-ago.pipe';
import { VAULT_COLORS } from '../../components/icon-picker/icon-picker.component';

@Component({
  selector: 'app-dashboard-teams-section',
  standalone: true,
  imports: [CommonModule, TranslatePipe, ButtonComponent, DataTableComponent, TimeAgoPipe],
  templateUrl: './dashboard-teams-section.component.html'
})
export class DashboardTeamsSectionComponent implements OnInit, OnDestroy {
  @ViewChild('teamNameTemplate', { static: true }) teamNameTemplate!: TemplateRef<any>;
  @ViewChild('teamDescriptionTemplate', { static: true }) teamDescriptionTemplate!: TemplateRef<any>;
  @ViewChild('teamRoleTemplate', { static: true }) teamRoleTemplate!: TemplateRef<any>;
  @ViewChild('teamUpdatedTemplate', { static: true }) teamUpdatedTemplate!: TemplateRef<any>;
  @ViewChild('teamActionsTemplate', { static: true }) teamActionsTemplate!: TemplateRef<any>;

  teamsList: DashboardTeamOverview[] = [];
  teamColumns: TableColumn[] = [];
  isLoading = true;
  viewMode: 'cards' | 'list' = 'cards';
  @Output() createTeam = new EventEmitter<void>();
  private subscription?: Subscription;
  private loadingSubscription?: Subscription;

  constructor(private router: Router, private dashboardService: DashboardService) { }

  ngOnInit(): void {
    this.teamColumns = [
      { header: 'dashboard.teams.columns.name', field: 'name', type: 'template', template: this.teamNameTemplate, isMain: true },
      { header: 'dashboard.teams.columns.description', field: 'description', type: 'template', template: this.teamDescriptionTemplate },
      { header: 'dashboard.teams.columns.role', field: 'role', type: 'template', template: this.teamRoleTemplate },
      { header: 'dashboard.teams.columns.members', field: 'members' },
      { header: 'dashboard.teams.columns.vaults', field: 'vaultsCount' },
      { header: 'dashboard.teams.columns.items', field: 'itemsCount' },
      { header: 'dashboard.teams.columns.updated', field: 'updatedAt', type: 'template', template: this.teamUpdatedTemplate },
      { header: 'dashboard.teams.columns.actions', field: 'actions', type: 'template', template: this.teamActionsTemplate }
    ];
    this.subscription = this.dashboardService.teams$.subscribe(teams => {
      this.teamsList = teams;
    });
    this.loadingSubscription = this.dashboardService.isTeamsLoading$.subscribe(isLoading => {
      this.isLoading = isLoading;
    });
    this.dashboardService.loadTeams();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.loadingSubscription?.unsubscribe();
  }

  navigateToTeam(teamId: string) {
    this.router.navigate(['/dashboard', 'teams', teamId, 'overview']);
  }

  onCreateClick(event: Event) {
    event.stopPropagation();
    this.createTeam.emit();
  }

  setViewMode(mode: 'cards' | 'list'): void {
    this.viewMode = mode;
  }

  refreshTeams(): void {
    this.dashboardService.loadTeams(true);
  }

  getIconBgStyle(colorName: string | undefined): { [key: string]: string } {
    const color = VAULT_COLORS.find(c => c.value === (colorName || 'blue'));
    const hex = color?.hex || '#3B82F6';
    return {
      'background-color': `${hex}20`,
      'color': hex
    };
  }
}
