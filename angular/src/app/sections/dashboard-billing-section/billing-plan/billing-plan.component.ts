import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '../../../components/button/button.component';
import { TranslatePipe } from '../../../pipe/translate.pipe';

@Component({
  selector: 'app-billing-plan',
  standalone: true,
  imports: [
    CommonModule,
    ButtonComponent,
    TranslatePipe
  ],
  templateUrl: './billing-plan.component.html',
})
export class BillingPlanComponent implements OnInit {
  @Input() plan: any;
  isLoading = true;

  constructor() { }

  ngOnInit() { }
}
