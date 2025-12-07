import {AfterViewInit, Component, TemplateRef, ViewChild} from '@angular/core';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {ReactiveFormsModule} from '@angular/forms';
import {RouterModule} from '@angular/router';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {NgOtpInputComponent, NgOtpInputModule} from 'ng-otp-input';
import {LabelComponent} from '../../../components/label/label.component';
import {InputFieldComponent} from '../../../components/input/input-field.component';
import {ButtonComponent} from '../../../components/button/button.component';
import {AuthService} from '../../../services/auth.service';
import {CommonModule, NgClass} from '@angular/common';
import {OtpController, OtpMode, OtpService} from '../../../services/otp.service';
import {FormLayoutComponent} from '../../../layouts/form-layout/form-layout.component';
import {AngularFormObject} from '../../../models/form.model';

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
    FormLayoutComponent,
  ],
  templateUrl: './two-step-verification.component.html',
  styles: ``
})
export class TwoStepVerificationComponent implements AfterViewInit {
  private otpHandler: OtpController;
  @ViewChild(NgOtpInputComponent) set otpInput(component: NgOtpInputComponent | undefined) {
    this.otpHandler.setOtpInput(component);
  }
  @ViewChild('otpFormHeader', {static: true}) otpFormHeaderTpl?: TemplateRef<unknown>;
  private otpHeaderTemplate?: TemplateRef<unknown>;

  constructor(
    private authService: AuthService,
    private otpService: OtpService,
  ) {
    this.otpHandler = this.otpService.createController(
      {
        preparePayload: () => true,
        sendRequest: (payload) => this.authService.verifyTwoStep(payload, this.otpHandler.otpFormErrorKey),
        handleVerified: () => {},
      },
    );
  }

  ngAfterViewInit() {
    this.otpHeaderTemplate = this.otpFormHeaderTpl ?? undefined;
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

  get otpFormObject(): AngularFormObject {
    const label = this.otpMode === 'backup'
      ? 'auth.twoStepVerification.verifyBackupCta'
      : 'auth.twoStepVerification.verifyCta';

    return {
      fields: [],
      recaptcha: false,
      submit: {
        label,
        labelLoading: 'auth.twoStepVerification.submitting',
        labelSuccess: label,
        labelError: label,
        icon: '',
        iconPosition: 'end',
      },
      headerContent: this.otpHeaderTemplate,
      resetOnError: true,
    };
  }

  get otpSubmitDisabled(): boolean {
    const controlName = this.otpMode === 'backup' ? 'backup_code' : 'code';
    return this.otpForm.get(controlName)?.invalid ?? false;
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
