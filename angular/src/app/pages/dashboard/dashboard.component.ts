import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkspaceService } from '../../services/workspace.service';
import { TranslatePipe } from '../../pipe/translate.pipe';
import {ButtonComponent} from '../../components/button/button.component';
import {DataTableComponent} from '../../components/table/data-table/data-table.component';
import {TableColumn} from '../../components/table/table.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, TranslatePipe, ButtonComponent, DataTableComponent],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  @ViewChild('itemNameTemplate', { static: true }) itemNameTemplate!: TemplateRef<any>;
  @ViewChild('itemPreviewTemplate', { static: true }) itemPreviewTemplate!: TemplateRef<any>;
  @ViewChild('itemTypeTemplate', { static: true }) itemTypeTemplate!: TemplateRef<any>;
  @ViewChild('itemActionTemplate', { static: true }) itemActionTemplate!: TemplateRef<any>;

  personalStats = [
    { label: 'dashboard.stats.snippets', value: 142, trend: 'dashboard.stats.this_week', trendCount: 12, icon: 'mdi-code-tags', type: 'code', color: 'blue' },
    { label: 'dashboard.stats.commands', value: 28, trend: 'dashboard.stats.this_week', trendCount: 5, icon: 'mdi-console-line', type: 'terminal', color: 'emerald' },
    { label: 'dashboard.stats.variables', value: 64, trend: 'dashboard.stats.this_week', trendCount: 3, icon: 'mdi-code-braces', type: 'variable', color: 'amber' }
  ];

  personalVaults = [
    { id: '1', name: 'Mes Snippets React', description: 'Hooks & Components', count: 42, icon: 'mdi-wrench-outline', progress: 65, color: 'blue' },
    { id: '2', name: 'Cheat Sheet Terminal', description: 'Docker & Git', count: 18, icon: 'mdi-crown-outline', progress: 40, color: 'emerald' },
    { id: '3', name: 'Env Vars Personnels', description: 'API Keys & Secrets', count: 24, icon: 'mdi-brush-variant', progress: 55, color: 'amber' },
    { id: '4', name: 'Config Serveur Perso', description: 'SSH & Nginx', count: 7, icon: 'mdi-robot-outline', progress: 20, color: 'purple' }
  ];

  recentItems = [
    { id: '1', name: 'useEffect Once Pattern', preview: 'useEffect(() => {}, [])', type: 'dashboard.recent.time_ago.minutes', typeCount: 15, icon: 'mdi-code-tags', iconColor: 'text-purple-400', bgColor: 'bg-purple-500/10' },
    { id: '2', name: 'Reset Git Branch', preview: 'git reset --hard origin/main', type: 'dashboard.recent.time_ago.hours', typeCount: 2, icon: 'mdi-console-line', iconColor: 'text-emerald-400', bgColor: 'bg-emerald-500/10' },
    { id: '3', name: 'STRIPE_SECRET_KEY', preview: 'sk_test_51Mz...', type: 'dashboard.recent.time_ago.yesterday', icon: 'mdi-code-braces', iconColor: 'text-amber-400', bgColor: 'bg-amber-500/10' }
  ];

  recentColumns: TableColumn[] = [];

  teamsList = [
    {
      id: 't1',
      name: 'Dev Front-end',
      role: 'dashboard.teams.roles.admin',
      updatedAt: 'dashboard.teams.updated_at',
      updatedAtDate: 'hier',
      description: 'Snippets React, configs Tailwind et variables d\'env Vercel.',
      members: 8,
      vaultsCount: 12,
      color: 'blue'
    },
    {
      id: 't2',
      name: 'DevOps & Infra',
      role: 'dashboard.teams.roles.member',
      updatedAt: 'dashboard.teams.updated_at',
      updatedAtDate: 'hier',
      description: 'Commandes Docker, clés SSH et configs K8s.',
      members: 4,
      vaultsCount: 5,
      color: 'purple'
    },
    {
      id: 't3',
      name: 'Backend API',
      role: 'dashboard.teams.roles.admin',
      updatedAt: 'dashboard.teams.updated_at',
      updatedAtDate: 'hier',
      description: 'Variables d\'environnement Stripe, SendGrid et DB.',
      members: 3,
      vaultsCount: 24,
      color: 'emerald'
    }
  ];

  constructor(public workspaceService: WorkspaceService) {}

  ngOnInit(): void {
    this.recentColumns = [
      { header: 'dashboard.recent.name', field: 'name', type: 'template', template: this.itemNameTemplate, isMain: true },
      { header: 'dashboard.recent.preview', field: 'preview', type: 'template', template: this.itemPreviewTemplate },
      { header: 'dashboard.recent.type', field: 'type', type: 'template', template: this.itemTypeTemplate },
      { header: 'dashboard.recent.action', field: 'id', type: 'template', template: this.itemActionTemplate, className: 'text-right' }
    ];
  }
}
