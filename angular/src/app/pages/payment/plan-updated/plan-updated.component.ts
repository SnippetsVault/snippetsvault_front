import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../pipe/translate.pipe';

@Component({
    selector: 'app-plan-updated',
    standalone: true,
    imports: [CommonModule, RouterLink, TranslatePipe],
    templateUrl: './plan-updated.component.html',
})
export class PlanUpdatedComponent implements OnInit {
    previousPlan: string | null = null;
    newPlan: string | null = null;

    constructor(
        private route: ActivatedRoute,
        private router: Router
    ) { }

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            this.previousPlan = params['from'] || null;
            this.newPlan = params['to'] || null;

            if (!this.previousPlan || !this.newPlan) {
                this.router.navigate(['/']);
            }
        });
    }
}
