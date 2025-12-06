import {AfterViewInit, ChangeDetectorRef, Component, TemplateRef, ViewChild} from '@angular/core';
import {AsyncPipe} from '@angular/common';
import {RouterModule} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService} from '../../../../services/auth.service';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {FormErrorService} from '../../../../services/form-error.service';
import {RecaptchaService} from '../../../../services/recaptcha.service';
import {LoadingService} from '../../../../services/loading.service';
import {FormSubmitStatus, ResponseService} from '../../../../services/response.service';
import {FORM_ERROR_KEYS} from '../../../../models/form-layout.models';
import {Observable} from 'rxjs';
import {FormLayoutComponent} from '../../../../layouts/form-layout/form-layout.component';
import {AngularFormObject, FormField} from '../../../../models/form-layout.models';

@Component({
  selector: 'app-forgot-password-form',
  imports: [
    AsyncPipe,
    RouterModule,
    ReactiveFormsModule,
    TranslatePipe,
    FormLayoutComponent
],
  templateUrl: './forgot-password-form.component.html',
  styles: ``
})
export class ForgotPasswordFormComponent implements AfterViewInit {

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
    private loadingService: LoadingService,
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
    this.loadingService.start();
    const captchaToken = await this.recaptchaService.execute('forgot_password').catch(() => null);
    if (!captchaToken) {
      this.loadingService.stop();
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
      this.loadingService.stop();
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
