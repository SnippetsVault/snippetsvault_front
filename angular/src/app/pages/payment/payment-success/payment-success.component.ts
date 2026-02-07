import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PaymentService } from '../../../services/payment.service';
import { TranslatePipe } from '../../../pipe/translate.pipe';

@Component({
    selector: 'app-payment-success',
    standalone: true,
    imports: [RouterLink, TranslatePipe],
    templateUrl: './payment-success.component.html',
})
export class PaymentSuccessComponent implements OnInit {
    planName: string | null = null;

    constructor(
        private route: ActivatedRoute,
        private paymentService: PaymentService,
        private router: Router,
    ) { }

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            const sessionId = params['session_id'];
            const planParam = params['plan'];

            if (sessionId) {
                this.paymentService.getSession(sessionId).subscribe({
                    next: (data) => {
                        this.planName = data.plan;
                    },
                    error: (err) => {
                        this.router.navigate(['/']);
                    }
                });
            } else if (planParam) {
                this.planName = planParam;
            } else {
                this.router.navigate(['/']);
            }
        });
    }
}
