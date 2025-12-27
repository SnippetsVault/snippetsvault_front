import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {
  DashboardVaultsSectionComponent
} from '../../../../sections/dashboard-vaults-section/dashboard-vaults-section.component';

@Component({
  selector: 'app-vault-list',
  standalone: true,
  imports: [CommonModule, DashboardVaultsSectionComponent],
  templateUrl: './vault-list.component.html'
})
export class VaultListComponent {

  constructor() {}
}
