import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Observable, finalize, tap} from 'rxjs';
import QRCode from 'qrcode';
import {AccountService} from '../../../services/account.service';
import {UserAccount} from '../../../models/user-account.model';
import {environment} from '../../../../environments/environment';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {TranslationService} from '../../../services/translation.service';
import {TwoFactorApiService} from '../../../services/two-factor-api.service';
import {ModalComponent} from '../../../components/modal/modal.component';
import {NgOtpInputConfig, NgOtpInputModule} from 'ng-otp-input';
import {LabelComponent} from '../../../components/form/label/label.component';
import {InputFieldComponent} from '../../../components/form/input/input-field.component';
import {BackupCodePdfService} from '../../../services/backup-code-pdf.service';

@Component({
  selector: 'app-account',
  templateUrl: './account.component.html',
  standalone: true,
  imports: [CommonModule, TranslatePipe, ReactiveFormsModule, ModalComponent, NgOtpInputModule, LabelComponent, InputFieldComponent],
})
export class AccountComponent {
  account$: Observable<UserAccount>;
  currentAccount?: UserAccount;
  emailForm: FormGroup;
  googleForm: FormGroup;
  disableForm: FormGroup;
  backupCodes: string[] = [];
  googleSetup?: {secret: string; provisioningUri: string; qrDataUrl?: string};
  emailStep: 'idle' | 'code' = 'idle';
  googleStep: 'idle' | 'confirm' = 'idle';
  disableStep: 'idle' | 'email_code' | 'google_code' = 'idle';
  loadingAction = '';
  isTwoFactorModalOpen = false;
  isDisableModalOpen = false;
  selectedMethod: 'email' | 'google' | '' = '';
  codeInputConfig: NgOtpInputConfig = {
    length: 6,
    inputClass: "dark:bg-dark-900 otp-input !h-[60px] !w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-center text-xl !font-semibold text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-white/60 dark:focus:border-brand-800"
  };

  constructor(private accountService: AccountService,
              private twoFactorApi: TwoFactorApiService,
              private backupCodePdfService: BackupCodePdfService,
              private fb: FormBuilder,
              private i18n: TranslationService) {
    this.account$ = this.accountService.loadAccount().pipe(
      tap((account) => this.currentAccount = account)
    );
    this.emailForm = this.fb.group({
      code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    });
    this.googleForm = this.fb.group({
      code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    });
    this.disableForm = this.fb.group({
      password: ['', [Validators.required]],
      code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    });
  }

  avatarUrl(account: UserAccount): string {
    const avatar = account?.avatar;
    if (!avatar) {
      return '/images/user/owner.png';
    }

    const isAbsolute = avatar.startsWith('http://') || avatar.startsWith('https://');
    return isAbsolute ? avatar : `${environment.backendBaseUrl}${avatar}`;
  }

  providerLabel(provider: string): string {
    const normalized = provider?.toLowerCase() ?? '';
    if (normalized === 'google') {
      return 'Google';
    }
    if (normalized === 'github') {
      return 'GitHub';
    }
    if (normalized === 'gitlab') {
      return 'GitLab';
    }
    if (normalized === 'local') {
      return 'Email / Password';
    }
    return provider || '—';
  }

  badgeClass(enabled = false): string {
    return enabled
      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-100'
      : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300';
  }

  openTwoFactorModal() {
    this.isTwoFactorModalOpen = true;
  }

  closeTwoFactorModal() {
    this.isTwoFactorModalOpen = false;
    this.selectedMethod = '';
    this.emailStep = 'idle';
    this.googleStep = 'idle';
    this.emailForm.reset({code: ''});
    this.googleForm.reset({code: ''});
    this.googleSetup = undefined;
    this.backupCodes = [];
  }

  selectMethod(method: 'email' | 'google') {
    if (method === 'email') {
      this.resetGoogleFlow();
      this.selectedMethod = 'email';
      this.startEmailSetup();
    }
    if (method === 'google') {
      this.resetEmailFlow();
      this.selectedMethod = 'google';
      this.startGoogleSetup();
    }
  }

  startEmailSetup() {
    this.loadingAction = 'email';
    this.twoFactorApi.prepareEmail().pipe(
      finalize(() => this.loadingAction = '')
    ).subscribe({
      next: () => {
        this.emailStep = 'code';
        this.backupCodes = [];
      },
      error: () => {},
    });
  }

