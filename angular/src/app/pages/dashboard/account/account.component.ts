import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ReactiveFormsModule} from '@angular/forms';
import {NgOtpInputModule} from 'ng-otp-input';
import {
  DashboardBillingSectionComponent
} from '../../../sections/dashboard-billing-section/dashboard-billing-section.component';
import {
  DashboardProfileSectionComponent
} from '../../../sections/dashboard-profile-section/dashboard-profile-section.component';

@Component({
  selector: 'app-account',
  templateUrl: './account.component.html',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgOtpInputModule, DashboardBillingSectionComponent, DashboardProfileSectionComponent],
})
export class AccountComponent {
}
