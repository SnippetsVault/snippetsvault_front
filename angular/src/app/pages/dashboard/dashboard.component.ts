import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkspaceService } from '../../services/workspace.service';
import { TranslatePipe } from '../../pipe/translate.pipe';
import {ButtonComponent} from '../../components/button/button.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, TranslatePipe, ButtonComponent],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent {
  personalStats = [
    { label: 'Extraits de code', value: 142, trend: '+12 cette semaine', icon: 'code', color: 'blue' },
    { label: 'Lignes de commande', value: 28, trend: '+5 cette semaine', icon: 'terminal', color: 'emerald' },
    { label: 'Variables & Secrets', value: 64, trend: '+3 cette semaine', icon: 'braces', color: 'amber' }
  ];

  personalVaults = [
    { id: '1', name: 'Mes Snippets React', description: 'Hooks & Components', count: 42, icon: 'mdi-wrench-outline', progress: 65, color: 'blue' },
    { id: '2', name: 'Cheat Sheet Terminal', description: 'Docker & Git', count: 18, icon: 'mdi-crown-outline', progress: 40, color: 'emerald' },
    { id: '3', name: 'Env Vars Personnels', description: 'API Keys & Secrets', count: 24, icon: 'mdi-brush-variant', progress: 55, color: 'amber' },
    { id: '4', name: 'Config Serveur Perso', description: 'SSH & Nginx', count: 7, icon: 'mdi-robot-outline', progress: 20, color: 'purple' }
  ];

  teamsList = [
    {
      id: 't1',
      name: 'Dev Front-end',
      role: 'Admin',
      updatedAt: 'Mis à jour hier',
      description: 'Snippets React, configs Tailwind et variables d\'env Vercel.',
      members: 8,
      vaultsCount: 12,
      color: 'blue'
    },
    {
      id: 't2',
      name: 'DevOps & Infra',
      role: 'Membre',
      updatedAt: 'Mis à jour hier',
      description: 'Commandes Docker, clés SSH et configs K8s.',
      members: 4,
      vaultsCount: 5,
      color: 'purple'
    },
    {
      id: 't3',
      name: 'Backend API',
      role: 'Admin',
      updatedAt: 'Mis à jour hier',
      description: 'Variables d\'environnement Stripe, SendGrid et DB.',
      members: 3,
      vaultsCount: 24,
      color: 'emerald'
    }
  ];

  constructor(public workspaceService: WorkspaceService) {}
}
