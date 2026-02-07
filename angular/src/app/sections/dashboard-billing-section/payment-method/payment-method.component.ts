import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-payment-method',
  imports: [],
  templateUrl: './payment-method.component.html',
  styles: ``
})
export class PaymentMethodComponent {
  @Input() methods: any[] = [];
}
