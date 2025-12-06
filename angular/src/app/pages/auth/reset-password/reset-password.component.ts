import {AfterViewInit, ChangeDetectorRef, Component, TemplateRef, ViewChild} from '@angular/core';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {ActivatedRoute, Router, RouterModule} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AsyncPipe, CommonModule, NgClass} from '@angular/common';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {FormLayoutComponent} from '../../../layouts/form-layout/form-layout.component';
import {AuthService} from '../../../services/auth.service';
import {FormErrorService} from '../../../services/form-error.service';
import {RecaptchaService} from '../../../services/recaptcha.service';
import {FormSubmitStatus, ResponseService} from '../../../services/response.service';
import {AngularFormObject, FormField, FORM_ERROR_KEYS} from '../../../models/form.model';
import {Observable} from 'rxjs';

@Component({
  selector: 'app-reset-password',
  imports: [
    CommonModule,
    AuthLayoutComponent,
    FormLayoutComponent,
    AsyncPipe,
    RouterModule,
    ReactiveFormsModule,
    TranslatePipe,
    NgClass,
  ],
  templateUrl: './reset-password.component.html',
  styles: ``
})
export class ResetPasswordComponent implements AfterViewInit {
  readonly token: string | null;
  form: FormGroup;
  readonly formErrorKey = FORM_ERROR_KEYS.resetPassword;
  formErrorMessage$: Observable<string | null>;
  formStatus$: Observable<FormSubmitStatus | null>;
  isSubmitting = false;
  private headerTemplate?: TemplateRef<unknown>;
  private footerTemplate?: TemplateRef<unknown>;

  @ViewChild('resetHeader', {static: true}) resetHeaderTpl?: TemplateRef<unknown>;
  @ViewChild('resetFooter', {static: true}) resetFooterTpl?: TemplateRef<unknown>;

  constructor(
    route: ActivatedRoute,
    private fb: FormBuilder,
    private authService: AuthService,
    private formErrorService: FormErrorService,
    private recaptchaService: RecaptchaService,
    private responseService: ResponseService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {
    this.token = route.snapshot.paramMap.get('token');
    this.formErrorMessage$ = this.responseService.formError$(this.formErrorKey);
    this.formStatus$ = this.responseService.formStatus$(this.formErrorKey);
    this.form = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8), this.formErrorService.passwordRequirements()]],
      confirmPassword: ['', [Validators.required, Validators.minLength(8)]],
    }, {validators: this.formErrorService.matchFields('password', 'confirmPassword')});
  }

  ngAfterViewInit() {
    this.headerTemplate = this.resetHeaderTpl ?? undefined;
    this.footerTemplate = this.resetFooterTpl ?? undefined;
    this.cdr.detectChanges();
  }

  get formObject(): AngularFormObject {
    return {
      fields: this.buildFields(),
      recaptcha: true,
      submit: {
        label: 'auth.resetPassword.cta',
        labelLoading: 'auth.resetPassword.submitting',
        icon: '',
        iconPosition: 'end',
        labelSuccess: 'auth.resetPassword.cta',
        labelError: 'auth.resetPassword.cta',
      },
      headerContent: this.headerTemplate,
      footerContent: this.footerTemplate,
    };
  }

  get passwordRuleStates() {
    const password = this.form.get('password')?.value || '';
    const confirmPassword = this.form.get('confirmPassword')?.value || '';
    return [
      {label: 'auth.password.rules.length', valid: password.length >= 8},
      {label: 'auth.password.rules.uppercase', valid: /[A-Z]/.test(password)},
      {label: 'auth.password.rules.number', valid: /\d/.test(password)},
      {label: 'auth.password.rules.special', valid: /[^A-Za-z0-9]/.test(password)},
      {label: 'auth.password.rules.match', valid: !!password && password === confirmPassword},
    ];
  }

  async onSubmit() {
    if (!this.token) {
      console.error('Reset token is missing');
      return;
    }

    if (this.form.invalid || this.isSubmitting) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const captchaToken = await this.recaptchaService.execute('reset_password').catch(() => null);
    if (!captchaToken) {
      this.isSubmitting = false;
      return;
    }

    const payload = {
      password: this.form.value.password,
      passwordConfirmation: this.form.value.confirmPassword,
      recaptchaToken: captchaToken,
    };

    this.responseService.clearFormError(this.formErrorKey);
    const sub = this.authService.resetPassword(this.token, payload, this.formErrorKey).subscribe({
      next: () => {
        this.form.reset({
          password: '',
          confirmPassword: '',
        });
        this.router.navigate(['/signin']);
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

  private buildFields(): FormField[] {
    return [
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
    ];
  }
}
