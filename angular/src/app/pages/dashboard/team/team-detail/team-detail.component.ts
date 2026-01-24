import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TeamService } from '../../../../services/team.service';
import { TeamDetail } from '../../../../models/team.model';
import { ButtonComponent } from '../../../../components/button/button.component';
import { TranslatePipe } from '../../../../pipe/translate.pipe';
import { TimeAgoPipe } from '../../../../pipe/time-ago.pipe';
import { WorkspaceService } from '../../../../services/workspace.service';
import { DashboardTeamMembersSectionComponent } from '../../../../sections/dashboard-team-members-section/dashboard-team-members-section.component';
import { DashboardVaultsSectionComponent } from '../../../../sections/dashboard-vaults-section/dashboard-vaults-section.component';

@Component({
  selector: 'app-team-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ButtonComponent,
    TranslatePipe,
    TimeAgoPipe,
    DashboardTeamMembersSectionComponent,
    DashboardVaultsSectionComponent
  ],
  templateUrl: './team-detail.component.html'
})
export class TeamDetailComponent implements OnInit {
  team: TeamDetail | null = null;
  loading = true;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private teamService: TeamService,
    private workspaceService: WorkspaceService
  ) { }

  ngOnInit(): void {
    const id = this.route.parent?.snapshot.paramMap.get('id') || this.route.snapshot.paramMap.get('id');
    if (id) {
      this.teamService.getTeam(id).subscribe({
        next: (team) => {
          this.team = team;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.router.navigate(['/dashboard']);
        }
      });
    }
  }

  getOwnerDisplayName(): string {
    if (!this.team?.owner) return '';
    const { firstName, lastName, email } = this.team.owner;
    if (firstName || lastName) {
      return `${firstName || ''} ${lastName || ''}`.trim();
    }
    return email;
  }

  goBackToTeams(): void {
    this.workspaceService.setMode('TEAMS');
    this.router.navigate(['/dashboard']);
  }
}
