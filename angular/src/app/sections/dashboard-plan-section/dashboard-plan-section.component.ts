import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccountService } from '../../services/account.service';
import { TranslatePipe } from '../../pipe/translate.pipe';
import { finalize } from 'rxjs';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-dashboard-plan-section',
    standalone: true,
    imports: [CommonModule, TranslatePipe, RouterLink],
    templateUrl: './dashboard-plan-section.component.html',
})
export class DashboardPlanSectionComponent implements OnInit {
    subscriptionData: any;
    loading = true;
    planName = '';
    amount = 0;

    constructor(private accountService: AccountService) { }

    ngOnInit(): void {
        this.loading = true;
        this.accountService.getSubscriptionDetails().pipe(
            finalize(() => this.loading = false)
        ).subscribe({
            next: (data) => {
                this.subscriptionData = data;
                if (data?.subscription?.plan) {
                    this.planName = data.subscription.plan.nickname || 'pro'; // Default or retrieve
                    this.amount = data.subscription.plan.amount / 100;
                }
            },
            error: (err) => {
                console.error('Failed to load subscription details', err);
            }
        });
    }
}
