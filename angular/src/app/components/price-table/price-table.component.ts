import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { TranslatePipe } from '../../pipe/translate.pipe';

@Component({
  selector: 'app-price-table',
  imports: [
    CommonModule,
    TranslatePipe
  ],
  templateUrl: './price-table.component.html',
  styles: ``
})
export class PriceTableComponent {
  isMonthly = false;
  personalPack = [
    { text: 'pricing.plans.personal.features.unlimited_items' },
    { text: 'pricing.plans.personal.features.personal_vault' },
    { text: 'pricing.plans.personal.features.device_sync' },
  ];

  professionalPack = [
    { text: 'pricing.plans.professional.features.includes_personal' },
    { text: 'pricing.plans.professional.features.unlimited_vaults' },
    { text: 'pricing.plans.professional.features.version_history' },
    { text: 'pricing.plans.professional.features.guest_sharing' },
    { text: 'pricing.plans.professional.features.priority_support' },
  ];

  teamPack = [
    { text: 'pricing.plans.teams.features.includes_professional' },
    { text: 'pricing.plans.teams.features.unlimited_members' },
    { text: 'pricing.plans.teams.features.team_vaults' },
    { text: 'pricing.plans.teams.features.advanced_rbac' },
    { text: 'pricing.plans.teams.features.centralized_billing' },
    { text: 'pricing.plans.teams.features.audit_log' },
  ];

  enterprisePack = [
    { text: 'pricing.plans.enterprise.features.includes_teams' },
    { text: 'pricing.plans.enterprise.features.sso' },
    { text: 'pricing.plans.enterprise.features.unlimited_audit' },
    { text: 'pricing.plans.enterprise.features.priority_support' },
    { text: 'pricing.plans.enterprise.features.scim' },
    { text: 'pricing.plans.enterprise.features.custom_contracts' },
    { text: 'pricing.plans.enterprise.features.self_hosted' },
  ];

  togglePricing(isMonthly: boolean): void {
    this.isMonthly = isMonthly;
  }
}
