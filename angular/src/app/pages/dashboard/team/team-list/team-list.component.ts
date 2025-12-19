import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {TeamService} from '../../../../services/team.service';
import {TeamSummary} from '../../../../models/team.model';
import {ButtonComponent} from '../../../../components/button/button.component';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {TeamCreateModalComponent} from '../../../../modals/team-create-modal/team-create-modal.component';
import {DataTableComponent} from '../../../../components/table/data-table/data-table.component';
import {TableAction, TableColumn} from '../../../../components/table/table.model';

@Component({
  selector: 'app-team-list',
  standalone: true,
  imports: [CommonModule, ButtonComponent, TranslatePipe, TeamCreateModalComponent, DataTableComponent],
  templateUrl: './team-list.component.html'
})
export class TeamListComponent implements OnInit {
  teams: TeamSummary[] = [];
  isCreateModalOpen = false;
  isLoading = true;

  columns: TableColumn[] = [
    { header: 'team.list.columns.name', field: 'name', isMain: true },
    { header: 'team.list.columns.description', field: 'description' },
    { header: 'team.list.columns.members', field: 'members' },
    { header: 'team.list.columns.created_at', field: 'createdAt', type: 'date' }
  ];

  actions: TableAction[] = [
    {
      label: 'team.list.columns.actions',
      link: (row) => [row.id]
    }
  ];

  constructor(private teamService: TeamService) {}

  ngOnInit(): void {
    this.loadTeams();
  }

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
}
