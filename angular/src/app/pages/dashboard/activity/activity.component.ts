import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {CommonModule} from '@angular/common';
import {AuditLogService} from '../../../services/audit-log.service';
import {AuditLog} from '../../../models/audit-log.model';
import {DataTableComponent} from '../../../components/table/data-table/data-table.component';
import {TableColumn} from '../../../components/table/table.model';
import {TranslatePipe} from '../../../pipe/translate.pipe';

@Component({
  selector: 'app-activity',
  standalone: true,
  imports: [CommonModule, DataTableComponent, TranslatePipe],
  templateUrl: './activity.component.html'
})
export class ActivityComponent implements OnInit {
  logs: AuditLog[] = [];
  isLoading = true;
  columns: TableColumn[] = [];

  @ViewChild('actionTemplate', { static: true }) actionTemplate!: TemplateRef<any>;
  @ViewChild('resourceTemplate', { static: true }) resourceTemplate!: TemplateRef<any>;
  @ViewChild('teamTemplate', { static: true }) teamTemplate!: TemplateRef<any>;

  constructor(private auditLogService: AuditLogService) {}

  ngOnInit(): void {
    this.columns = [
      { header: 'audit.columns.action', field: 'action', type: 'template', template: this.actionTemplate },
      { header: 'audit.columns.resource', field: 'resourceType', type: 'template', template: this.resourceTemplate },
      { header: 'audit.columns.team', field: 'teamName', type: 'template', template: this.teamTemplate },
      { header: 'audit.columns.date', field: 'createdAt', type: 'date' }
    ];

    this.loadLogs();
  }

  loadLogs(): void {
    this.isLoading = true;
    this.auditLogService.getRecentActivity().subscribe({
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
