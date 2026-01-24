import { Component, OnInit, AfterViewInit, TemplateRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeamService } from '../../../../services/team.service';
import { TeamSummary } from '../../../../models/team.model';
import { ButtonComponent } from '../../../../components/button/button.component';
import { TranslatePipe } from '../../../../pipe/translate.pipe';
import { TeamCreateModalComponent } from '../../../../modals/team-create-modal/team-create-modal.component';
import { DataTableComponent } from '../../../../components/table/data-table/data-table.component';
import { TableAction, TableColumn } from '../../../../components/table/table.model';
import { VAULT_COLORS } from '../../../../components/icon-picker/icon-picker.component';

@Component({
  selector: 'app-team-list',
  standalone: true,
  imports: [CommonModule, ButtonComponent, TranslatePipe, TeamCreateModalComponent, DataTableComponent],
  templateUrl: './team-list.component.html'
})
export class TeamListComponent implements OnInit, AfterViewInit {
  @ViewChild('nameTemplate', { static: true }) nameTemplate!: TemplateRef<any>;

  teams: TeamSummary[] = [];
  isCreateModalOpen = false;
  isLoading = true;

  columns: TableColumn[] = [];

  constructor(private teamService: TeamService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.loadTeams();
  }

  ngAfterViewInit(): void {
    this.initColumns();
    this.cdr.detectChanges();
  }

  initColumns() {
    this.columns = [
      { header: 'team.list.columns.name', field: 'name', type: 'template', template: this.nameTemplate },
      { header: 'team.list.columns.description', field: 'description' },
      { header: 'team.list.columns.members', field: 'members' },
      { header: 'team.list.columns.created_at', field: 'createdAt', type: 'date' }
    ];
  }

  actions: TableAction[] = [
    {
      label: 'team.list.columns.actions',
      link: (row) => [row.id]
    }
  ];

  loadTeams() {
    this.isLoading = true;
    this.teamService.getTeams().subscribe({
      next: (teams) => {
        this.teams = teams;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  openCreateModal() {
    this.isCreateModalOpen = true;
  }

  closeCreateModal() {
    this.isCreateModalOpen = false;
  }

  handleCreated() {
    this.loadTeams();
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
