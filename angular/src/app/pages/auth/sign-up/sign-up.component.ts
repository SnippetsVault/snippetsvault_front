import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {AsyncPipe, CommonModule, NgClass} from '@angular/common';
import {RouterModule} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {FormLayoutComponent} from '../../../layouts/form-layout/form-layout.component';
import {AuthService, SocialProvider} from '../../../services/auth.service';
import {TranslationService} from '../../../services/translation.service';
import {FormErrorService} from '../../../services/form-error.service';
import {RecaptchaService} from '../../../services/recaptcha.service';
import {FormSubmitStatus, ResponseService} from '../../../services/response.service';
import {AngularFormObject, FormField, FORM_ERROR_KEYS} from '../../../models/form.model';
import {Observable} from 'rxjs';

@Component({
  selector: 'app-sign-up',
  imports: [
    CommonModule,
    AuthLayoutComponent,
    AsyncPipe,
    RouterModule,
    ReactiveFormsModule,
    TranslatePipe,
    FormLayoutComponent,
    NgClass,
  ],
  templateUrl: './sign-up.component.html',
  styles: ``
})
export class SignUpComponent implements AfterViewInit {
  emailSent = false;
  submittedEmail = '';
  form: FormGroup;
  readonly formErrorKey = FORM_ERROR_KEYS.signUp;
  formErrorMessage$: Observable<string | null>;
  formStatus$: Observable<FormSubmitStatus | null>;
  isSubmitting = false;
  private headerTemplate?: TemplateRef<unknown>;
  private footerTemplate?: TemplateRef<unknown>;

  @ViewChild('signupHeader', {static: true}) signupHeaderTpl?: TemplateRef<unknown>;
  @ViewChild('signupFooter', {static: true}) signupFooterTpl?: TemplateRef<unknown>;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private translationService: TranslationService,
    private formErrorService: FormErrorService,
    private recaptchaService: RecaptchaService,
    private responseService: ResponseService,
    private cdr: ChangeDetectorRef,
  ) {
    this.formErrorMessage$ = this.responseService.formError$(this.formErrorKey);
    this.formStatus$ = this.responseService.formStatus$(this.formErrorKey);
    this.form = this.fb.group({
      firstName: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/)]],
      lastName: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), this.formErrorService.passwordRequirements()]],
      confirmPassword: ['', [Validators.required, Validators.minLength(8)]],
      acceptTerms: [false, Validators.requiredTrue],
    }, {validators: this.formErrorService.matchFields('password', 'confirmPassword')});
  }

  ngAfterViewInit() {
    this.headerTemplate = this.signupHeaderTpl ?? undefined;
    this.footerTemplate = this.signupFooterTpl ?? undefined;
    this.cdr.detectChanges();
  }

  get formObject(): AngularFormObject {
    return {
      fields: this.buildFields(),
      recaptcha: true,
      submit: {
        label: 'auth.signup.cta',
        labelLoading: 'auth.signup.submitting',
        icon: '',
        iconPosition: 'end',
        labelSuccess: 'auth.signup.cta',
        labelError: 'auth.signup.cta',
      },
      headerContent: this.headerTemplate,
      footerContent: this.footerTemplate,
    };
  }

  get passwordRuleStates() {
    const password = this.form.get('password')?.value || '';
    const confirmPassword = this.form.get('confirmPassword')?.value || '';
    return [
      {
        label: 'auth.password.rules.length',
        valid: password.length >= 8,
      },
      {
        label: 'auth.password.rules.uppercase',
        valid: /[A-Z]/.test(password),
      },
      {
        label: 'auth.password.rules.number',
        valid: /\d/.test(password),
      },
      {
        label: 'auth.password.rules.special',
        valid: /[^A-Za-z0-9]/.test(password),
      },
      {
        label: 'auth.password.rules.match',
        valid: !!password && password === confirmPassword,
      },
    ];
  }

  get socialLinks() {
    return {
      google: this.getSocialRoute('google'),
      github: this.getSocialRoute('github'),
      gitlab: this.getSocialRoute('gitlab'),
    };
  }

  async onSignUp() {
    if (this.form.invalid || this.isSubmitting) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const captchaToken = await this.recaptchaService.execute('signup').catch(() => null);
    if (!captchaToken) {
      this.isSubmitting = false;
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

    this.responseService.clearFormError(this.formErrorKey);
    const sub = this.authService.signUp(payload, this.formErrorKey).subscribe({
      next: () => {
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
      },
      error: () => {},
    });

    sub.add(() => {
      this.isSubmitting = false;
    });
  }

  hasError(controlName: string): boolean {
    return this.formErrorService.shouldShowError(this.form.get(controlName));
  }

  errorFor(controlName: string): string | undefined {
    return this.formErrorService.firstError(this.form.get(controlName));
  }

  private getSocialRoute(provider: SocialProvider): string {
    return `/oauth/connect/${provider}`;
  }

  private buildFields(): FormField[] {
    return [
      {
        label: 'auth.form.placeholder.firstName',
        name: 'firstName',
        placeholder: 'auth.form.placeholder.firstName',
        type: 'text',
        required: true,
        value: this.form.get('firstName')?.value || '',
        valueChange: (value) => this.form.get('firstName')?.setValue(value),
        classes: 'space-y-1',
        inputClasses: 'form-input',
        error: this.hasError('firstName'),
        hint: this.errorFor('firstName'),
      },
      {
        label: 'auth.form.placeholder.lastName',
        name: 'lastName',
        placeholder: 'auth.form.placeholder.lastName',
        type: 'text',
        required: true,
        value: this.form.get('lastName')?.value || '',
        valueChange: (value) => this.form.get('lastName')?.setValue(value),
        classes: 'space-y-1',
        inputClasses: 'form-input',
        error: this.hasError('lastName'),
        hint: this.errorFor('lastName'),
      },
      {
        label: 'auth.form.email',
        name: 'email',
        placeholder: 'auth.form.placeholder.email',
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
      {
        label: 'auth.form.placeholder.confirmPassword',
        name: 'confirmPassword',
        placeholder: 'auth.form.placeholder.confirmPassword',
        type: 'password',
        required: true,
        value: this.form.get('confirmPassword')?.value || '',
        valueChange: (value) => this.form.get('confirmPassword')?.setValue(value),
        classes: 'space-y-1',
        inputClasses: 'form-input',
        error: this.hasError('confirmPassword'),
        hint: this.errorFor('confirmPassword'),
        allowPasswordToggle: true,
      },
      {
        label: 'auth.signup.terms',
        name: 'acceptTerms',
        placeholder: '',
        type: 'checkbox',
        required: true,
        value: this.form.get('acceptTerms')?.value || false,
        valueChange: (value) => this.form.get('acceptTerms')?.setValue(!!value),
        classes: 'space-y-1',
        inputClasses: '',
        error: this.hasError('acceptTerms'),
        hint: this.errorFor('acceptTerms'),
      },
    ];
  }
}
