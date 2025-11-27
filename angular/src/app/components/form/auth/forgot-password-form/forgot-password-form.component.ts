import {Component} from '@angular/core';
import {LabelComponent} from '../../label/label.component';
import {InputFieldComponent} from '../../input/input-field.component';
import {RouterModule} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService} from '../../../../services/auth.service';
import {CommonModule} from '@angular/common';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {NotificationService} from '../../../../services/notification.service';
import {TranslationService} from '../../../../services/translation.service';
import {FormErrorService} from '../../../../services/form-error.service';
import {RecaptchaService} from '../../../../services/recaptcha.service';
import {LoadingService} from '../../../../services/loading.service';

@Component({
  selector: 'app-forgot-password-form',
  imports: [
    CommonModule,
    LabelComponent,
    InputFieldComponent,
    RouterModule,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  templateUrl: './forgot-password-form.component.html',
  styles: ``
})
export class ForgotPasswordFormComponent {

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
      email: ['', [Validators.required, Validators.email]],
    });
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loadingService.start();
    const captchaToken = await this.recaptchaService.execute('forgot_password').catch(() => null);
    if (!captchaToken) {
      this.notificationService.error(this.t('notification.passwordResetRequest.failedTitle'), this.t('auth.form.captchaError'));
      this.loadingService.stop();
      return;
    }

    const sub = this.authService.requestPasswordReset(this.form.value.email, captchaToken).subscribe({
      next: () => {
        this.notificationService.success(
          this.t('notification.passwordResetRequest.successTitle'),
          this.t('notification.passwordResetRequest.successDescription')
        );
        this.form.reset({email: ''});
      },
      error: (err) => {
        const message = this.getErrorMessage(err, this.t('notification.passwordResetRequest.failedFallback'));
        this.notificationService.error(this.t('notification.passwordResetRequest.failedTitle'), message);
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
