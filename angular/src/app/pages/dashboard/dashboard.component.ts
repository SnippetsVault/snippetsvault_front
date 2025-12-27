import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkspaceService } from '../../services/workspace.service';
import { TranslatePipe } from '../../pipe/translate.pipe';
import {DataTableComponent} from '../../components/table/data-table/data-table.component';
import {TableColumn} from '../../components/table/table.model';
import { DashboardVaultsSectionComponent } from '../../sections/dashboard-vaults-section/dashboard-vaults-section.component';
import { DashboardTeamsSectionComponent } from '../../sections/dashboard-teams-section/dashboard-teams-section.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    TranslatePipe,
    DataTableComponent,
    DashboardVaultsSectionComponent,
    DashboardTeamsSectionComponent
  ],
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

  recentItems = [
    { id: '1', name: 'useEffect Once Pattern', preview: 'useEffect(() => {}, [])', type: 'dashboard.recent.time_ago.minutes', typeCount: 15, icon: 'mdi-code-tags', iconColor: 'text-purple-400', bgColor: 'bg-purple-500/10' },
    { id: '2', name: 'Reset Git Branch', preview: 'git reset --hard origin/main', type: 'dashboard.recent.time_ago.hours', typeCount: 2, icon: 'mdi-console-line', iconColor: 'text-emerald-400', bgColor: 'bg-emerald-500/10' },
    { id: '3', name: 'STRIPE_SECRET_KEY', preview: 'sk_test_51Mz...', type: 'dashboard.recent.time_ago.yesterday', icon: 'mdi-code-braces', iconColor: 'text-amber-400', bgColor: 'bg-amber-500/10' }
  ];

  recentColumns: TableColumn[] = [];

  constructor(public workspaceService: WorkspaceService) {}

  ngOnInit(): void {
    this.recentColumns = [
      { header: 'dashboard.recent.name', field: 'name', type: 'template', template: this.itemNameTemplate, isMain: true },
      { header: 'dashboard.recent.preview', field: 'preview', type: 'template', template: this.itemPreviewTemplate },
      { header: 'dashboard.recent.date', field: 'date', type: 'template', template: this.itemTypeTemplate },
      { header: 'dashboard.recent.action', field: 'id', type: 'template', template: this.itemActionTemplate, className: 'text-right' }
    ];
  }
}
