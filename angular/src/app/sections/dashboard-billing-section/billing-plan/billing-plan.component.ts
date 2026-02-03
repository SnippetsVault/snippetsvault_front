import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '../../../components/button/button.component';
import { AccountService } from '../../../services/account.service';
import { PricingPlan } from '../../../config/pricing.config';
import { TranslatePipe } from '../../../pipe/translate.pipe';

@Component({
  selector: 'app-billing-plan',
  standalone: true,
  imports: [
    CommonModule,
    ButtonComponent,
    TranslatePipe
  ],
  templateUrl: './billing-plan.component.html',
  host: {
    class: 'rounded-2xl border border-gray-200 bg-white xl:w-4/6 dark:border-gray-800 dark:bg-white/3'
  }
})
export class BillingPlanComponent implements OnInit {
  currentPlan: PricingPlan | undefined;
  subscriptionDetails: any;
  isLoading = true;

  constructor(private accountService: AccountService) { }

  ngOnInit() {}
}
