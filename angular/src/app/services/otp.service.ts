import {Injectable} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {NgOtpInputComponent, NgOtpInputConfig} from 'ng-otp-input';
import {Observable} from 'rxjs';
import {FormErrorService} from './form-error.service';
import {RecaptchaService} from './recaptcha.service';
import {FormSubmitStatus, ResponseService} from './response.service';
import {FORM_ERROR_KEYS} from '../models/form.model';
import {CustomValidators} from '../validators/custom-validators';

export type OtpMode = 'code' | 'backup';

export interface OtpControllerCallbacks {
  recaptchaAction?: string;
  preparePayload(payload: any): boolean;
  sendRequest(payload: any): Observable<any>;
  handleVerified(response: any): void;
}

@Injectable({providedIn: 'root'})
export class OtpService {
  constructor(
    private fb: FormBuilder,
    private formErrorService: FormErrorService,
    private recaptchaService: RecaptchaService,
    private responseService: ResponseService,
  ) {}

  createController(callbacks: OtpControllerCallbacks): OtpController {
    return new OtpController(
      {
        fb: this.fb,
        formErrorService: this.formErrorService,
        recaptchaService: this.recaptchaService,
        responseService: this.responseService,
      },
      callbacks,
    );
  }
}

export class OtpController {
  readonly otpFormErrorKey = FORM_ERROR_KEYS.twoStepVerification;
  otpForm: FormGroup;
  otpMode: OtpMode = 'code';
  otpErrorMessage$: Observable<string | null>;
  otpStatus$: Observable<FormSubmitStatus | null>;
  otpIsSubmitting = false;
  otpConfig: NgOtpInputConfig = {
    length: 6,
    inputClass:
      'dark:bg-dark-900 otp-input !w-full rounded-lg border border-gray-300 bg-transparent px-2 py-2 text-center text-lg !font-semibold text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-white/60 dark:focus:border-brand-800 !h-[40px] md:!h-[60px] md:px-4 md:py-2.5 md:text-xl'
  };
  private otpInput?: NgOtpInputComponent;

  constructor(
    private deps: {
      fb: FormBuilder;
      formErrorService: FormErrorService;
      recaptchaService: RecaptchaService;
      responseService: ResponseService;
    },
    private callbacks: OtpControllerCallbacks,
  ) {
    this.otpForm = this.deps.fb.group({
      code: ['', [CustomValidators.required, Validators.minLength(6)]],
      backup_code: ['', []],
    });
    this.otpErrorMessage$ = this.deps.responseService.formError$(this.otpFormErrorKey);
    this.otpStatus$ = this.deps.responseService.formStatus$(this.otpFormErrorKey);
  }

  setOtpInput(component?: NgOtpInputComponent) {
    this.otpInput = component;
  }

  onOtpChange(value: string) {
    this.otpForm.get('code')?.setValue((value || '').toString().replace(/\s+/g, ''));
  }

  otpHasError(controlName: string): boolean {
    return this.deps.formErrorService.shouldShowError(this.otpForm.get(controlName));
  }

  otpErrorFor(controlName: string): string | undefined {
    return this.deps.formErrorService.firstError(this.otpForm.get(controlName));
  }

  switchOtpMode(mode: OtpMode) {
    this.otpMode = mode;
    if (mode === 'backup') {
      this.otpForm.get('backup_code')?.setValidators([CustomValidators.required, Validators.minLength(6)]);
      this.otpForm.get('code')?.clearValidators();
      this.otpForm.get('code')?.reset('');
    } else {
      this.otpForm.get('code')?.setValidators([CustomValidators.required, Validators.minLength(6)]);
      this.otpForm.get('backup_code')?.clearValidators();
      this.otpForm.get('backup_code')?.reset('');
    }
    this.otpForm.get('code')?.updateValueAndValidity();
    this.otpForm.get('backup_code')?.updateValueAndValidity();
  }

  async handleOtpSubmit() {
    const controlName = this.otpMode === 'backup' ? 'backup_code' : 'code';
    if (this.otpForm.get(controlName)?.invalid || this.otpIsSubmitting) {
      this.otpForm.markAllAsTouched();
      return;
    }

    this.otpIsSubmitting = true;
    const captchaToken = await this.deps.recaptchaService.execute(this.otpRecaptchaAction()).catch(() => null);
    if (!captchaToken) {
      this.otpIsSubmitting = false;
      return;
    }

    const payload: any = {recaptchaToken: captchaToken};
    if (!this.callbacks.preparePayload(payload)) {
      this.otpIsSubmitting = false;
      return;
    }

    if (this.otpMode === 'backup') {
      payload.backup_code = (this.otpForm.value.backup_code || '').toString().toUpperCase().replace(/\s+/g, '');
      this.otpForm.get('backup_code')?.reset('');
    } else {
      payload.code = (this.otpForm.value.code || '').toString().replace(/\s+/g, '');
      this.otpForm.get('code')?.reset('');
    }

    this.deps.responseService.clearFormError(this.otpFormErrorKey);
    this.callbacks.sendRequest(payload).subscribe({
      next: (response) => this.callbacks.handleVerified(response),
      error: () => {},
    }).add(() => {
      this.resetOtpFields();
      this.otpIsSubmitting = false;
    });
  }

  private otpRecaptchaAction(): string {
    return this.callbacks.recaptchaAction || 'signin';
  }

  private resetOtpFields() {
    this.otpForm.get('code')?.reset('');
    this.otpForm.get('backup_code')?.reset('');
    this.otpInput?.setValue('');
  }
}
