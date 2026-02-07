import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../pipe/translate.pipe';

@Component({
  selector: 'app-payment-method',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './payment-method.component.html',
  styles: ``
})
export class PaymentMethodComponent {
  @Input() methods: any[] = [];
}
