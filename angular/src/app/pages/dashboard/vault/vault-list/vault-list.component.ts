import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {VaultService} from '../../../../services/vault.service';
import {VaultSummary} from '../../../../models/vault.model';
import {ButtonComponent} from '../../../../components/button/button.component';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {VaultCreateModalComponent} from '../../../../modals/vault-create-modal/vault-create-modal.component';
import {DataTableComponent} from '../../../../components/table/data-table/data-table.component';
import {TableAction, TableColumn} from '../../../../components/table/table.model';

@Component({
  selector: 'app-vault-list',
  standalone: true,
  imports: [CommonModule, ButtonComponent, TranslatePipe, VaultCreateModalComponent, DataTableComponent],
  templateUrl: './vault-list.component.html'
})
export class VaultListComponent implements OnInit {
  vaults: VaultSummary[] = [];
  isCreateModalOpen = false;
  isLoading = true;

  columns: TableColumn[] = [
    { header: 'vault.list.columns.name', field: 'name', isMain: true },
    { header: 'vault.list.columns.description', field: 'description' },
    { header: 'vault.list.columns.members', field: 'members' },
    { header: 'vault.list.columns.created_at', field: 'createdAt', type: 'date' }
  ];

  actions: TableAction[] = [
    {
      label: 'vault.list.columns.actions',
      link: (row) => [row.id]
    }
  ];

  constructor(private vaultService: VaultService) {}

  ngOnInit(): void {
    this.loadVaults();
  }

  loadVaults() {
    this.isLoading = true;
    this.vaultService.getPersonalVaults().subscribe({
      next: (vaults) => {
        this.vaults = vaults;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  openCreateModal() {
    this.isCreateModalOpen = true;
  }

  closeCreateModal() {
    this.isCreateModalOpen = false;
  }

  handleCreated() {
    this.loadVaults();
  }
}
