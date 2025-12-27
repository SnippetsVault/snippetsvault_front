import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../pipe/translate.pipe';
import { ButtonComponent } from '../../components/button/button.component';

@Component({
  selector: 'app-dashboard-vaults-section',
  standalone: true,
  imports: [CommonModule, TranslatePipe, ButtonComponent],
  templateUrl: './dashboard-vaults-section.component.html'
})
export class DashboardVaultsSectionComponent {
  personalVaults = [
    { id: '1', name: 'Mes Snippets React', description: 'Hooks & Components', count: 42, icon: 'mdi-wrench-outline', progress: 65, color: 'blue' },
    { id: '2', name: 'Cheat Sheet Terminal', description: 'Docker & Git', count: 18, icon: 'mdi-crown-outline', progress: 40, color: 'emerald' },
    { id: '3', name: 'Env Vars Personnels', description: 'API Keys & Secrets', count: 24, icon: 'mdi-brush-variant', progress: 55, color: 'amber' },
    { id: '4', name: 'Config Serveur Perso', description: 'SSH & Nginx', count: 7, icon: 'mdi-robot-outline', progress: 20, color: 'purple' }
  ];
}
