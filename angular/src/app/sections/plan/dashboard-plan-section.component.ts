import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccountService } from '../../services/account.service';
import { TranslatePipe } from '../../pipe/translate.pipe';

import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-dashboard-plan-section',
    standalone: true,
    imports: [CommonModule, TranslatePipe, RouterLink],
    templateUrl: './dashboard-plan-section.component.html',
})
export class DashboardPlanSectionComponent implements OnInit {
    subscriptionData: any = null;
    loading = true;
    error: string | null = null;

    constructor(private accountService: AccountService) { }

    ngOnInit() {
        this.accountService.getSubscriptionDetails().subscribe({
            next: (data) => {
                this.subscriptionData = data;
                this.loading = false;
            },
            error: (err) => {
                console.error('Failed to load subscription details', err);
                this.error = 'Failed to load subscription details';
                this.loading = false;
            }
        });
    }

    get planName(): string {
        return this.subscriptionData?.subscription?.plan?.name || 'No Active Plan';
    }

    get amount(): number {
        return this.subscriptionData?.subscription?.plan?.amount / 100 || 0;
    }
}
