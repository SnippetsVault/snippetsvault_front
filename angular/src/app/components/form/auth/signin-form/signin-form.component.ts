import {CommonModule} from '@angular/common';
import {Component} from '@angular/core';
import {LabelComponent} from '../../label/label.component';
import {CheckboxComponent} from '../../input/checkbox.component';
import {ButtonComponent} from '../../../button/button.component';
import {InputFieldComponent} from '../../input/input-field.component';
import {RouterModule} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService} from '../../../../services/auth.service';
import {environment} from '../../../../../environments/environment';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {OtpFormComponent} from '../otp-form/otp-form.component';

@Component({
  selector: 'app-signin-form',
  imports: [
    CommonModule,
    LabelComponent,
    CheckboxComponent,
    ButtonComponent,
    InputFieldComponent,
    RouterModule,
    ReactiveFormsModule,
    TranslatePipe,
    OtpFormComponent,
  ],
  templateUrl: './signin-form.component.html',
  styles: ``
})
export class SigninFormComponent {

  showPassword = false;
  form: FormGroup;
  readonly socialLinks = {
    google: `${environment.apiAuthUrl}/connect/google`,
    github: `${environment.apiAuthUrl}/connect/github`,
    gitlab: `${environment.apiAuthUrl}/connect/gitlab`,
  };
  twoFactorRequired = false;
  twoFactorProvider = '';
  lastCredentials: {email: string; password: string} | null = null;

  constructor(private fb: FormBuilder, private authService: AuthService) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
      remember: [false],
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSignIn() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const creds = {email: this.form.value.email, password: this.form.value.password};
    this.authService.signIn({...creds, remember: this.form.value.remember}).subscribe({
      next: (response: any) => {
        if (response?.two_factor_required) {
          this.twoFactorRequired = true;
          this.twoFactorProvider = response.provider || '';
          this.lastCredentials = creds;
          return;
        }
        console.log('Signed in', response);
      },
      error: (err) => console.error('Sign in failed', err),
    });
  }

  handleOtpVerified(response: unknown) {
    console.log('2FA verified', response);
    this.twoFactorRequired = false;
    this.twoFactorProvider = '';
    this.lastCredentials = null;
  }
}
