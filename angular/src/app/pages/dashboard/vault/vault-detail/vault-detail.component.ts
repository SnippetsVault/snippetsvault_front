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
import { VaultEditModalComponent } from '../../../../modals/vault-edit-modal/vault-edit-modal.component';
import { ItemCreateModalComponent } from '../../../../modals/item-create-modal/item-create-modal.component';
import { VAULT_COLORS } from '../../../../components/icon-picker/icon-picker.component';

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
    TimeAgoPipe,
    VaultEditModalComponent,
    ItemCreateModalComponent
  ],
  templateUrl: './vault-detail.component.html',
})
export class VaultDetailComponent implements OnInit {
  @ViewChild('actionsTemplate', { static: true }) actionsTemplate!: TemplateRef<any>;

  vault: VaultDetail | null = null;
  isLoading = false;
  isEditModalOpen = false;
  isCreateModalOpen = false;
  columns: TableColumn[] = [];


  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private vaultService: VaultService,
    private translationService: TranslationService
  ) { }

  ngOnInit(): void {
    this.loadVault();

    this.columns = [
      { header: this.translationService.translate('vault.detail.columns.key'), field: 'key', type: 'text' },
      { header: this.translationService.translate('vault.detail.columns.value'), field: 'value', type: 'text' },
      { header: this.translationService.translate('vault.detail.columns.item_type'), field: 'type', type: 'text' },
      { header: this.translationService.translate('vault.detail.columns.last_modified'), field: 'lastModified', type: 'date' },
      { header: this.translationService.translate('vault.detail.columns.actions'), field: 'actions', type: 'template', template: this.actionsTemplate }
    ];
  }

  loadVault(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isLoading = true;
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
  }

  getAccessLabel(): string {
    if (!this.vault) return '';
    const memberCount = this.vault.members.length;
    if (memberCount <= 1) {
      return this.translationService.translate('vault.detail.access_private');
    }
    return this.translationService.translate('vault.detail.access_shared', { count: memberCount });
  }

  openEditModal(): void {
    this.isEditModalOpen = true;
  }

  closeEditModal(): void {
    this.isEditModalOpen = false;
  }

  openCreateModal(): void {
    this.isCreateModalOpen = true;
  }

  closeCreateModal(): void {
    this.isCreateModalOpen = false;
  }

  onItemCreated(): void {
    this.closeCreateModal();
    this.loadVault();
  }

  handleVaultUpdated(): void {
    this.loadVault();
  }

  getIconBgStyle(colorName: string | undefined): { [key: string]: string } {
    const color = VAULT_COLORS.find(c => c.value === (colorName || 'blue'));
    const hex = color?.hex || '#3B82F6';
    return {
      'background-color': `${hex}20`,
      'color': hex
    };
  }
}
