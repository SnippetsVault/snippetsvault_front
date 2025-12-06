import {AfterViewInit, ChangeDetectorRef, Component, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute, Router, RouterModule} from '@angular/router';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AsyncPipe, CommonModule} from '@angular/common';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {FormLayoutComponent} from '../../../layouts/form-layout/form-layout.component';
import {AuthService} from '../../../services/auth.service';
import {FormErrorService} from '../../../services/form-error.service';
import {RecaptchaService} from '../../../services/recaptcha.service';
import {FormSubmitStatus, ResponseService} from '../../../services/response.service';
import {AngularFormObject, FormField, FORM_ERROR_KEYS} from '../../../models/form.model';
import {Observable} from 'rxjs';

@Component({
  selector: 'app-create-password',
  imports: [
    CommonModule,
    AuthLayoutComponent,
    FormLayoutComponent,
    AsyncPipe,
    RouterModule,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  templateUrl: './create-password.component.html',
  styles: ``
})
export class CreatePasswordComponent implements AfterViewInit {
  readonly token: string | null;
  form: FormGroup;
  readonly formErrorKey = FORM_ERROR_KEYS.createPassword;
  formErrorMessage$: Observable<string | null>;
  formStatus$: Observable<FormSubmitStatus | null>;
  isSubmitting = false;
  private headerTemplate?: TemplateRef<unknown>;

  @ViewChild('createPasswordHeader', {static: true}) createPasswordHeaderTpl?: TemplateRef<unknown>;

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
    this.headerTemplate = this.createPasswordHeaderTpl ?? undefined;
    this.cdr.detectChanges();
  }

  get formObject(): AngularFormObject {
    return {
      fields: this.buildFields(),
      recaptcha: true,
      submit: {
        label: 'auth.createPassword.cta',
        labelLoading: 'auth.createPassword.submitting',
        icon: '',
        iconPosition: 'end',
        labelSuccess: 'auth.createPassword.cta',
        labelError: 'auth.createPassword.cta',
      },
      headerContent: this.headerTemplate,
    };
  }

  async onSubmit() {
    if (!this.token) {
      console.error('Create token is missing');
      return;
    }

    if (this.form.invalid || this.isSubmitting) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const captchaToken = await this.recaptchaService.execute('create_password').catch(() => null);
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
    const sub = this.authService.createPassword(this.token, payload, this.formErrorKey).subscribe({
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
