import {Component} from '@angular/core';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {ResetPasswordFormComponent} from '../../../components/form/auth/reset-password-form/reset-password-form.component';
import {ActivatedRoute} from '@angular/router';

@Component({
  selector: 'app-reset-password',
  imports: [AuthLayoutComponent, ResetPasswordFormComponent],
  templateUrl: './reset-password.component.html',
  styles: ``
})
export class ResetPasswordComponent {
  readonly token: string | null;

  constructor(route: ActivatedRoute) {
    this.token = route.snapshot.paramMap.get('token');
  }
}
