import {Component} from '@angular/core';
import {AsyncPipe} from '@angular/common';
import {LabelComponent} from '../../label/label.component';
import {InputFieldComponent} from '../../input/input-field.component';
import {RouterModule} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService} from '../../../../services/auth.service';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {FormErrorService} from '../../../../services/form-error.service';
import {RecaptchaService} from '../../../../services/recaptcha.service';
import {LoadingService} from '../../../../services/loading.service';
import {ResponseService} from '../../../../services/response.service';
import {FORM_ERROR_KEYS} from '../../../../models/form-error-keys';
import {Observable} from 'rxjs';

@Component({
  selector: 'app-forgot-password-form',
  imports: [
    AsyncPipe,
    LabelComponent,
    InputFieldComponent,
    RouterModule,
    ReactiveFormsModule,
    TranslatePipe
],
  templateUrl: './forgot-password-form.component.html',
  styles: ``
})
export class ForgotPasswordFormComponent {

  form: FormGroup;
  readonly formErrorKey = FORM_ERROR_KEYS.forgotPassword;
  formErrorMessage$: Observable<string | null>;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private formErrorService: FormErrorService,
    private recaptchaService: RecaptchaService,
    private loadingService: LoadingService,
    private responseService: ResponseService,
  ) {
    this.formErrorMessage$ = this.responseService.formError$(this.formErrorKey);
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loadingService.start();
    const captchaToken = await this.recaptchaService.execute('forgot_password').catch(() => null);
    if (!captchaToken) {
      this.loadingService.stop();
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
    });
  }

  hasError(controlName: string): boolean {
    return this.formErrorService.shouldShowError(this.form.get(controlName));
  }

  errorFor(controlName: string): string | undefined {
    return this.formErrorService.firstError(this.form.get(controlName));
  }
}
