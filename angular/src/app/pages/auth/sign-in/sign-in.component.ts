import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {AsyncPipe, NgClass} from '@angular/common';
import {Router, RouterModule} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {CheckboxComponent} from '../../../components/input/checkbox.component';
import {FormLayoutComponent} from '../../../layouts/form-layout/form-layout.component';
import {AuthService, SocialProvider} from '../../../services/auth.service';
import {TokenStorageService} from '../../../services/token-storage.service';
import {FormErrorService} from '../../../services/form-error.service';
import {RecaptchaService} from '../../../services/recaptcha.service';
import {FormSubmitStatus, ResponseService} from '../../../services/response.service';
import {FormObject, FormField, FORM_ERROR_KEYS} from '../../../models/form.model';
import {Observable} from 'rxjs';
import {NgOtpInputComponent, NgOtpInputModule} from 'ng-otp-input';
import {LabelComponent} from '../../../components/label/label.component';
import {InputFieldComponent} from '../../../components/input/input-field.component';
import {OtpController, OtpMode, OtpService} from '../../../services/otp.service';

@Component({
  selector: 'app-sign-in',
  imports: [
    AuthLayoutComponent,
    AsyncPipe,
    RouterModule,
    ReactiveFormsModule,
    TranslatePipe,
    CheckboxComponent,
    FormLayoutComponent,
    NgOtpInputModule,
    LabelComponent,
    InputFieldComponent,
    NgClass,
  ],
  templateUrl: './sign-in.component.html',
  styles: ``
})
export class SignInComponent implements AfterViewInit {
  form: FormGroup;
  twoFactorRequired = false;
  twoFactorProvider = '';
  lastCredentials: {email: string; password: string; remember: boolean} | null = null;
  formErrorKey = FORM_ERROR_KEYS.signIn;
  formErrorMessage$: Observable<string | null>;
  formStatus$: Observable<FormSubmitStatus | null>;
  isSubmitting = false;
  isResendingCode = false;
  private signInHeaderTemplate?: TemplateRef<unknown>;
  private signInFooterTemplate?: TemplateRef<unknown>;
  private otpHandler: OtpController;
  private otpHeaderTemplate?: TemplateRef<unknown>;

