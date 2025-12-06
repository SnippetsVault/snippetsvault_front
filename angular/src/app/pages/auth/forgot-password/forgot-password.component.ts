import {AfterViewInit, ChangeDetectorRef, Component, TemplateRef, ViewChild} from '@angular/core';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {AsyncPipe, CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {FormLayoutComponent} from '../../../layouts/form-layout/form-layout.component';
import {AuthService} from '../../../services/auth.service';
import {FormErrorService} from '../../../services/form-error.service';
import {RecaptchaService} from '../../../services/recaptcha.service';
import {FormSubmitStatus, ResponseService} from '../../../services/response.service';
import {AngularFormObject, FormField, FORM_ERROR_KEYS} from '../../../models/form.model';
import {Observable} from 'rxjs';

@Component({
  selector: 'app-forgot-password',
  imports: [
    CommonModule,
    AuthLayoutComponent,
    FormLayoutComponent,
    AsyncPipe,
    RouterModule,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  templateUrl: './forgot-password.component.html',
  styles: ``
})
export class ForgotPasswordComponent implements AfterViewInit {
  form: FormGroup;
  readonly formErrorKey = FORM_ERROR_KEYS.forgotPassword;
  formErrorMessage$: Observable<string | null>;
  formStatus$: Observable<FormSubmitStatus | null>;
  isSubmitting = false;
  private headerTemplate?: TemplateRef<unknown>;
  @ViewChild('forgotHeader', {static: true}) forgotHeaderTpl?: TemplateRef<unknown>;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private formErrorService: FormErrorService,
    private recaptchaService: RecaptchaService,
    private responseService: ResponseService,
    private cdr: ChangeDetectorRef,
  ) {
    this.formErrorMessage$ = this.responseService.formError$(this.formErrorKey);
    this.formStatus$ = this.responseService.formStatus$(this.formErrorKey);
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  ngAfterViewInit() {
    this.headerTemplate = this.forgotHeaderTpl ?? undefined;
    this.cdr.detectChanges();
  }

  get formObject(): AngularFormObject {
    return {
      fields: this.buildFields(),
      recaptcha: true,
      submit: {
        label: 'auth.forgotPassword.cta',
        labelLoading: 'auth.forgotPassword.submitting',
        icon: '',
        iconPosition: 'end',
        labelSuccess: 'auth.forgotPassword.cta',
        labelError: 'auth.forgotPassword.cta',
      },
      headerContent: this.headerTemplate,
    };
  }

  async onSubmit() {
    if (this.form.invalid || this.isSubmitting) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const captchaToken = await this.recaptchaService.execute('forgot_password').catch(() => null);
    if (!captchaToken) {
      this.isSubmitting = false;
      return;
    }

    this.responseService.clearFormError(this.formErrorKey);
    const sub = this.authService
      .requestPasswordReset(this.form.value.email, captchaToken, this.formErrorKey)
      .subscribe({
        next: () => {
          this.form.reset({email: ''});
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
    ];
  }
}
