import {Component} from '@angular/core';
import {PriceTableComponent} from '../../components/price-table/price-table.component';

@Component({
  selector: 'app-pricing',
  imports: [
    PriceTableComponent,
  ],
  templateUrl: './pricing.component.html',
})
export class PricingComponent {

}
