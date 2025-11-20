import {Component} from '@angular/core';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {OtpFormComponent} from '../../../components/form/auth/otp-form/otp-form.component';

@Component({
  selector: 'app-two-step-verification',
  imports: [
    AuthLayoutComponent,
    OtpFormComponent,
  ],
  templateUrl: './two-step-verification.component.html',
  styles: ``
})
export class TwoStepVerificationComponent {

}
