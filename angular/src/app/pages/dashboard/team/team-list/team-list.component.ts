import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {TeamService} from '../../../../services/team.service';
import {TeamSummary} from '../../../../models/team.model';
import {RouterLink} from '@angular/router';
import {ButtonComponent} from '../../../../components/button/button.component';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {TeamCreateModalComponent} from '../../../../modals/team-create-modal/team-create-modal.component';

@Component({
  selector: 'app-team-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonComponent, TranslatePipe, TeamCreateModalComponent],
  templateUrl: './team-list.component.html'
})
export class TeamListComponent implements OnInit {
  teams: TeamSummary[] = [];
  isCreateModalOpen = false;

  constructor(private teamService: TeamService) {}

  ngOnInit(): void {
    this.loadTeams();
  }

  loadTeams() {
    this.teamService.getTeams().subscribe(teams => {
      this.teams = teams;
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
