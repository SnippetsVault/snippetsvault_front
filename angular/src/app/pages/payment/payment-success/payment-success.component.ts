import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { PaymentService } from '../../../services/payment.service';
import {TranslatePipe} from '../../../pipe/translate.pipe';

@Component({
    selector: 'app-payment-success',
    standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
    templateUrl: './payment-success.component.html',
})
export class PaymentSuccessComponent implements OnInit {
    planName: string = '';

    constructor(
        private route: ActivatedRoute,
        private paymentService: PaymentService
    ) { }

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            const sessionId = params['session_id'];
            if (sessionId) {
                this.paymentService.getSession(sessionId).subscribe({
                    next: (data) => {
                        this.planName = data.plan;
                    },
                    error: (err) => console.error(err)
                });
            }
        });
    }
}
