import { Component, OnInit } from '@angular/core';
import { BillingPlanComponent } from './billing-plan/billing-plan.component';
import { BillingInfoComponent } from './billing-info/billing-info.component';
import { PaymentMethodComponent } from './payment-method/payment-method.component';
import { BillingInvoiceTableComponent } from './billing-invoice-table/billing-invoice-table.component';
import { TranslatePipe } from '../../pipe/translate.pipe';
import { PaymentService } from '../../services/payment.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard-billing-section',
  standalone: true,
  imports: [BillingPlanComponent, BillingInfoComponent, PaymentMethodComponent, BillingInvoiceTableComponent, TranslatePipe, RouterLink],
  templateUrl: './dashboard-billing-section.component.html',
})
export class DashboardBillingSectionComponent implements OnInit {
  loading = true;
  billingData: any = null;

  constructor(private paymentService: PaymentService) { }

  ngOnInit(): void {
    this.paymentService.getBilling().subscribe({
      next: (data) => {
        this.billingData = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load billing data', err);
        this.loading = false;
      }
    });
  }

  get hasActivePlan(): boolean {
    return !!this.billingData && (
      !!this.billingData.subscription ||
      (this.billingData.paymentMethods && this.billingData.paymentMethods.length > 0) ||
      (this.billingData.invoices && this.billingData.invoices.length > 0)
    );
  }
}
