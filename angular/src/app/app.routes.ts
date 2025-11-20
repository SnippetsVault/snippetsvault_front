import {Routes} from '@angular/router';
import {SignInComponent} from './pages/auth/sign-in/sign-in.component';
import {SignUpComponent} from './pages/auth/sign-up/sign-up.component';
import {ResetPasswordComponent} from './pages/auth/reset-password/reset-password.component';
import {TwoStepVerificationComponent} from './pages/auth/two-step-verification/two-step-verification.component';
import {DashboardComponent} from './pages/dashboard/dashboard.component';
import {DashboardLayoutComponent} from './layouts/dashboard-layout/dashboard-layout.component';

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
    path: 'reset-password',
    component: ResetPasswordComponent,
  },
  {
    path: 'two-step-verification',
    component: TwoStepVerificationComponent,
  },

  {
    path: 'dashboard',
    component: DashboardLayoutComponent,
    children: [
      {path: '', component: DashboardComponent},
    ],
  }
];
