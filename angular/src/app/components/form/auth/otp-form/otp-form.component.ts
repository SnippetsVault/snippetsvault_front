import {CommonModule, AsyncPipe} from '@angular/common';
import {Component, EventEmitter, Input, Output, ViewChild} from '@angular/core';
import {RouterModule} from '@angular/router';
import {NgOtpInputComponent, NgOtpInputConfig, NgOtpInputModule} from 'ng-otp-input';
import {LabelComponent} from '../../label/label.component';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService, SocialProvider} from '../../../../services/auth.service';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {FormErrorService} from '../../../../services/form-error.service';
import {InputFieldComponent} from '../../input/input-field.component';
import {RecaptchaService} from '../../../../services/recaptcha.service';
import {LoadingService} from '../../../../services/loading.service';
import {FormSubmitStatus, ResponseService} from '../../../../services/response.service';
import {FORM_ERROR_KEYS} from '../../../../models/form-layout.models';
import {Observable} from 'rxjs';
import {ButtonComponent} from '../../../button/button.component';

@Component({
  selector: 'app-otp-form',
  imports: [
    CommonModule,
    AsyncPipe,
    RouterModule,
    ReactiveFormsModule,
    LabelComponent,
    NgOtpInputModule,
    TranslatePipe,
    InputFieldComponent,
    ButtonComponent
  ],
  templateUrl: './otp-form.component.html',
  styles: ``
})
export class OtpFormComponent {
  @Input() email = '';
  @Input() password = '';
  @Input() provider = '';
  @Input() context: 'credentials' | 'social' = 'credentials';
  @Input() oauthProvider: SocialProvider | '' = '';
  @Input() challenge = '';
  @Output() verified = new EventEmitter<unknown>();
  @ViewChild(NgOtpInputComponent) otpInput?: NgOtpInputComponent;

  form: FormGroup;
  mode: 'code' | 'backup' = 'code';
  readonly formErrorKey = FORM_ERROR_KEYS.twoStepVerification;
  formErrorMessage$: Observable<string | null>;
  formStatus$: Observable<FormSubmitStatus | null>;
  isSubmitting = false;

  config: NgOtpInputConfig = {
    length: 6,
    inputClass: "dark:bg-dark-900 otp-input !h-[60px] !w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-center text-xl !font-semibold text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-white/60 dark:focus:border-brand-800"
  };

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private formErrorService: FormErrorService,
    private recaptchaService: RecaptchaService,
    private loadingService: LoadingService,
    private responseService: ResponseService,
  ) {
    this.formErrorMessage$ = this.responseService.formError$(this.formErrorKey);
    this.formStatus$ = this.responseService.formStatus$(this.formErrorKey);
    this.form = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(6)]],
      backup_code: ['', []],
    });
  }

  onOtpChange(event: string) {
    this.form.get('code')?.setValue((event || '').toString().replace(/\s+/g, ''));
  }

  hasError(controlName: string): boolean {
    return this.formErrorService.shouldShowError(this.form.get(controlName));
  }

  errorFor(controlName: string): string | undefined {
    return this.formErrorService.firstError(this.form.get(controlName));
  }

  async handleSubmit() {
    const controlName = this.mode === 'backup' ? 'backup_code' : 'code';
    if (this.form.get(controlName)?.invalid || this.isSubmitting) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.loadingService.start();
    const captchaToken = await this.recaptchaService.execute('signin').catch(() => null);
    if (!captchaToken) {
      this.loadingService.stop();
      this.isSubmitting = false;
      return;
    }

    const payload: any = {
      recaptchaToken: captchaToken,
    };

    if (this.context === 'credentials') {
      payload.email = this.email;
      payload.password = this.password;
    } else {
      payload.challenge = this.challenge;
    }

    if (this.mode === 'backup') {
      payload.backup_code = (this.form.value.backup_code || '').toString().toUpperCase().replace(/\s+/g, '');
      this.form.get('backup_code')?.reset('');
    } else {
      payload.code = (this.form.value.code || '').toString().replace(/\s+/g, '');
      this.form.get('code')?.reset('');
    }

    this.responseService.clearFormError(this.formErrorKey);
    let request$;
    if (this.context === 'credentials') {
      request$ = this.authService.verifyTwoStep(payload, this.formErrorKey);
    } else {
      if (!this.oauthProvider || !payload.challenge) {
        this.loadingService.stop();
        this.isSubmitting = false;
        return;
      }
      request$ = this.authService.verifyProviderTwoStep(this.oauthProvider, payload, this.formErrorKey);
    }

    const sub = request$.subscribe({
      next: (response) => {
        this.verified.emit(response);
      },
      error: () => {},
    });

    sub.add(() => {
      this.resetFields();
      this.loadingService.stop();
      this.isSubmitting = false;
    });
  }

  switchMode(mode: 'code' | 'backup') {
    this.mode = mode;
    if (mode === 'backup') {
      this.form.get('backup_code')?.setValidators([Validators.required, Validators.minLength(6)]);
      this.form.get('code')?.clearValidators();
      this.form.get('code')?.reset('');
    } else {
      this.form.get('code')?.setValidators([Validators.required, Validators.minLength(6)]);
      this.form.get('backup_code')?.clearValidators();
      this.form.get('backup_code')?.reset('');
    }
    this.form.get('code')?.updateValueAndValidity();
    this.form.get('backup_code')?.updateValueAndValidity();
  }

  private resetFields() {
    this.form.get('code')?.reset('');
    this.form.get('backup_code')?.reset('');
    this.otpInput?.setValue('');
  }
}
