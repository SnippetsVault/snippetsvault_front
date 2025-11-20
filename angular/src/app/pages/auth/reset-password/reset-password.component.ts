import {Component} from '@angular/core';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {
  ResetPasswordFormComponent
} from '../../../components/form/auth/reset-password-form/reset-password-form.component';

@Component({
  selector: 'app-reset-password',
  imports: [
    AuthLayoutComponent,
    ResetPasswordFormComponent,
  ],
  templateUrl: './reset-password.component.html',
  styles: ``
})
export class ResetPasswordComponent {

}
