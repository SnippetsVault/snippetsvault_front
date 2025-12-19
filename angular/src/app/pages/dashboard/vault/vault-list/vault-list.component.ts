import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {VaultService} from '../../../../services/vault.service';
import {VaultSummary} from '../../../../models/vault.model';
import {RouterLink} from '@angular/router';
import {ButtonComponent} from '../../../../components/button/button.component';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {VaultCreateModalComponent} from '../../../../modals/vault-create-modal/vault-create-modal.component';

@Component({
  selector: 'app-vault-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonComponent, TranslatePipe, VaultCreateModalComponent],
  templateUrl: './vault-list.component.html'
})
export class VaultListComponent implements OnInit {
  vaults: VaultSummary[] = [];
  isCreateModalOpen = false;

  constructor(private vaultService: VaultService) {}

  ngOnInit(): void {
    this.loadVaults();
  }

  loadVaults() {
    this.vaultService.getPersonalVaults().subscribe(vaults => {
      this.vaults = vaults;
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
