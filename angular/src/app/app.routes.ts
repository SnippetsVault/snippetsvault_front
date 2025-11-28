import {Routes} from '@angular/router';
import {SignInComponent} from './pages/auth/sign-in/sign-in.component';
import {SignUpComponent} from './pages/auth/sign-up/sign-up.component';
import {ForgotPasswordComponent} from './pages/auth/forgot-password/forgot-password.component';
import {ResetPasswordComponent} from './pages/auth/reset-password/reset-password.component';
import {DashboardComponent} from './pages/dashboard/dashboard.component';
import {DashboardLayoutComponent} from './layouts/dashboard-layout/dashboard-layout.component';
import {SocialCallbackComponent} from './pages/auth/social-callback/social-callback.component';
import {SocialConnectComponent} from './pages/auth/social-connect/social-connect.component';
import {ConfirmEmailComponent} from './pages/auth/confirm-email/confirm-email.component';
import {AccountComponent} from './pages/dashboard/account/account.component';
import {CreatePasswordComponent} from './pages/auth/create-password/create-password.component';
import {authGuard} from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'signin',
    component: SignInComponent,
  },
  {
    path: 'signup',
    component: SignUpComponent,
  },
  {
    path: 'forgot-password',
    component: ForgotPasswordComponent,
  },
  {
    path: 'reset-password/:token',
    component: ResetPasswordComponent,
  },
  {
    path: 'create-password/:token',
    component: CreatePasswordComponent,
  },
  {
    path: 'confirm-email/:token',
    component: ConfirmEmailComponent,
  },
  {
    path: 'oauth/callback/:provider',
    component: SocialCallbackComponent,
  },
  {
    path: 'oauth/connect/:provider',
    component: SocialConnectComponent,
  },

  {
    path: 'dashboard',
    component: DashboardLayoutComponent,
    canActivate: [authGuard],
    children: [
      {path: '', component: DashboardComponent},
      {path: 'account', component: AccountComponent},
    ],
  },

  { path: '', redirectTo: '/dashboard', pathMatch: 'full'}
];
