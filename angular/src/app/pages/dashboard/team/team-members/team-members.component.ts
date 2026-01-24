import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TeamService } from '../../../../services/team.service';
import { TeamDetail } from '../../../../models/team.model';
import { DashboardTeamMembersSectionComponent } from '../../../../sections/dashboard-team-members-section/dashboard-team-members-section.component';
import { TranslatePipe } from '../../../../pipe/translate.pipe';

@Component({
    selector: 'app-team-members',
    standalone: true,
    imports: [
        CommonModule,
        DashboardTeamMembersSectionComponent,
        TranslatePipe
    ],
    templateUrl: './team-members.component.html'
})
export class TeamMembersComponent implements OnInit {
    team: TeamDetail | null = null;
    loading = true;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private teamService: TeamService
    ) { }

    ngOnInit(): void {
        const id = this.route.parent?.snapshot.paramMap.get('id');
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
}
