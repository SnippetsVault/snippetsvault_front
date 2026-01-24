import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TeamService } from '../../../../services/team.service';
import { TeamDetail } from '../../../../models/team.model';
import { DashboardVaultsSectionComponent } from '../../../../sections/dashboard-vaults-section/dashboard-vaults-section.component';

import { VaultCreateModalComponent } from '../../../../modals/vault-create-modal/vault-create-modal.component';

@Component({
    selector: 'app-team-vaults',
    standalone: true,
    imports: [
        CommonModule,
        DashboardVaultsSectionComponent,
        VaultCreateModalComponent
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
            this.loadTeam(id);
        }
    }

    loadTeam(id: string): void {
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

    isVaultModalOpen = false;

    openVaultModal(): void {
        this.isVaultModalOpen = true;
    }

    closeVaultModal(): void {
        this.isVaultModalOpen = false;
    }

    handleVaultCreated(): void {
        this.isVaultModalOpen = false;
        if (this.team?.id) {
            this.loadTeam(this.team.id);
        }
    }
}
