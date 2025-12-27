import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslatePipe } from '../../pipe/translate.pipe';
import { ButtonComponent } from '../../components/button/button.component';

@Component({
  selector: 'app-dashboard-teams-section',
  standalone: true,
  imports: [CommonModule, TranslatePipe, ButtonComponent],
  templateUrl: './dashboard-teams-section.component.html'
})
export class DashboardTeamsSectionComponent {
  teamsList = [
    {
      id: '1',
      name: 'Dev Front-end',
      role: 'dashboard.teams.roles.admin',
      updatedAt: 'dashboard.teams.updated_at',
      updatedAtDate: 'hier',
      description: 'Snippets React, configs Tailwind et variables d\'env Vercel.',
      members: 8,
      vaultsCount: 12,
      itemsCount: 152,
      color: 'blue'
    },
    {
      id: '2',
      name: 'DevOps & Infra',
      role: 'dashboard.teams.roles.member',
      updatedAt: 'dashboard.teams.updated_at',
      updatedAtDate: 'hier',
      description: 'Commandes Docker, clés SSH et configs K8s.',
      members: 4,
      vaultsCount: 5,
      itemsCount: 54,
      color: 'purple'
    },
    {
      id: '3',
      name: 'Backend API',
      role: 'dashboard.teams.roles.admin',
      updatedAt: 'dashboard.teams.updated_at',
      updatedAtDate: 'hier',
      description: 'Variables d\'environnement Stripe, SendGrid et DB.',
      members: 3,
      vaultsCount: 24,
      itemsCount: 288,
      color: 'emerald'
    }
  ];

  constructor(private router: Router) {}

  navigateToTeam(teamId: string) {
    this.router.navigate(['/dashboard', 'teams', teamId, 'overview']);
  }
}
