import {Routes} from '@angular/router';
import {authGuard} from './guards/auth.guard';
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
import {VaultListComponent} from './pages/dashboard/vault/vault-list/vault-list.component';
import {TeamListComponent} from './pages/dashboard/team/team-list/team-list.component';
import {ItemListComponent} from './pages/dashboard/item/item-list/item-list.component';
import {VaultDetailComponent} from './pages/dashboard/vault/vault-detail/vault-detail.component';
import {TeamDetailComponent} from './pages/dashboard/team/team-detail/team-detail.component';
import {ItemDetailComponent} from './pages/dashboard/item/item-detail/item-detail.component';

export const routes: Routes = [
  {path: 'signin', component: SignInComponent},
  {path: 'signup', component: SignUpComponent},
  {path: 'forgot-password', component: ForgotPasswordComponent},
  {path: 'reset-password/:token', component: ResetPasswordComponent},
  {path: 'create-password/:token', component: CreatePasswordComponent},
  {path: 'confirm-email/:token', component: ConfirmEmailComponent},
  {path: 'oauth/callback/:provider', component: SocialCallbackComponent},
  {path: 'oauth/connect/:provider', component: SocialConnectComponent},
  {
    path: 'dashboard',
    component: DashboardLayoutComponent,
    canActivate: [authGuard],
    children: [
      {path: '', component: DashboardComponent},
      {path: 'account', component: AccountComponent},
      {path: 'vaults', component: VaultListComponent},
      {path: 'vaults/:id', component: VaultDetailComponent},
      {path: 'teams', component: TeamListComponent},
      {
        path: 'teams/:id',
        children: [
          {path: '', redirectTo: 'overview', pathMatch: 'full'},
          {path: 'overview', component: TeamDetailComponent},
          {path: 'vaults', component: VaultListComponent},
          {
            path: 'vaults/:id',
            children: [
              {path: '', component: VaultDetailComponent},
              {path: 'items', component: ItemListComponent},
              {path: 'items/:id', component: ItemDetailComponent},
            ]
          },
          {path: 'members', component: TeamDetailComponent},
          {path: 'audit', component: TeamDetailComponent},
          {path: 'settings', component: TeamDetailComponent}
        ]
      },
      {path: 'items', component: ItemListComponent},
      {path: 'items/:id', component: ItemDetailComponent},
    ],
  },

  {path: '', redirectTo: '/dashboard', pathMatch: 'full'}
];
