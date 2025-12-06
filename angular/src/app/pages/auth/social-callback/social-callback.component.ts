import {
  Component,
  OnInit,
  ViewChild,
} from '@angular/core';
import {ActivatedRoute, Router, RouterModule} from '@angular/router';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {TokenStorageService} from '../../../services/token-storage.service';
import {SocialProvider, AuthService} from '../../../services/auth.service';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {NgOtpInputComponent, NgOtpInputModule} from 'ng-otp-input';
import {LabelComponent} from '../../../components/label/label.component';
import {InputFieldComponent} from '../../../components/input/input-field.component';
import {ButtonComponent} from '../../../components/button/button.component';
import {FormBuilder, ReactiveFormsModule} from '@angular/forms';
import {FormErrorService} from '../../../services/form-error.service';
import {RecaptchaService} from '../../../services/recaptcha.service';
import {ResponseService} from '../../../services/response.service';
import {CommonModule, NgClass} from '@angular/common';
import {OtpFormHandler, OtpMode} from '../shared/otp-form.handler';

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
    ButtonComponent,
    ReactiveFormsModule,
    NgClass,
  ],
  templateUrl: './social-callback.component.html',
  styles: ``
})
export class SocialCallbackComponent implements OnInit {
  status: 'working' | 'error' = 'working';
  provider: SocialProvider | '' = '';
  twoFactorRequired = false;
  twoFactorProvider = '';
  challenge = '';
  private activeProvider: SocialProvider | '' = '';
  private otpHandler: OtpFormHandler;
  @ViewChild(NgOtpInputComponent) set otpInput(component: NgOtpInputComponent | undefined) {
    this.otpHandler.setOtpInput(component);
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tokenStorage: TokenStorageService,
    private authService: AuthService,
    fb: FormBuilder,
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

  private prepareOtpPayload(payload: any): boolean {
    if (!this.twoFactorRequired) {
      return false;
    }
    const provider = this.assertProvider(this.twoFactorProvider || this.provider);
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
    const payload = JSON.stringify({challenge, provider: providerType || ''});
    window.sessionStorage.setItem(this.getStorageKey(), payload);
  }

  private loadStoredChallenge(): {challenge: string; provider: string} | null {
    if (typeof window === 'undefined') return null;
    const raw = window.sessionStorage.getItem(this.getStorageKey());
    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.challenge === 'string') {
        return {challenge: parsed.challenge, provider: parsed.provider || ''};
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
