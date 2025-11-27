import {CommonModule} from '@angular/common';
import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router, RouterModule} from '@angular/router';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {AuthService, SocialProvider} from '../../../services/auth.service';

@Component({
  selector: 'app-social-connect',
  imports: [
    CommonModule,
    RouterModule,
    AuthLayoutComponent,
  ],
  templateUrl: './social-connect.component.html',
  styles: ``
})
export class SocialConnectComponent implements OnInit {
  status: 'working' | 'error' = 'working';
  provider: SocialProvider | '' = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    const providerParam = this.route.snapshot.paramMap.get('provider');

    if (!providerParam || !this.isSupportedProvider(providerParam)) {
      this.handleError();
      return;
    }

    this.provider = providerParam;
    this.redirectToProvider(providerParam);
  }

  private redirectToProvider(provider: SocialProvider) {
    if (typeof window === 'undefined') {
      this.handleError();
      return;
    }

    const callbackUrl = `${window.location.origin}/oauth/callback/${provider}`;
    const redirectUrl = this.authService.socialConnectUrl(provider, callbackUrl);

    window.location.href = redirectUrl;
  }

  private handleError() {
    this.status = 'error';
    setTimeout(() => this.router.navigateByUrl('/signin').catch(() => {}), 3000);
  }

  private isSupportedProvider(value: string): value is SocialProvider {
    return value === 'google' || value === 'github' || value === 'gitlab';
  }
}
