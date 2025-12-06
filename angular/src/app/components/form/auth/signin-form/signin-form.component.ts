
import {AfterViewInit, ChangeDetectorRef, Component, TemplateRef, ViewChild} from '@angular/core';
import {AsyncPipe} from '@angular/common';
import {CheckboxComponent} from '../../input/checkbox.component';
import {RouterModule} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService, SocialProvider} from '../../../../services/auth.service';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {OtpFormComponent} from '../otp-form/otp-form.component';
import {TokenStorageService} from '../../../../services/token-storage.service';
import {Router} from '@angular/router';
import {FormErrorService} from '../../../../services/form-error.service';
import {RecaptchaService} from '../../../../services/recaptcha.service';
import {LoadingService} from '../../../../services/loading.service';
import {FormSubmitStatus, ResponseService} from '../../../../services/response.service';
import {FORM_ERROR_KEYS} from '../../../../models/form-layout.models';
import {Observable} from 'rxjs';
import {FormLayoutComponent} from '../../../../layouts/form-layout/form-layout.component';
import {AngularFormObject, FormField} from '../../../../models/form-layout.models';

@Component({
  selector: 'app-signin-form',
  imports: [
    AsyncPipe,
    CheckboxComponent,
    RouterModule,
    ReactiveFormsModule,
    TranslatePipe,
    OtpFormComponent,
    FormLayoutComponent,
  ],
  templateUrl: './signin-form.component.html',
  styles: ``
})
export class SigninFormComponent implements AfterViewInit {
  form: FormGroup;
  twoFactorRequired = false;
  twoFactorProvider = '';
  lastCredentials: {email: string; password: string} | null = null;
  readonly formErrorKey = FORM_ERROR_KEYS.signIn;
  formErrorMessage$: Observable<string | null>;
  formStatus$: Observable<FormSubmitStatus | null>;
  isSubmitting = false;
  private headerTemplate?: TemplateRef<unknown>;
  private footerTemplate?: TemplateRef<unknown>;

  @ViewChild('signinHeader', {static: true}) signinHeaderTpl?: TemplateRef<unknown>;
  @ViewChild('signinFooter', {static: true}) signinFooterTpl?: TemplateRef<unknown>;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private tokenStorage: TokenStorageService,
    private router: Router,
    private formErrorService: FormErrorService,
    private recaptchaService: RecaptchaService,
    private loadingService: LoadingService,
    private responseService: ResponseService,
    private cdr: ChangeDetectorRef,
  ) {
    this.formErrorMessage$ = this.responseService.formError$(this.formErrorKey);
    this.formStatus$ = this.responseService.formStatus$(this.formErrorKey);
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
      remember: [false],
    });
  }

  ngAfterViewInit() {
    this.headerTemplate = this.signinHeaderTpl ?? undefined;
    this.footerTemplate = this.signinFooterTpl ?? undefined;
    this.cdr.detectChanges();
  }

  get formObject(): AngularFormObject {
    return {
      fields: this.buildFields(),
      recaptcha: true,
      submit: {
        label: 'auth.signin.cta',
        labelLoading: 'auth.signin.submitting',
        icon: '',
        iconPosition: 'end',
        labelSuccess: 'auth.signin.cta',
        labelError: 'auth.signin.cta',
      },
      headerContent: this.headerTemplate,
      footerContent: this.footerTemplate,
    };
  }

  get socialLinks() {
    return {
      google: this.getSocialRoute('google'),
      github: this.getSocialRoute('github'),
      gitlab: this.getSocialRoute('gitlab'),
    };
  }

  async onSignIn() {
    if (this.form.invalid || this.isSubmitting) {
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

    const creds = {email: this.form.value.email, password: this.form.value.password};
    this.responseService.clearFormError(this.formErrorKey);
    const sub = this.authService
      .signIn({...creds, remember: this.form.value.remember, recaptchaToken: captchaToken}, this.formErrorKey)
      .subscribe({
      next: (response: any) => {
        if (response?.two_factor_required) {
          this.twoFactorRequired = true;
          this.twoFactorProvider = response.provider || '';
          this.lastCredentials = creds;
          this.resetFormFields();
          return;
        }
        this.handleAuthSuccess(response);
      },
      error: () => {},
    });

    sub.add(() => {
      this.loadingService.stop();
      this.isSubmitting = false;
    });
  }

  handleOtpVerified(response: any) {
    this.handleAuthSuccess(response);
  }

  private handleAuthSuccess(response: any) {
    const accessToken = response?.token || response?.access_token;
    const refreshToken = response?.refresh_token;
    const cameFromOtp = this.twoFactorRequired;

    if (!accessToken || !refreshToken) return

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
