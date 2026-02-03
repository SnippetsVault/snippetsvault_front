import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../pipe/translate.pipe';
import { PaymentService } from '../../services/payment.service';
import { AccountService } from '../../services/account.service';

import { PRICING_PLANS, PricingPlan } from '../../config/pricing.config';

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
  hasUsedTrial: boolean | null = null;

  plans: PricingPlan[] = PRICING_PLANS;
  dynamicPrices: Map<string, number> = new Map();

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

    this.paymentService.getPlans().subscribe({
      next: (plans: any[]) => {
        plans.forEach(plan => {
          this.dynamicPrices.set(plan.slug, plan.amount);
        });
      },
      error: (err) => console.error('Failed to fetch plans', err)
    });
  }

  getPrice(planId: string): number | undefined {
    const interval = this.isMonthly ? 'monthly' : 'yearly';
    const slug = `${planId}_${interval}`;
    return this.dynamicPrices.get(slug);
  }

  getSeatPrice(planId: string): number | undefined {
    if (planId !== 'teams') return undefined;
    const interval = this.isMonthly ? 'monthly' : 'yearly';
    const slug = `${planId}_seat_${interval}`;
    return this.dynamicPrices.get(slug);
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
