import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TeamService } from '../../../../services/team.service';
import { TeamDetail } from '../../../../models/team.model';
import { DashboardVaultsSectionComponent } from '../../../../sections/dashboard-vaults-section/dashboard-vaults-section.component';
import { TranslatePipe } from '../../../../pipe/translate.pipe';

@Component({
    selector: 'app-team-vaults',
    standalone: true,
    imports: [
        CommonModule,
        DashboardVaultsSectionComponent,
        TranslatePipe
    ],
    templateUrl: './team-vaults.component.html'
})
export class TeamVaultsComponent implements OnInit {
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
