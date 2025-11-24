import {CommonModule} from '@angular/common';
import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {TokenStorageService} from '../../../services/token-storage.service';

@Component({
  selector: 'app-social-callback',
  imports: [
    CommonModule,
    AuthLayoutComponent,
  ],
  templateUrl: './social-callback.component.html',
  styles: ``
})
export class SocialCallbackComponent implements OnInit {
  status: 'working' | 'error' = 'working';
  provider = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tokenStorage: TokenStorageService,
  ) {}

  ngOnInit(): void {
    this.provider = this.route.snapshot.paramMap.get('provider') || '';
    this.handleCallback();
  }

  private handleCallback() {
    const hashString = typeof window !== 'undefined' ? window.location.hash : '';
    const queryString = typeof window !== 'undefined' ? window.location.search : '';

    const hashParams = new URLSearchParams(hashString.replace(/^#/, ''));
    const queryParams = new URLSearchParams(queryString.replace(/^\?/, ''));

    const token = hashParams.get('token') || queryParams.get('token');
    const refreshToken = hashParams.get('refresh_token') || queryParams.get('refresh_token');

    if (token && refreshToken) {
      this.clearUrlTokens();
      this.tokenStorage.setTokens(token, refreshToken);
      this.router.navigateByUrl('/dashboard').catch(() => {
        this.status = 'error';
      });
      return;
    }

    this.status = 'error';
    setTimeout(() => this.router.navigateByUrl('/signin'), 120000000);
  }

  private clearUrlTokens() {
    if (typeof window === 'undefined') {
      return;
    }

    const cleanUrl = window.location.pathname + window.location.search;
    window.history.replaceState({}, document.title, cleanUrl);
  }
}
