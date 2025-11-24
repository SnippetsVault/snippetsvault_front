import {CommonModule} from '@angular/common';
import {Component, EventEmitter, Input, Output} from '@angular/core';
import {RouterModule} from '@angular/router';
import {NgOtpInputConfig, NgOtpInputModule} from 'ng-otp-input';
import {LabelComponent} from '../../label/label.component';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService} from '../../../../services/auth.service';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {NotificationService} from '../../../../services/notification.service';
import {TranslationService} from '../../../../services/translation.service';
import {FormErrorService} from '../../../../services/form-error.service';

@Component({
  selector: 'app-otp-form',
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    LabelComponent,
    NgOtpInputModule,
    TranslatePipe
  ],
  templateUrl: './otp-form.component.html',
  styles: ``
})
export class OtpFormComponent {
  @Input() email = '';
  @Input() password = '';
  @Input() provider = '';
  @Output() verified = new EventEmitter<unknown>();

  form: FormGroup;

  config: NgOtpInputConfig = {
    length: 6,
    inputClass: "dark:bg-dark-900 otp-input !h-[60px] !w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-center text-xl !font-semibold text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-white/60 dark:focus:border-brand-800"
  };

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private notificationService: NotificationService,
    private translationService: TranslationService,
    private formErrorService: FormErrorService,
  ) {
    this.form = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  onOtpChange(event: string) {
    this.form.get('code')?.setValue(event);
  }

  hasError(controlName: string): boolean {
    return this.formErrorService.shouldShowError(this.form.get(controlName));
  }

  errorFor(controlName: string): string | undefined {
    return this.formErrorService.firstError(this.form.get(controlName));
  }

  handleSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.authService.verifyTwoStep({
      code: this.form.value.code,
      email: this.email,
      password: this.password,
    }).subscribe({
      next: (response) => {
        this.notificationService.success(this.t('notification.otp.verifiedTitle'));
        this.form.reset({code: ''});
        this.verified.emit(response);
      },
      error: (err) => {
        const message = this.getErrorMessage(err, this.t('notification.otp.verifyFailedFallback'));
        this.notificationService.error(this.t('notification.otp.verifyFailedTitle'), message);
      },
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
}
