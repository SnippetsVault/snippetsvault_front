import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import {TranslatePipe} from '../../../pipe/translate.pipe';

@Component({
    selector: 'app-payment-error',
    standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
    templateUrl: './payment-error.component.html',
})
export class PaymentErrorComponent implements OnInit {
    planName: string = '';

    constructor(private route: ActivatedRoute) { }

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            this.planName = params['plan'] || '';
        });
    }
}
