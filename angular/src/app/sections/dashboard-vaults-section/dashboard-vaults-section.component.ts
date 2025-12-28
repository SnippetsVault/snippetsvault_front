import {Component, EventEmitter, OnDestroy, OnInit, Output} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../pipe/translate.pipe';
import { ButtonComponent } from '../../components/button/button.component';
import {DashboardVaultOverview} from '../../models/dashboard.model';
import {DashboardService} from '../../services/dashboard.service';
import {Subscription} from 'rxjs';

@Component({
  selector: 'app-dashboard-vaults-section',
  standalone: true,
  imports: [CommonModule, TranslatePipe, ButtonComponent],
  templateUrl: './dashboard-vaults-section.component.html'
})
export class DashboardVaultsSectionComponent implements OnInit, OnDestroy {
  personalVaults: DashboardVaultOverview[] = [];
  isLoading = false;
  @Output() createVault = new EventEmitter<void>();
  private subscription?: Subscription;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.isLoading = true;
    this.subscription = this.dashboardService.personalVaults$.subscribe(vaults => {
      this.personalVaults = vaults;
      this.isLoading = false;
    });
    this.dashboardService.loadPersonalVaults();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  onCreateClick(event: Event) {
    event.stopPropagation();
    this.createVault.emit();
  }

  refreshVaults(): void {
    this.isLoading = true;
    this.dashboardService.loadPersonalVaults(true);
  }
}
