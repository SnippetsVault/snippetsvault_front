import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { SignInComponent } from './pages/auth/sign-in/sign-in.component';
import { SignUpComponent } from './pages/auth/sign-up/sign-up.component';
import { ForgotPasswordComponent } from './pages/auth/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './pages/auth/reset-password/reset-password.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { DashboardLayoutComponent } from './layouts/dashboard-layout/dashboard-layout.component';
import { SocialCallbackComponent } from './pages/auth/social-callback/social-callback.component';
import { SocialConnectComponent } from './pages/auth/social-connect/social-connect.component';
import { ConfirmEmailComponent } from './pages/auth/confirm-email/confirm-email.component';
import { AccountComponent } from './pages/dashboard/account/account.component';
import { CreatePasswordComponent } from './pages/auth/create-password/create-password.component';
import { VaultListComponent } from './pages/dashboard/vault/vault-list/vault-list.component';
import { TeamListComponent } from './pages/dashboard/team/team-list/team-list.component';
import { ItemListComponent } from './pages/dashboard/item/item-list/item-list.component';
import { VaultDetailComponent } from './pages/dashboard/vault/vault-detail/vault-detail.component';
import { TeamDetailComponent } from './pages/dashboard/team/team-detail/team-detail.component';
import { ItemDetailComponent } from './pages/dashboard/item/item-detail/item-detail.component';
import { ActivityComponent } from './pages/dashboard/activity/activity.component';
import { TeamAuditComponent } from './pages/dashboard/team/team-audit/team-audit.component';
import { ArchiveComponent } from './pages/dashboard/archive/archive.component';
import { DeletedComponent } from './pages/dashboard/deleted/deleted.component';
import { TeamMembersComponent } from './pages/dashboard/team/team-members/team-members.component';
import { TeamSettingsComponent } from './pages/dashboard/team/team-settings/team-settings.component';
import { TeamVaultsComponent } from './pages/dashboard/team/team-vaults/team-vaults.component';
import { PricingComponent } from './pages/pricing/pricing.component';
import { PaymentSuccessComponent } from './pages/payment/payment-success/payment-success.component';
import { PaymentErrorComponent } from './pages/payment/payment-error/payment-error.component';
import { PlanUpdatedComponent } from './pages/payment/plan-updated/plan-updated.component';

export const routes: Routes = [
  { path: 'pricing', component: PricingComponent, data: { titleKey: 'general.titles.pricing' } },
  { path: 'payment/success', component: PaymentSuccessComponent, data: { titleKey: 'general.titles.paymentSuccess' } },
  { path: 'payment/error', component: PaymentErrorComponent, data: { titleKey: 'general.titles.paymentError' } },
  { path: 'payment/updated', component: PlanUpdatedComponent, data: { titleKey: 'general.titles.planUpdated' } },
  { path: 'signin', component: SignInComponent, data: { titleKey: 'general.titles.signin' } },
  { path: 'signup', component: SignUpComponent, data: { titleKey: 'general.titles.signup' } },
  { path: 'forgot-password', component: ForgotPasswordComponent, data: { titleKey: 'general.titles.forgotPassword' } },
  { path: 'reset-password/:token', component: ResetPasswordComponent, data: { titleKey: 'general.titles.resetPassword' } },
  { path: 'create-password/:token', component: CreatePasswordComponent, data: { titleKey: 'general.titles.createPassword' } },
  { path: 'confirm-email/:token', component: ConfirmEmailComponent, data: { titleKey: 'general.titles.confirmEmail' } },
  { path: 'oauth/callback/:provider', component: SocialCallbackComponent, data: { titleKey: 'general.titles.socialCallback' } },
  { path: 'oauth/connect/:provider', component: SocialConnectComponent, data: { titleKey: 'general.titles.socialCallback' } },
  {
    path: 'dashboard',
    component: DashboardLayoutComponent,
    canActivate: [authGuard],
    data: { titleKey: 'general.breadcrumb.dashboard' },
    children: [
      { path: '', component: DashboardComponent, data: { titleKey: 'general.breadcrumb.dashboard' } },
      { path: 'account', component: AccountComponent, data: { titleKey: 'general.breadcrumb.account' } },
      { path: 'vaults', component: VaultListComponent, data: { titleKey: 'general.breadcrumb.myVaults' } },
      { path: 'vaults/:id', component: VaultDetailComponent, data: { titleKey: 'general.breadcrumb.vaultDetail' } },
      { path: 'teams', component: TeamListComponent, data: { titleKey: 'general.breadcrumb.teams' } },
      { path: 'activity', component: ActivityComponent, data: { titleKey: 'general.breadcrumb.recentActivity' } },
      { path: 'archived', component: ArchiveComponent, data: { titleKey: 'general.breadcrumb.archived' } },
      { path: 'deleted', component: DeletedComponent, data: { titleKey: 'general.breadcrumb.deleted' } },
      {
        path: 'teams/:id',
        data: { titleKey: 'general.breadcrumb.teamDetail' },
        children: [
          { path: '', redirectTo: 'overview', pathMatch: 'full' },
          { path: 'overview', component: TeamDetailComponent, data: { titleKey: 'general.breadcrumb.overview' } },
          { path: 'vaults', component: TeamVaultsComponent, data: { titleKey: 'general.breadcrumb.sharedVaults' } },
          {
            path: 'vaults/:id',
            data: { titleKey: 'general.breadcrumb.vaultDetail' },
            children: [
              { path: '', component: VaultDetailComponent, data: { titleKey: 'general.breadcrumb.overview' } },
              { path: 'items', component: ItemListComponent, data: { titleKey: 'general.breadcrumb.items' } },
              { path: 'items/:id', component: ItemDetailComponent, data: { titleKey: 'general.breadcrumb.itemDetail' } },
            ]
          },
          { path: 'members', component: TeamMembersComponent, data: { titleKey: 'general.breadcrumb.members' } },
          { path: 'audit', component: TeamAuditComponent, data: { titleKey: 'general.breadcrumb.audit' } },
          { path: 'settings', component: TeamSettingsComponent, data: { titleKey: 'general.breadcrumb.settings' } },
        ]
      },
      { path: 'items', component: ItemListComponent, data: { titleKey: 'general.breadcrumb.items' } },
      { path: 'items/:id', component: ItemDetailComponent, data: { titleKey: 'general.breadcrumb.itemDetail' } },
      { path: '**', redirectTo: '' }
    ],
  },

  { path: '', redirectTo: '/dashboard', pathMatch: 'full' }
];
