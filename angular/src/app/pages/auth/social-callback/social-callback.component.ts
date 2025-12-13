import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import {ActivatedRoute, Router, RouterModule} from '@angular/router';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {TokenStorageService} from '../../../services/token-storage.service';
import {SocialProvider, AuthService} from '../../../services/auth.service';
import {RecaptchaService} from '../../../services/recaptcha.service';
import {ResponseService} from '../../../services/response.service';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {NgOtpInputComponent, NgOtpInputModule} from 'ng-otp-input';
import {LabelComponent} from '../../../components/label/label.component';
import {InputFieldComponent} from '../../../components/input/input-field.component';
import {ReactiveFormsModule} from '@angular/forms';
import {CommonModule, NgClass} from '@angular/common';
import {OtpController, OtpMode, OtpService} from '../../../services/otp.service';
import {FormLayoutComponent} from '../../../layouts/form-layout/form-layout.component';
import {FormObject} from '../../../models/form.model';

@Component({
  selector: 'app-social-callback',
  imports: [
    CommonModule,
    AuthLayoutComponent,
    RouterModule,
    TranslatePipe,
    NgOtpInputModule,
    LabelComponent,
    InputFieldComponent,
    ReactiveFormsModule,
    NgClass,
    FormLayoutComponent,
  ],
  templateUrl: './social-callback.component.html',
  styles: ``
})
export class SocialCallbackComponent implements OnInit, AfterViewInit {
  status: 'working' | 'error' = 'working';
  provider: SocialProvider | '' = '';
  twoFactorRequired = false;
  twoFactorProvider = '';
  challenge = '';
  isResendingCode = false;
  private activeProvider: SocialProvider | '' = '';
  private otpHandler: OtpController;
  private otpHeaderTemplate?: TemplateRef<unknown>;
  @ViewChild('otpFormHeader') set otpFormHeaderTpl(ref: TemplateRef<unknown> | undefined) {
    if (ref) {
      this.otpHeaderTemplate = ref;
      this.cdr.detectChanges();
    }
  }
  @ViewChild(NgOtpInputComponent) set otpInput(component: NgOtpInputComponent | undefined) {
    this.otpHandler.setOtpInput(component);
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tokenStorage: TokenStorageService,
    private authService: AuthService,
    private recaptchaService: RecaptchaService,
    private responseService: ResponseService,
    private otpService: OtpService,
    private cdr: ChangeDetectorRef,
  ) {
    this.otpHandler = this.otpService.createController(
      {
        preparePayload: (payload) => this.prepareOtpPayload(payload),
        sendRequest: (payload) => this.sendOtpRequest(payload),
        handleVerified: (response) => this.handleOtpVerified(response),
      },
    );
  }

