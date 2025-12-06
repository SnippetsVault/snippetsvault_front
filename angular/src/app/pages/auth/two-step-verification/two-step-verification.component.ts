import {Component, ViewChild} from '@angular/core';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {ReactiveFormsModule} from '@angular/forms';
import {RouterModule} from '@angular/router';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {NgOtpInputComponent, NgOtpInputModule} from 'ng-otp-input';
import {LabelComponent} from '../../../components/label/label.component';
import {InputFieldComponent} from '../../../components/input/input-field.component';
import {ButtonComponent} from '../../../components/button/button.component';
import {AuthService} from '../../../services/auth.service';
import {FormErrorService} from '../../../services/form-error.service';
import {RecaptchaService} from '../../../services/recaptcha.service';
import {ResponseService} from '../../../services/response.service';
import {FormBuilder} from '@angular/forms';
import {CommonModule, NgClass} from '@angular/common';
import {OtpFormHandler, OtpMode} from '../shared/otp-form.handler';

@Component({
  selector: 'app-two-step-verification',
  imports: [
    CommonModule,
    AuthLayoutComponent,
    ReactiveFormsModule,
    RouterModule,
    TranslatePipe,
    NgOtpInputModule,
    LabelComponent,
    InputFieldComponent,
    ButtonComponent,
    NgClass,
  ],
  templateUrl: './two-step-verification.component.html',
  styles: ``
})
export class TwoStepVerificationComponent {
  private otpHandler: OtpFormHandler;
  @ViewChild(NgOtpInputComponent) set otpInput(component: NgOtpInputComponent | undefined) {
    this.otpHandler.setOtpInput(component);
  }

  constructor(
    fb: FormBuilder,
    authService: AuthService,
    formErrorService: FormErrorService,
    recaptchaService: RecaptchaService,
    responseService: ResponseService,
  ) {
    this.otpHandler = new OtpFormHandler(
      {
        fb,
        formErrorService,
        recaptchaService,
        responseService,
      },
      {
        preparePayload: () => true,
        sendRequest: (payload) => authService.verifyTwoStep(payload, this.otpHandler.otpFormErrorKey),
        handleVerified: () => {},
      },
    );
  }

  get otpForm() {
    return this.otpHandler.otpForm;
  }

  get otpMode(): OtpMode {
    return this.otpHandler.otpMode;
  }

  get otpErrorMessage$() {
    return this.otpHandler.otpErrorMessage$;
  }

  get otpStatus$() {
    return this.otpHandler.otpStatus$;
  }

  get otpIsSubmitting() {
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

  otpHasError(controlName: string) {
    return this.otpHandler.otpHasError(controlName);
  }

  otpErrorFor(controlName: string) {
    return this.otpHandler.otpErrorFor(controlName);
  }

  handleOtpSubmit() {
    return this.otpHandler.handleOtpSubmit();
  }
}
