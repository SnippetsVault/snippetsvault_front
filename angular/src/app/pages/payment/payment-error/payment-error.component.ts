import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../pipe/translate.pipe';

@Component({
  selector: 'app-payment-error',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './payment-error.component.html',
})
export class PaymentErrorComponent implements OnInit {
  planName: string | null = null;
  errorType: string = 'default';

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.planName = params['plan'] || '';
      this.errorType = params['type'] || 'default';

      if (this.planName === '' && this.errorType === 'default') {
        this.router.navigate(['/']);
      }
    });
  }

  getDescriptionKey(): string {
    switch (this.errorType) {
      case 'already_subscribed':
        return 'payment.error.already_subscribed';
      case 'update_failed':
        return 'payment.error.update_failed';
      default:
        return this.planName ? 'payment.error.description' : 'payment.error.description_default';
    }
  }

  getTitleKey(): string {
    switch (this.errorType) {
      case 'already_subscribed':
        return 'payment.error.already_subscribed_title';
      case 'update_failed':
        return 'payment.error.update_failed_title';
      default:
        return 'payment.error.title';
    }
  }
}
