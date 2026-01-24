import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TeamService } from '../../../../services/team.service';
import { TeamDetail } from '../../../../models/team.model';
import { ButtonComponent } from '../../../../components/button/button.component';
import { DataTableComponent } from '../../../../components/table/data-table/data-table.component';
import { TableColumn } from '../../../../components/table/table.model';
import { TranslatePipe } from '../../../../pipe/translate.pipe';
import { TimeAgoPipe } from '../../../../pipe/time-ago.pipe';
import { TranslationService } from '../../../../services/translation.service';

@Component({
  selector: 'app-team-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ButtonComponent,
    DataTableComponent,
    TranslatePipe,
    TimeAgoPipe
  ],
  templateUrl: './team-detail.component.html'
})
export class TeamDetailComponent implements OnInit {
  @ViewChild('memberActionsTemplate', { static: true }) memberActionsTemplate!: TemplateRef<any>;

  team: TeamDetail | null = null;
  loading = true;
  memberColumns: TableColumn[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private teamService: TeamService,
    private translationService: TranslationService
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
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

    this.memberColumns = [
      { header: this.translationService.translate('team.detail.columns.user'), field: 'user', type: 'text' },
      { header: this.translationService.translate('team.detail.columns.role'), field: 'role', type: 'text' },
      { header: this.translationService.translate('team.detail.columns.status'), field: 'isPending', type: 'text' },
      { header: this.translationService.translate('team.detail.columns.actions'), field: 'actions', type: 'template', template: this.memberActionsTemplate }
    ];
  }

  getOwnerDisplayName(): string {
    if (!this.team?.owner) return '';
    const { firstName, lastName, email } = this.team.owner;
    if (firstName || lastName) {
      return `${firstName || ''} ${lastName || ''}`.trim();
    }
    return email;
  }
}
