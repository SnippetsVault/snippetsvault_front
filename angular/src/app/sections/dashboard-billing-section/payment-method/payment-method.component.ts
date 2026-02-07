import { Component, Input } from '@angular/core';
import { CardComponent } from '../../../components/card/card.component';

@Component({
  selector: 'app-payment-method',
  imports: [CardComponent],
  templateUrl: './payment-method.component.html',
  styles: ``
})
export class PaymentMethodComponent {
  @Input() methods: any[] = [];
  @Input() loading: boolean = false;
}
