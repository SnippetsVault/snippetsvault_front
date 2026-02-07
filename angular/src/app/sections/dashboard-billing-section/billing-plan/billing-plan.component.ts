import { Component, OnInit, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '../../../components/button/button.component';
import { CardComponent } from '../../../components/card/card.component';
import { TranslatePipe } from '../../../pipe/translate.pipe';
import { PRICING_PLANS, PricingFeature } from '../../../config/pricing.config';

@Component({
  selector: 'app-billing-plan',
  standalone: true,
  imports: [
    CommonModule,
    ButtonComponent,
    CardComponent,
    TranslatePipe,
    RouterLink
  ],
  templateUrl: './billing-plan.component.html',
})
export class BillingPlanComponent implements OnInit {
  @Input() plan: any;
  @Input() loading: boolean = false;
  isLoading = true;

  constructor() { }

  ngOnInit() { }

  get dateLabelKey(): string {
    if (this.plan?.status === 'trialing') {
      return 'billing.plan.trial_end';
    }
    if (this.plan?.cancel_at_period_end) {
      return 'billing.plan.expiry_date';
    }
    return 'billing.plan.renewal_date';
  }

  get currentPlanFeatures(): PricingFeature[] {
    if (!this.plan?.plan?.name) return [];
    const planConfig = PRICING_PLANS.find(p => p.id === this.plan.plan.name);
    return planConfig ? planConfig.features : [];
  }
}
