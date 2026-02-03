import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {BillingPlanComponent} from './billing-plan/billing-plan.component';
import {BillingInfoComponent} from './billing-info/billing-info.component';
import {PaymentMethodComponent} from './payment-method/payment-method.component';
import {BillingInvoiceTableComponent} from './billing-invoice-table/billing-invoice-table.component';
import {TranslatePipe} from '../../pipe/translate.pipe';

@Component({
    selector: 'app-dashboard-billing-section',
    standalone: true,
  imports: [CommonModule, BillingPlanComponent, BillingInfoComponent, PaymentMethodComponent, BillingInvoiceTableComponent, TranslatePipe],
    templateUrl: './dashboard-billing-section.component.html',
})
export class DashboardBillingSectionComponent implements OnInit {
    constructor() { }

    ngOnInit(): void {}
}
