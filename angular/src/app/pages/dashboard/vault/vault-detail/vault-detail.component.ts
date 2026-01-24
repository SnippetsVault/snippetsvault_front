import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ButtonComponent } from '../../../../components/button/button.component';
import { ReactiveFormsModule } from '@angular/forms';
import { DataTableComponent } from '../../../../components/table/data-table/data-table.component';
import { TableColumn } from '../../../../components/table/table.model';
import { VaultDetail } from '../../../../models/vault.model';
import { VaultService } from '../../../../services/vault.service';
import { TranslatePipe } from '../../../../pipe/translate.pipe';
import { TimeAgoPipe } from '../../../../pipe/time-ago.pipe';
import { TranslationService } from '../../../../services/translation.service';

export type VaultItemType = 'Variable' | 'Secret' | 'File' | 'Snippet';

export interface VaultItem {
  id: number;
  key: string;
  value: string;
  type: VaultItemType;
  lastModified: string;
  revealed?: boolean;
}

@Component({
  selector: 'app-vault-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ButtonComponent,
    ReactiveFormsModule,
    DataTableComponent,
    TranslatePipe,
    TimeAgoPipe
  ],
  templateUrl: './vault-detail.component.html',
})
export class VaultDetailComponent implements OnInit {
  @ViewChild('actionsTemplate', { static: true }) actionsTemplate!: TemplateRef<any>;

  vault: VaultDetail | null = null;
  isLoading = false;
  columns: TableColumn[] = [];


  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private vaultService: VaultService,
    private translationService: TranslationService
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.vaultService.getVault(id).subscribe({
        next: (vault) => {
          this.vault = vault;
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
          this.router.navigate(['/dashboard']);
        }
      });
    }

    this.columns = [
      { header: this.translationService.translate('vault.detail.columns.key'), field: 'key', type: 'text' },
      { header: this.translationService.translate('vault.detail.columns.value'), field: 'value', type: 'text' },
      { header: this.translationService.translate('vault.detail.columns.type'), field: 'type', type: 'text' },
      { header: this.translationService.translate('vault.detail.columns.last_modified'), field: 'lastModified', type: 'date' },
      { header: this.translationService.translate('vault.detail.columns.actions'), field: 'actions', type: 'template', template: this.actionsTemplate }
    ];
  }

  getAccessLabel(): string {
    if (!this.vault) return '';
    const memberCount = this.vault.members.length;
    if (memberCount <= 1) {
      return this.translationService.translate('vault.detail.access_private');
    }
    return this.translationService.translate('vault.detail.access_shared', { count: memberCount });
  }
}
