import {CommonModule} from '@angular/common';
import {Component} from '@angular/core';
import {LabelComponent} from '../../label/label.component';
import {CheckboxComponent} from '../../input/checkbox.component';
import {InputFieldComponent} from '../../input/input-field.component';
import {RouterModule} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService, SocialProvider} from '../../../../services/auth.service';
import {TranslatePipe} from '../../../../pipe/translate.pipe';


@Component({
  selector: 'app-signup-form',
  imports: [
    CommonModule,
    LabelComponent,
    CheckboxComponent,
    InputFieldComponent,
    RouterModule,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  templateUrl: './signup-form.component.html',
  styles: ``
})
export class SignupFormComponent {

  showPassword = false;
  form: FormGroup;
  get socialLinks() {
    return {
      google: this.authService.socialConnectUrl('google', this.getCallbackUrl('google')),
      github: this.authService.socialConnectUrl('github', this.getCallbackUrl('github')),
      gitlab: this.authService.socialConnectUrl('gitlab', this.getCallbackUrl('gitlab')),
    };
  }

  constructor(private fb: FormBuilder, private authService: AuthService) {
    this.form = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required, Validators.minLength(6)]],
      acceptTerms: [false, Validators.requiredTrue],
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

    const formValue = this.form.value;
    const payload = {
      firstName: formValue.firstName,
      lastName: formValue.lastName,
      email: formValue.email,
      password: {
        first: formValue.password,
        second: formValue.confirmPassword,
      },
      acceptTerms: formValue.acceptTerms,
    };

    this.authService.signUp(payload).subscribe({
      next: (response) => console.log('Signed up', response),
      error: (err) => console.error('Sign up failed', err),
    });
  }

  private getCallbackUrl(provider: SocialProvider): string {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const basePath = origin || '';

    return `${basePath}/oauth/callback/${provider}`;
  }
}
