import {CommonModule} from '@angular/common';
import {Component} from '@angular/core';
import {LabelComponent} from '../../label/label.component';
import {CheckboxComponent} from '../../input/checkbox.component';
import {ButtonComponent} from '../../../button/button.component';
import {InputFieldComponent} from '../../input/input-field.component';
import {RouterModule} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService, SocialProvider} from '../../../../services/auth.service';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {OtpFormComponent} from '../otp-form/otp-form.component';
import {TokenStorageService} from '../../../../services/token-storage.service';
import {Router} from '@angular/router';
import {NotificationService} from '../../../../services/notification.service';
import {TranslationService} from '../../../../services/translation.service';
import {FormErrorService} from '../../../../services/form-error.service';
import {RecaptchaService} from '../../../../services/recaptcha.service';
import {LoadingService} from '../../../../services/loading.service';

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
  twoFactorRequired = false;
  twoFactorProvider = '';
  lastCredentials: {email: string; password: string} | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private tokenStorage: TokenStorageService,
    private router: Router,
    private notificationService: NotificationService,
    private translationService: TranslationService,
    private formErrorService: FormErrorService,
    private recaptchaService: RecaptchaService,
    private loadingService: LoadingService,
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
      remember: [false],
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  get socialLinks() {
    return {
      google: this.authService.socialConnectUrl('google', this.getCallbackUrl('google')),
      github: this.authService.socialConnectUrl('github', this.getCallbackUrl('github')),
      gitlab: this.authService.socialConnectUrl('gitlab', this.getCallbackUrl('gitlab')),
    };
  }

  async onSignIn() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loadingService.start();
    const captchaToken = await this.recaptchaService.execute('signin').catch(() => null);
    if (!captchaToken) {
      this.notificationService.error(this.t('notification.signin.failedTitle'), this.t('auth.form.captchaError'));
      this.loadingService.stop();
      return;
    }

    const creds = {email: this.form.value.email, password: this.form.value.password};
    const sub = this.authService.signIn({...creds, remember: this.form.value.remember, recaptchaToken: captchaToken}).subscribe({
      next: (response: any) => {
        if (response?.two_factor_required) {
          this.twoFactorRequired = true;
          this.twoFactorProvider = response.provider || '';
          this.lastCredentials = creds;
          this.notificationService.info(
            this.t('notification.signin.twoFactorTitle'),
            this.t('notification.signin.twoFactorDescription')
          );
          this.resetFormFields();
          return;
        }
        this.handleAuthSuccess(response);
      },
      error: (err) => {
        const message = this.getErrorMessage(err, this.t('notification.signin.failedFallback'));
        this.notificationService.error(this.t('notification.signin.failedTitle'), message);
      },
    });

    sub.add(() => {
      this.loadingService.stop();
    });
  }

  handleOtpVerified(response: any) {
    this.handleAuthSuccess(response);
  }

  private getCallbackUrl(provider: SocialProvider): string {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const basePath = origin || '';

    return `${basePath}/oauth/callback/${provider}`;
  }

  private handleAuthSuccess(response: any) {
    const accessToken = response?.token || response?.access_token;
    const refreshToken = response?.refresh_token;
    const cameFromOtp = this.twoFactorRequired;

    if (!accessToken || !refreshToken) {
      this.notificationService.error(
        this.t('notification.signin.missingTokensTitle'),
        this.t('notification.signin.missingTokensDescription')
      );
      return;
    }

    this.tokenStorage.setTokens(accessToken, refreshToken);
    this.resetFormFields();

    if (!cameFromOtp) {
      this.twoFactorRequired = false;
      this.twoFactorProvider = '';
      this.lastCredentials = null;
    }

    this.router.navigateByUrl('/dashboard').catch(() => {
      if (!cameFromOtp) {
        return;
      }
      this.twoFactorRequired = true;
    });
  }

  private resetFormFields() {
    this.form.reset({
      email: '',
      password: '',
      remember: false,
    });
    this.showPassword = false;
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
}
