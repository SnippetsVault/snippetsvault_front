import { Component, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataTableComponent } from '../../components/table/data-table/data-table.component';
import { TableColumn } from '../../components/table/table.model';
import { TranslatePipe } from '../../pipe/translate.pipe';
import { TranslationService } from '../../services/translation.service';
import { TeamMember } from '../../models/team.model';
import { ButtonComponent } from '../../components/button/button.component';

@Component({
    selector: 'app-dashboard-team-members-section',
    standalone: true,
    imports: [CommonModule, DataTableComponent, TranslatePipe, ButtonComponent],
    templateUrl: './dashboard-team-members-section.component.html'
})
export class DashboardTeamMembersSectionComponent implements OnInit {
    @ViewChild('memberActionsTemplate', { static: true }) memberActionsTemplate!: TemplateRef<any>;

    @Input() members: TeamMember[] = [];
    @Input() isLoading = false;
    @Input() showHeader = true;

    memberColumns: TableColumn[] = [];

    constructor(private translationService: TranslationService) { }

    ngOnInit(): void {
        this.memberColumns = [
            { header: this.translationService.translate('team.detail.columns.user'), field: 'user', type: 'text' },
            { header: this.translationService.translate('team.detail.columns.role'), field: 'role', type: 'text', translationPrefix: 'team.detail.roles' },
            {
                header: this.translationService.translate('team.detail.columns.status'),
                field: 'isPending',
                type: 'badge',
                badgeConfig: {
                    'true': { label: 'team.detail.status.pending', color: 'yellow' },
                    'false': { label: 'team.detail.status.active', color: 'green' }
                }
            },
            { header: this.translationService.translate('team.detail.columns.actions'), field: 'actions', type: 'template', template: this.memberActionsTemplate }
        ];
    }
}
