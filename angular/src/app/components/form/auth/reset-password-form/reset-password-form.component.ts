import {Component, Input} from '@angular/core';
import {AsyncPipe, NgClass} from '@angular/common';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router, RouterModule} from '@angular/router';
import {LabelComponent} from '../../label/label.component';
import {InputFieldComponent} from '../../input/input-field.component';
import {AuthService} from '../../../../services/auth.service';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {FormErrorService} from '../../../../services/form-error.service';
import {RecaptchaService} from '../../../../services/recaptcha.service';
import {LoadingService} from '../../../../services/loading.service';
import {FormSubmitStatus, ResponseService} from '../../../../services/response.service';
import {FORM_ERROR_KEYS} from '../../../../models/form-layout.models';
import {Observable} from 'rxjs';
import {ButtonComponent} from '../../../button/button.component';

@Component({
  selector: 'app-reset-password-form',
  imports: [
    AsyncPipe,
    RouterModule,
    ReactiveFormsModule,
    LabelComponent,
    InputFieldComponent,
    TranslatePipe,
    NgClass,
    ButtonComponent
  ],
  templateUrl: './reset-password-form.component.html',
  styles: ``
})
export class ResetPasswordFormComponent {
  @Input() token: string | null = null;

  showPassword = false;
  showConfirmPassword = false;
  form: FormGroup;
  readonly formErrorKey = FORM_ERROR_KEYS.resetPassword;
  formErrorMessage$: Observable<string | null>;
  formStatus$: Observable<FormSubmitStatus | null>;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private formErrorService: FormErrorService,
    private recaptchaService: RecaptchaService,
    private loadingService: LoadingService,
    private responseService: ResponseService,
    private router: Router,
  ) {
    this.formErrorMessage$ = this.responseService.formError$(this.formErrorKey);
    this.formStatus$ = this.responseService.formStatus$(this.formErrorKey);
    this.form = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8), this.formErrorService.passwordRequirements()]],
      confirmPassword: ['', [Validators.required, Validators.minLength(8)]],
    }, {validators: this.formErrorService.matchFields('password', 'confirmPassword')});
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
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
    this.loadingService.start();
    const captchaToken = await this.recaptchaService.execute('reset_password').catch(() => null);
    if (!captchaToken) {
      this.loadingService.stop();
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
      next: (response) => {
        this.form.reset({
          password: '',
          confirmPassword: '',
        });
        this.showPassword = false;
        this.showConfirmPassword = false;
        this.router.navigate(['/signin']);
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
}
