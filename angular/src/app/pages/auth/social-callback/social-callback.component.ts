
import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {OtpFormComponent} from '../../../components/form/auth/otp-form/otp-form.component';
import {TokenStorageService} from '../../../services/token-storage.service';
import {SocialProvider} from '../../../services/auth.service';
import {TranslatePipe} from '../../../pipe/translate.pipe';

@Component({
  selector: 'app-social-callback',
  imports: [
    AuthLayoutComponent,
    OtpFormComponent,
    TranslatePipe,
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

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tokenStorage: TokenStorageService,
  ) {}

  ngOnInit(): void {
    const providerParam = this.route.snapshot.paramMap.get('provider');
    if (!providerParam || !this.isSupportedProvider(providerParam)) {
      this.handleError();
      return;
    }

    this.provider = providerParam;
    this.handleCallback();
  }

  handleOtpVerified(response: any) {
    this.clearStoredChallenge();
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
}