  @ViewChild('signInFormHeader', {static: true}) signInFormHeaderTpl?: TemplateRef<unknown>;
  @ViewChild('signInFormFooter', {static: true}) signInFormFooterTpl?: TemplateRef<unknown>;
  @ViewChild('otpFormHeader') set otpFormHeaderTpl(ref: TemplateRef<unknown> | undefined) {
    if (ref) {
      this.otpHeaderTemplate = ref;
      this.cdr.detectChanges();
    }
  }
  @ViewChild(NgOtpInputComponent) set otpInput(component: NgOtpInputComponent | undefined) {
    this.otpHandler.setOtpInput(component);
  }

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private tokenStorage: TokenStorageService,
    private router: Router,
    private formErrorService: FormErrorService,
    private recaptchaService: RecaptchaService,
    private responseService: ResponseService,
    private cdr: ChangeDetectorRef,
    private otpService: OtpService,
  ) {
    this.otpHandler = this.otpService.createController(
      {
        recaptchaAction: 'signin',
        preparePayload: (payload) => this.prepareOtpPayload(payload),
        sendRequest: (payload) => this.authService.verifyTwoStep(payload, FORM_ERROR_KEYS.twoStepVerification),
        handleVerified: (response) => this.handleAuthSuccess(response),
      },
    );
    this.formErrorMessage$ = this.responseService.formError$(this.formErrorKey);
    this.formStatus$ = this.responseService.formStatus$(this.formErrorKey);
    this.form = this.fb.group({
      email: ['', [Validators.required, this.formErrorService.strictEmail()]],
      password: ['', [Validators.required]],
      remember: [false],
    });
  }

  ngAfterViewInit() {
    this.signInHeaderTemplate = this.signInFormHeaderTpl ?? undefined;
    this.signInFooterTemplate = this.signInFormFooterTpl ?? undefined;
    this.cdr.detectChanges();
  }

  get formObject(): FormObject {
    return {
      fields: this.buildFields(),
      recaptcha: true,
      submit: {
        label: 'auth.signin.cta',
        labelLoading: 'auth.signin.submitting',
        labelSuccess: 'auth.signin.cta',
        labelError: 'auth.signin.cta',
        icon: '',
        iconPosition: 'end',
      },
      headerContent: this.signInHeaderTemplate,
      footerContent: this.signInFooterTemplate,
    };
  }

  get socialLinks() {
    return {
      google: this.getSocialRoute('google'),
      github: this.getSocialRoute('github'),
      gitlab: this.getSocialRoute('gitlab'),
    };
  }

  get otpFormObject(): FormObject {
    const label = this.otpMode === 'backup'
      ? 'auth.twoStepVerification.verifyBackupCta'
      : 'auth.twoStepVerification.verifyCta';

    return {
      fields: [],
      recaptcha: false,
      submit: {
        label,
        labelLoading: 'auth.twoStepVerification.submitting',
        labelSuccess: label,
        labelError: label,
        icon: '',
        iconPosition: 'end',
      },
      headerContent: this.otpHeaderTemplate,
      resetOnError: true,
    };
  }

  async onSignIn() {
    if (this.form.invalid || this.isSubmitting) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const captchaToken = await this.recaptchaService.execute('signin').catch(() => null);
    if (!captchaToken) {
      this.isSubmitting = false;
      return;
    }

    const creds = {
      email: this.form.value.email,
      password: this.form.value.password,
      remember: this.form.get('remember')?.value ?? false,
    };
    this.responseService.clearFormError(this.formErrorKey);
    const sub = this.authService
      .signIn({...creds, recaptchaToken: captchaToken}, this.formErrorKey)
      .subscribe({
        next: (response: any) => {
          if (response?.two_factor_required) {
            this.twoFactorRequired = true;
            this.twoFactorProvider = response.provider || '';
            this.lastCredentials = creds;
            return;
          }
          this.handleAuthSuccess(response);
        },
        error: () => {},
      });

    sub.add(() => {
      this.isSubmitting = false;
    });
  }

  private handleAuthSuccess(response: any) {
    const accessToken = response?.token || response?.access_token;
    const refreshToken = response?.refresh_token;
    const cameFromOtp = this.twoFactorRequired;

    if (!accessToken || !refreshToken) return;

    this.tokenStorage.setTokens(accessToken, refreshToken);
    this.resetFormFields();

    if (!cameFromOtp) {
      this.twoFactorRequired = false;
      this.twoFactorProvider = '';
      this.lastCredentials = null;
    }

    this.router.navigateByUrl('/dashboard').catch(() => {
      if (!cameFromOtp) return;
      this.twoFactorRequired = true;
    });
  }

  private resetFormFields() {
    this.form.reset({
      email: '',
      password: '',
      remember: false,
    });
  }

  private getSocialRoute(provider: SocialProvider): string {
    return `/oauth/connect/${provider}`;
  }

  hasError(controlName: string): boolean {
    return this.formErrorService.shouldShowError(this.form.get(controlName));
  }

  errorFor(controlName: string): string | undefined {
    return this.formErrorService.firstError(this.form.get(controlName));
  }

  get otpForm(): FormGroup {
    return this.otpHandler.otpForm;
  }

  get otpMode(): OtpMode {
    return this.otpHandler.otpMode;
  }

  get otpErrorMessage$(): Observable<string | null> {
    return this.otpHandler.otpErrorMessage$;
  }

  get otpStatus$(): Observable<FormSubmitStatus | null> {
    return this.otpHandler.otpStatus$;
  }

  get otpIsSubmitting(): boolean {
    return this.otpHandler.otpIsSubmitting;
  }

  get otpConfig() {
    return this.otpHandler.otpConfig;
  }

  switchOtpMode(mode: OtpMode) {
    this.otpHandler.switchOtpMode(mode);
  }

  onOtpChange(value: string) {
    this.otpHandler.onOtpChange(value);
  }

  otpHasError(controlName: string): boolean {
    return this.otpHandler.otpHasError(controlName);
  }

  otpErrorFor(controlName: string): string | undefined {
    return this.otpHandler.otpErrorFor(controlName);
  }

  handleOtpSubmit() {
    return this.otpHandler.handleOtpSubmit();
  }

  async resendCode() {
    if (this.isResendingCode || this.twoFactorProvider !== 'email' || !this.lastCredentials) {
      return;
    }

    this.isResendingCode = true;
    const captchaToken = await this.recaptchaService.execute('signin').catch(() => null);
    if (!captchaToken) {
      this.isResendingCode = false;
      return;
    }

    this.responseService.clearFormError(this.otpHandler.otpFormErrorKey);
    this.authService.resendTwoFactorCode({
      provider: 'email',
      email: this.lastCredentials.email,
      recaptchaToken: captchaToken,
    }).subscribe({
      next: (response) => {
        this.responseService.notifySuccess(response);
      },
      error: (error) => {
        this.responseService.notifyError(error);
      },
    }).add(() => {
      this.isResendingCode = false;
    });
  }

  private prepareOtpPayload(payload: any): boolean {
    if (!this.lastCredentials) {
      return false;
    }
    payload.email = this.lastCredentials.email;
    payload.password = this.lastCredentials.password;
    payload.remember = this.lastCredentials.remember;
    return true;
  }

  private buildFields(): FormField[] {
    return [
      {
        label: 'auth.form.email',
        name: 'email',
        placeholder: 'auth.form.placeholder.emailExample',
        type: 'email',
        required: true,
        value: this.form.get('email')?.value || '',
        valueChange: (value) => this.form.get('email')?.setValue(value),
        classes: 'space-y-1',
        inputClasses: 'form-input',
        error: this.hasError('email'),
        hint: this.errorFor('email'),
      },
      {
        label: 'auth.form.password',
        name: 'password',
        placeholder: 'auth.form.placeholder.password',
        type: 'password',
        required: true,
        value: this.form.get('password')?.value || '',
        valueChange: (value) => this.form.get('password')?.setValue(value),
        classes: 'space-y-1',
        inputClasses: 'form-input',
        error: this.hasError('password'),
        hint: this.errorFor('password'),
        allowPasswordToggle: true,
      },
    ];
  }
}
