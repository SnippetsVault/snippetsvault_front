import {CommonModule} from '@angular/common';
import {Component} from '@angular/core';
import {LabelComponent} from '../../label/label.component';
import {CheckboxComponent} from '../../input/checkbox.component';
import {InputFieldComponent} from '../../input/input-field.component';
import {RouterModule} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService, SocialProvider} from '../../../../services/auth.service';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {NotificationService} from '../../../../services/notification.service';
import {TranslationService} from '../../../../services/translation.service';
import {FormErrorService} from '../../../../services/form-error.service';
import {RecaptchaService} from '../../../../services/recaptcha.service';
import {LoadingService} from '../../../../services/loading.service';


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
  emailSent = false;
  submittedEmail = '';
  form: FormGroup;
  get socialLinks() {
    return {
      google: this.authService.socialConnectUrl('google', this.getCallbackUrl('google')),
      github: this.authService.socialConnectUrl('github', this.getCallbackUrl('github')),
      gitlab: this.authService.socialConnectUrl('gitlab', this.getCallbackUrl('gitlab')),
    };
  }

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private notificationService: NotificationService,
    private translationService: TranslationService,
    private formErrorService: FormErrorService,
    private recaptchaService: RecaptchaService,
    private loadingService: LoadingService,
  ) {
    this.form = this.fb.group({
      firstName: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/)]],
      lastName: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required, Validators.minLength(6)]],
      acceptTerms: [false, Validators.requiredTrue],
    }, {validators: this.formErrorService.matchFields('password', 'confirmPassword')});
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  async onSignIn() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loadingService.start();
    const captchaToken = await this.recaptchaService.execute('signup').catch(() => null);
    if (!captchaToken) {
      this.notificationService.error(this.t('notification.signup.failedTitle'), this.t('notification.signup.captchaError'));
      this.loadingService.stop();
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
      language: this.translationService.getCurrentLanguage(),
      acceptTerms: formValue.acceptTerms,
      recaptchaToken: captchaToken,
    };

    const sub = this.authService.signUp(payload).subscribe({
      next: () => {
        this.notificationService.success(
          this.t('notification.signup.successTitle'),
          this.t('notification.signup.successDescription')
        );
        this.submittedEmail = formValue.email;
        this.emailSent = true;
        this.form.reset({
          firstName: '',
          lastName: '',
          email: '',
          password: '',
          confirmPassword: '',
          acceptTerms: false,
        });
        this.showPassword = false;
      },
      error: (err) => {
        const message = this.getErrorMessage(err, this.t('notification.signup.failedFallback'));
        this.notificationService.error(this.t('notification.signup.failedTitle'), message);
      },
    });

    sub.add(() => {
      this.loadingService.stop();
    });
  }

  private getCallbackUrl(provider: SocialProvider): string {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const basePath = origin || '';

    return `${basePath}/oauth/callback/${provider}`;
  }

  private getErrorMessage(err: unknown, fallback: string): string {
    if (typeof err === 'object' && err && 'error' in err && (err as any).error?.message) {
      return (err as any).error.message;
    }
    return fallback;
  }

  private t(key: string): string {
    return this.translationService.translate(key);
  }

  hasError(controlName: string): boolean {
    return this.formErrorService.shouldShowError(this.form.get(controlName));
  }

  errorFor(controlName: string): string | undefined {
    return this.formErrorService.firstError(this.form.get(controlName));
  }

  toggleAcceptTerms() {
    const control = this.form.get('acceptTerms');
    if (!control) return;
    control.setValue(!control.value);
  }
}
