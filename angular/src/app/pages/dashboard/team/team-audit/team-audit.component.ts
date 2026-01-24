import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { AuditLogService } from '../../../../services/audit-log.service';
import { AuditLog } from '../../../../models/audit-log.model';
import { DataTableComponent } from '../../../../components/table/data-table/data-table.component';
import { TableColumn } from '../../../../components/table/table.model';
import { TranslatePipe } from '../../../../pipe/translate.pipe';

@Component({
  selector: 'app-team-audit',
  standalone: true,
  imports: [CommonModule, DataTableComponent, TranslatePipe],
  templateUrl: './team-audit.component.html'
})
export class TeamAuditComponent implements OnInit {
  logs: AuditLog[] = [];
  isLoading = true;
  columns: TableColumn[] = [];
  teamId: string | null = null;

  @ViewChild('actionTemplate', { static: true }) actionTemplate!: TemplateRef<any>;
  @ViewChild('resourceTemplate', { static: true }) resourceTemplate!: TemplateRef<any>;
  @ViewChild('actorTemplate', { static: true }) actorTemplate!: TemplateRef<any>;

  constructor(
    private route: ActivatedRoute,
    private auditLogService: AuditLogService
  ) { }

  ngOnInit(): void {
    this.columns = [
      { header: 'audit.columns.action', field: 'action', type: 'template', template: this.actionTemplate },
      { header: 'audit.columns.resource', field: 'resourceType', type: 'template', template: this.resourceTemplate },
      { header: 'audit.columns.actor', field: 'actorName', type: 'template', template: this.actorTemplate },
      { header: 'audit.columns.date', field: 'createdAt', type: 'datetime' }
    ];

    this.teamId = this.route.snapshot.paramMap.get('id');
    if (this.teamId) {
      this.loadLogs(this.teamId);
    } else {
      this.isLoading = false;
    }
  }

  loadLogs(teamId: string): void {
    this.isLoading = true;
    this.auditLogService.getTeamAudit(teamId).subscribe({
      next: (logs) => {
        this.logs = logs;
        this.isLoading = false;
      },
      error: () => {
        this.logs = [];
        this.isLoading = false;
      }
    });
  }
}
