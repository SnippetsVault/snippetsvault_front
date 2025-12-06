
import {Component} from '@angular/core';
import {AsyncPipe, NgClass} from '@angular/common';
import {LabelComponent} from '../../label/label.component';
import {CheckboxComponent} from '../../input/checkbox.component';
import {InputFieldComponent} from '../../input/input-field.component';
import {RouterModule} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService, SocialProvider} from '../../../../services/auth.service';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {TranslationService} from '../../../../services/translation.service';
import {FormErrorService} from '../../../../services/form-error.service';
import {RecaptchaService} from '../../../../services/recaptcha.service';
import {LoadingService} from '../../../../services/loading.service';
import {FormSubmitStatus, ResponseService} from '../../../../services/response.service';
import {FORM_ERROR_KEYS} from '../../../../models/form-layout.models';
import {Observable} from 'rxjs';
import {ButtonComponent} from '../../../button/button.component';

@Component({
  selector: 'app-signup-form',
  imports: [
    AsyncPipe,
    LabelComponent,
    CheckboxComponent,
    InputFieldComponent,
    RouterModule,
    ReactiveFormsModule,
    TranslatePipe,
    NgClass,
    ButtonComponent
  ],
  templateUrl: './signup-form.component.html',
  styles: ``
})
export class SignupFormComponent {

  showPassword = false;
  emailSent = false;
  submittedEmail = '';
  form: FormGroup;
  readonly formErrorKey = FORM_ERROR_KEYS.signUp;
  formErrorMessage$: Observable<string | null>;
  formStatus$: Observable<FormSubmitStatus | null>;
  isSubmitting = false;
  get socialLinks() {
    return {
      google: this.getSocialRoute('google'),
      github: this.getSocialRoute('github'),
      gitlab: this.getSocialRoute('gitlab'),
    };
  }

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private translationService: TranslationService,
    private formErrorService: FormErrorService,
    private recaptchaService: RecaptchaService,
    private loadingService: LoadingService,
    private responseService: ResponseService,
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

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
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

  async onSignIn() {
    if (this.form.invalid || this.isSubmitting) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.loadingService.start();
    const captchaToken = await this.recaptchaService.execute('signup').catch(() => null);
    if (!captchaToken) {
      this.loadingService.stop();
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
        this.showPassword = false;
      },
      error: () => {},
    });

    sub.add(() => {
      this.loadingService.stop();
      this.isSubmitting = false;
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

  toggleAcceptTerms() {
    const control = this.form.get('acceptTerms');
    if (!control) return;
    control.setValue(!control.value);
  }
}