  ngOnInit(): void {
    const providerParam = this.route.snapshot.paramMap.get('provider');
    if (!providerParam || !this.isSupportedProvider(providerParam)) {
      this.handleError();
      return;
    }

    this.provider = providerParam;
    this.handleCallback();
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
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

  get otpFormObject(): FormObject {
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

  async resendCode() {
    if (this.isResendingCode || this.twoFactorProvider !== 'email' || !this.twoFactorRequired || !this.challenge || !this.provider) {
      return;
    }

    this.isResendingCode = true;
    const captchaToken = await this.recaptchaService.execute('signin').catch(() => null);
    if (!captchaToken) {
      this.isResendingCode = false;
      return;
    }

    this.responseService.clearFormError(this.otpHandler.otpFormErrorKey);
    const payload: any = {
      provider: 'email',
      challenge: this.challenge,
      oauth_provider: this.provider,
      recaptchaToken: captchaToken,
    };
    this.authService.resendTwoFactorCode(payload).subscribe({
      next: (response) => {
        this.responseService.notifySuccess(response);
      },
      error: (error) => {
        this.responseService.notifyError(error);
      },
    }).add(() => {
      this.isResendingCode = false;
    });
  }

  private prepareOtpPayload(payload: any): boolean {
    if (!this.twoFactorRequired) {
      return false;
    }
    const provider = this.assertProvider(this.provider) || this.assertProvider(this.twoFactorProvider);
    if (!provider || !this.challenge) {
      return false;
    }
    payload.challenge = this.challenge;
    this.activeProvider = provider;
    return true;
  }

  private sendOtpRequest(payload: any) {
    const provider = this.activeProvider;
    return this.authService.verifyProviderTwoStep(provider as SocialProvider, payload, this.otpHandler.otpFormErrorKey);
  }

  private handleOtpVerified(response: any): void {
    this.activeProvider = '';
    this.handleAuthSuccess(response);
  }

  private handleCallback() {
    const hashString = typeof window !== 'undefined' ? window.location.hash : '';
    const queryString = typeof window !== 'undefined' ? window.location.search : '';

    const hashParams = new URLSearchParams(hashString.replace(/^#/, ''));
    const queryParams = new URLSearchParams(queryString.replace(/^\?/, ''));

    const token = this.extractParam(hashParams, queryParams, 'token');
    const refreshToken = this.extractParam(hashParams, queryParams, 'refresh_token');

    if (token && refreshToken) {
      this.clearUrlTokens();
      this.tokenStorage.setTokens(token, refreshToken);
      this.router.navigateByUrl('/dashboard').catch(() => {
        this.status = 'error';
      });
      return;
    }

    const twoFactorRequired = this.extractParam(hashParams, queryParams, 'two_factor_required');
    const challenge = this.extractParam(hashParams, queryParams, 'challenge');
    const providerType = this.extractParam(hashParams, queryParams, 'two_factor_provider') || '';

    if ((twoFactorRequired === '1' || twoFactorRequired === 'true') && challenge) {
      this.activateTwoFactorFlow(challenge, providerType);
      this.clearUrlTokens();
      return;
    }

    const storedChallenge = this.loadStoredChallenge();
    if (storedChallenge) {
      this.twoFactorRequired = true;
      this.challenge = storedChallenge.challenge;
      this.twoFactorProvider = storedChallenge.provider;
      this.status = 'working';
      if (storedChallenge.socialProvider) {
        this.provider = storedChallenge.socialProvider;
      }
      return;
    }

    this.handleError();
  }

  private extractParam(hashParams: URLSearchParams, queryParams: URLSearchParams, key: string): string | null {
    return hashParams.get(key) || queryParams.get(key);
  }

  private clearUrlTokens() {
    if (typeof window === 'undefined') {
      return;
    }

    const cleanUrl = window.location.pathname + window.location.search;
    window.history.replaceState({}, document.title, cleanUrl);
  }

  private activateTwoFactorFlow(challenge: string, providerType: string) {
    this.twoFactorRequired = true;
    this.challenge = challenge;
    this.twoFactorProvider = providerType || '';
    this.status = 'working';
    this.persistChallenge(challenge, providerType || '');
  }

  private handleAuthSuccess(response: any) {
    const token = response?.token || response?.access_token;
    const refreshToken = response?.refresh_token;

    if (!token || !refreshToken) {
      this.handleError();
      return;
    }

    this.clearStoredChallenge();
    this.tokenStorage.setTokens(token, refreshToken);
    this.clearUrlTokens();
    this.router.navigateByUrl('/dashboard').catch(() => {
      this.status = 'error';
    });
  }

  private handleError() {
    this.status = 'error';
    this.clearStoredChallenge();
    setTimeout(() => this.router.navigateByUrl('/signin').catch(() => {}), 3000);
  }

  private getStorageKey(): string {
    return this.provider ? `oauth_2fa_${this.provider}` : 'oauth_2fa';
  }

  private persistChallenge(challenge: string, providerType: string) {
    if (typeof window === 'undefined') return;
    const payload = JSON.stringify({
      challenge,
      provider: providerType || '',
      socialProvider: this.provider || '',
    });
    window.sessionStorage.setItem(this.getStorageKey(), payload);
  }

  private loadStoredChallenge(): {challenge: string; provider: string; socialProvider: SocialProvider | ''} | null {
    if (typeof window === 'undefined') return null;
    const raw = window.sessionStorage.getItem(this.getStorageKey());
    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.challenge === 'string') {
        const socialProvider = this.isSupportedProvider(parsed.socialProvider) ? parsed.socialProvider : '';
        return {
          challenge: parsed.challenge,
          provider: parsed.provider || '',
          socialProvider,
        };
      }
    } catch {
      return null;
    }

    return null;
  }

  private clearStoredChallenge() {
    if (typeof window === 'undefined') return;
    window.sessionStorage.removeItem(this.getStorageKey());
  }

  private isSupportedProvider(value: string): value is SocialProvider {
    return value === 'google' || value === 'github' || value === 'gitlab';
  }

  private assertProvider(value: string): SocialProvider | '' {
    if (value === 'google' || value === 'github' || value === 'gitlab') {
      return value;
    }
    return '';
  }
}
