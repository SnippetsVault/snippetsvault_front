import {Inject, Injectable, PLATFORM_ID} from '@angular/core';
import {DOCUMENT, isPlatformBrowser} from '@angular/common';
import {environment} from '../../environments/environment';

declare global {
  interface Window {
    grecaptcha?: any;
  }
}

@Injectable({providedIn: 'root'})
export class RecaptchaService {
  private scriptLoadingPromise?: Promise<void>;

  constructor(
    @Inject(DOCUMENT) private document: Document,
    @Inject(PLATFORM_ID) private platformId: object
  ) {}

  async execute(action: string): Promise<string | null> {
    if (!isPlatformBrowser(this.platformId)) return null;

    try {
      await this.loadScript();
    } catch {
      return null;
    }

    if (!window.grecaptcha) return null;

    return new Promise((resolve) => {
      window.grecaptcha.ready(() => {
        window.grecaptcha
          .execute(environment.recaptchaSiteKey, {action})
          .then((token: string) => {
            this.hideBadge();
            resolve(token);
          })
          .catch(() => {
            this.hideBadge();
            resolve(null);
          });
      });
    });
  }

  private loadScript(): Promise<void> {
    if (window.grecaptcha) {
      return Promise.resolve();
    }

    if (this.scriptLoadingPromise) {
      return this.scriptLoadingPromise;
    }

    this.scriptLoadingPromise = new Promise((resolve, reject) => {
      const script = this.document.createElement('script');
      script.src = `https://www.google.com/recaptcha/api.js?render=${environment.recaptchaSiteKey}`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = (err) => reject(err);
      this.document.head.appendChild(script);
    });

    return this.scriptLoadingPromise;
  }

  private hideBadge() {
    if (!isPlatformBrowser(this.platformId)) return;

    const badge = this.document.querySelector('.grecaptcha-badge') as HTMLElement | null;
    if (badge) badge.style.display = 'none';
  }
}