  confirmEmailSetup() {
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      return;
    }
    const code = (this.emailForm.value.code || '').toString().replace(/\s+/g, '');
    this.loadingAction = 'email';
    this.twoFactorApi.confirmEmail(code).pipe(
      finalize(() => this.loadingAction = '')
    ).subscribe({
      next: (response) => {
        this.backupCodes = response?.backup_codes ?? [];
        this.emailStep = 'idle';
        this.googleStep = 'idle';
        this.googleSetup = undefined;
        this.emailForm.reset({code: ''});
        this.refreshAccount();
      },
      error: () => {},
    });
  }

  startGoogleSetup() {
    this.loadingAction = 'google';
    this.twoFactorApi.prepareGoogle().pipe(
      finalize(() => this.loadingAction = '')
    ).subscribe({
      next: (response) => {
        this.googleStep = 'confirm';
        this.googleForm.reset({code: ''});
        this.googleSetup = {
          secret: response.secret,
          provisioningUri: response.provisioning_uri,
          qrDataUrl: '',
        };
        QRCode.toDataURL(response.provisioning_uri, {margin: 1, width: 220})
          .then((dataUrl: string) => {
            if (this.googleSetup) {
              this.googleSetup.qrDataUrl = dataUrl;
            }
          })
          .catch(() => {});
        this.backupCodes = [];
      },
      error: () => {},
    });
  }

  confirmGoogleSetup() {
    if (this.googleForm.invalid) {
      this.googleForm.markAllAsTouched();
      return;
    }
    const code = (this.googleForm.value.code || '').toString().replace(/\s+/g, '');
    this.loadingAction = 'google';
    this.twoFactorApi.confirmGoogle(code).pipe(
      finalize(() => this.loadingAction = '')
    ).subscribe({
      next: (response) => {
        this.backupCodes = response?.backup_codes ?? [];
        this.googleStep = 'idle';
        this.googleForm.reset({code: ''});
        this.refreshAccount();
      },
      error: () => {},
    });
  }

  renewBackupCodes() {
    this.loadingAction = 'backup';
    this.twoFactorApi.renewBackupCodes().pipe(
      finalize(() => this.loadingAction = '')
    ).subscribe({
      next: (response) => {
        this.backupCodes = response?.backup_codes ?? [];
        this.refreshAccount();
      },
      error: () => {},
    });
  }

  startDisableFlow() {
    this.isDisableModalOpen = true;
    this.disableStep = 'idle';
    this.disableForm.reset({password: '', code: ''});
  }

  confirmDisable() {
    if (this.disableStep === 'idle') {
      if (this.disableForm.get('password')?.invalid) {
        this.disableForm.get('password')?.markAsTouched();
        return;
      }
      this.loadingAction = 'disable';
      this.twoFactorApi.requestDisable(this.disableForm.value.password).pipe(
        finalize(() => this.loadingAction = '')
      ).subscribe({
        next: (response) => {
          if (response?.message === 'auth.2fa.disable.disabled') {
            this.onTwoFactorDisabled();
            this.isDisableModalOpen = false;
            return;
          }
          if (response?.message === 'auth.2fa.disable.google.required') {
            this.disableStep = 'google_code';
            this.disableForm.get('code')?.reset('');
            return;
          }
          if (response?.message === 'auth.2fa.disable.email.code.sent') {
            this.disableStep = 'email_code';
            this.disableForm.get('code')?.reset('');
          }
        },
        error: () => {},
      });
      return;
    }
    if (this.disableForm.get('code')?.invalid) {
      this.disableForm.get('code')?.markAsTouched();
      return;
    }
    const code = (this.disableForm.value.code || '').toString().replace(/\s+/g, '');
    this.loadingAction = 'disable';
    this.twoFactorApi.confirmDisable(code).pipe(
      finalize(() => this.loadingAction = '')
    ).subscribe({
      next: (response) => {
        if (response?.message === 'auth.2fa.disable.disabled') {
            this.onTwoFactorDisabled();
            this.isDisableModalOpen = false;
            return;
          }
        this.disableForm.get('code')?.reset('');
      },
      error: () => {},
    });
  }

  resetDisableFlow() {
    this.disableStep = 'idle';
    this.disableForm.reset({password: '', code: ''});
    this.isDisableModalOpen = false;
  }

  onOtpChange(form: FormGroup, control: string, value: string) {
    form.get(control)?.setValue(value);
  }

  private resetEmailFlow() {
    this.emailStep = 'idle';
    this.emailForm.reset({code: ''});
    this.backupCodes = [];
  }

  private resetGoogleFlow() {
    this.googleStep = 'idle';
    this.googleForm.reset({code: ''});
    this.googleSetup = undefined;
    this.backupCodes = [];
  }

  hasTwoFactorEnabled(): boolean {
    return !!this.currentAccount?.twoFactor?.enabled;
  }

  canRenewBackup(): boolean {
    return !!this.currentAccount?.twoFactor?.enabled;
  }

  private refreshAccount() {
    this.account$ = this.accountService.loadAccount(true).pipe(
      tap((account) => this.currentAccount = account)
    );
  }

  private onTwoFactorDisabled() {
    this.backupCodes = [];
    this.googleSetup = undefined;
    this.emailStep = 'idle';
    this.googleStep = 'idle';
    this.disableStep = 'idle';
    this.disableForm.reset({password: '', code: ''});
    this.refreshAccount();
  }

  downloadBackupCodes() {
    if (!this.backupCodes.length) {
      return;
    }

    this.backupCodePdfService.download(this.backupCodes);
  }
}
