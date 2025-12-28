import {Component, ViewChild} from '@angular/core';
import {CommonModule} from '@angular/common';
import {
  DashboardVaultsSectionComponent
} from '../../../../sections/dashboard-vaults-section/dashboard-vaults-section.component';
import {VaultCreateModalComponent} from '../../../../modals/vault-create-modal/vault-create-modal.component';
import {WorkspaceService} from '../../../../services/workspace.service';

@Component({
  selector: 'app-vault-list',
  standalone: true,
  imports: [CommonModule, DashboardVaultsSectionComponent, VaultCreateModalComponent],
  templateUrl: './vault-list.component.html'
})
export class VaultListComponent {
  @ViewChild(DashboardVaultsSectionComponent) vaultsSection?: DashboardVaultsSectionComponent;
  isVaultModalOpen = false;

  constructor(private workspaceService: WorkspaceService) {}

  openVaultModal(): void {
    this.isVaultModalOpen = true;
  }

  closeVaultModal(): void {
    this.isVaultModalOpen = false;
  }

  handleVaultCreated(): void {
    this.isVaultModalOpen = false;
    this.workspaceService.refreshVaults();
    this.vaultsSection?.refreshVaults();
  }
}
