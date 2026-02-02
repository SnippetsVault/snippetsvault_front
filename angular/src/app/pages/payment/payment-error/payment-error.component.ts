import { Component, OnInit } from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import { CommonModule } from '@angular/common';
import {TranslatePipe} from '../../../pipe/translate.pipe';

@Component({
    selector: 'app-payment-error',
    standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
    templateUrl: './payment-error.component.html',
})
export class PaymentErrorComponent implements OnInit {
    planName: string | null = null;

    constructor(
      private route: ActivatedRoute,
      private router: Router) { }

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            this.planName = params['plan'] || '';

            if (this.planName === ''){
              this.router.navigate(['/']);
            }
        });
    }
}
