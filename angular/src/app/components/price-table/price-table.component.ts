import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../pipe/translate.pipe';
import { PaymentService } from '../../services/payment.service';
import { AccountService } from '../../services/account.service';

export interface PricingPlan {
  id: string;
  translationKey: string;
  price?: {
    hasMonthlyUserCost?: boolean;
    customPerMonthKey?: string;
  };
  isFixedPrice?: boolean;
  features: { text: string }[];
  isRecommended?: boolean;
  isDisabled?: boolean;
}

@Component({
  selector: 'app-price-table',
  imports: [
    CommonModule,
    TranslatePipe
  ],
  templateUrl: './price-table.component.html',
  styles: ``
})
export class PriceTableComponent implements OnInit {
  isMonthly = false;
  hasUsedTrial : boolean | null = null;

  plans: PricingPlan[] = [
    {
      id: 'personal',
      translationKey: 'pricing.plans.personal',
      features: [
        { text: 'pricing.plans.personal.features.unlimited_items' },
        { text: 'pricing.plans.personal.features.personal_vault' },
        { text: 'pricing.plans.personal.features.device_sync' },
      ],
    },
    {
      id: 'professional',
      translationKey: 'pricing.plans.professional',
      isRecommended: true,
      features: [
        { text: 'pricing.plans.professional.features.includes_personal' },
        { text: 'pricing.plans.professional.features.unlimited_vaults' },
        { text: 'pricing.plans.professional.features.version_history' },
        { text: 'pricing.plans.professional.features.guest_sharing' },
        { text: 'pricing.plans.professional.features.priority_support' },
      ],
    },
    {
      id: 'teams',
      translationKey: 'pricing.plans.teams',
      price: {
        hasMonthlyUserCost: true,
        customPerMonthKey: 'pricing.per_month_teams'
      },
      features: [
        { text: 'pricing.plans.teams.features.includes_professional' },
        { text: 'pricing.plans.teams.features.unlimited_members' },
        { text: 'pricing.plans.teams.features.team_vaults' },
        { text: 'pricing.plans.teams.features.advanced_rbac' },
        { text: 'pricing.plans.teams.features.centralized_billing' },
        { text: 'pricing.plans.teams.features.audit_log' },
      ],
    },
    {
      id: 'enterprise',
      translationKey: 'pricing.plans.enterprise',
      isFixedPrice: true,
      isDisabled: true,
      features: [
        { text: 'pricing.plans.enterprise.features.includes_teams' },
        { text: 'pricing.plans.enterprise.features.sso' },
        { text: 'pricing.plans.enterprise.features.unlimited_audit' },
        { text: 'pricing.plans.enterprise.features.priority_support' },
        { text: 'pricing.plans.enterprise.features.scim' },
        { text: 'pricing.plans.enterprise.features.custom_contracts' },
        { text: 'pricing.plans.enterprise.features.self_hosted' },
      ],
    },
  ];

  constructor(
    private paymentService: PaymentService,
    private accountService: AccountService
  ) { }

  ngOnInit() {
    this.accountService.getTrialStatus().subscribe({
      next: (data) => {
        this.hasUsedTrial = data.trialUsed;
      },
      error: (err) => {
        this.hasUsedTrial = false
      }
    });
  }

  togglePricing(isMonthly: boolean): void {
    this.isMonthly = isMonthly;
  }

  subscribe(plan: string): void {
    const interval = this.isMonthly ? 'monthly' : 'yearly';
    this.paymentService.createCheckoutSession(plan, interval).subscribe({
      next: (response: { url: string }) => {
        window.location.href = response.url;
      },
      error: (error: unknown) => {
        console.error('Checkout error:', error);
      }
    });
  }
}
