import {Component, EventEmitter, OnDestroy, OnInit, Output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Router} from '@angular/router';
import {TranslatePipe} from '../../pipe/translate.pipe';
import {ButtonComponent} from '../../components/button/button.component';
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
  isLoading = true;
  @Output() createVault = new EventEmitter<void>();
  private subscription?: Subscription;
  private loadingSubscription?: Subscription;

  constructor(
    private dashboardService: DashboardService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.subscription = this.dashboardService.personalVaults$.subscribe(vaults => {
      this.personalVaults = vaults;
    });
    this.loadingSubscription = this.dashboardService.isPersonalVaultsLoading$.subscribe(isLoading => {
      this.isLoading = isLoading;
    });
    this.dashboardService.loadPersonalVaults();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.loadingSubscription?.unsubscribe();
  }

  onCreateClick(event: Event) {
    event.stopPropagation();
    this.createVault.emit();
  }

  refreshVaults(): void {
    this.dashboardService.loadPersonalVaults(true);
  }

  openVault(vaultId: string): void {
    this.router.navigate(['/dashboard/vaults', vaultId]);
  }
}
