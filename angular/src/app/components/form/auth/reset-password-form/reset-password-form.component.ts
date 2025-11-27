import {CommonModule} from '@angular/common';
import {Component, Input} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {RouterModule} from '@angular/router';
import {LabelComponent} from '../../label/label.component';
import {InputFieldComponent} from '../../input/input-field.component';
import {AuthService} from '../../../../services/auth.service';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {NotificationService} from '../../../../services/notification.service';
import {TranslationService} from '../../../../services/translation.service';
import {FormErrorService} from '../../../../services/form-error.service';
import {RecaptchaService} from '../../../../services/recaptcha.service';
import {LoadingService} from '../../../../services/loading.service';

@Component({
  selector: 'app-reset-password-form',
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    LabelComponent,
    InputFieldComponent,
    TranslatePipe,
  ],
  templateUrl: './reset-password-form.component.html',
  styles: ``
})
export class ResetPasswordFormComponent {
  @Input() token: string | null = null;

  showPassword = false;
  showConfirmPassword = false;
  form: FormGroup;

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
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required, Validators.minLength(6)]],
    }, {validators: this.formErrorService.matchFields('password', 'confirmPassword')});
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  async onSubmit() {
    if (!this.token) {
      console.error('Reset token is missing');
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loadingService.start();
    const captchaToken = await this.recaptchaService.execute('reset_password').catch(() => null);
    if (!captchaToken) {
      this.notificationService.error(this.t('notification.resetPassword.failedTitle'), this.t('auth.form.captchaError'));
      this.loadingService.stop();
      return;
    }

    const payload = {
      password: this.form.value.password,
      passwordConfirmation: this.form.value.confirmPassword,
      recaptchaToken: captchaToken,
    };

    const sub = this.authService.resetPassword(this.token, payload).subscribe({
      next: () => {
        this.notificationService.success(
          this.t('notification.resetPassword.successTitle'),
          this.t('notification.resetPassword.successDescription')
        );
        this.form.reset({
          password: '',
          confirmPassword: '',
        });
        this.showPassword = false;
        this.showConfirmPassword = false;
      },
      error: (err) => {
        const message = this.getErrorMessage(err, this.t('notification.resetPassword.failedFallback'));
        this.notificationService.error(this.t('notification.resetPassword.failedTitle'), message);
      },
    });

    sub.add(() => {
      this.loadingService.stop();
    });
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
