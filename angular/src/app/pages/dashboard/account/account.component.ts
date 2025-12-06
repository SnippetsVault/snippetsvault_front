import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router} from '@angular/router';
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
import {ButtonComponent} from '../../../components/button/button.component';
import {BackupCodePdfService} from '../../../services/backup-code-pdf.service';
import {FormSubmitStatus, ResponseService} from '../../../services/response.service';
import {FORM_ERROR_KEYS} from '../../../models/form-layout.models';
import {TokenStorageService} from '../../../services/token-storage.service';
import {UserService} from '../../../services/user.service';

@Component({
  selector: 'app-account',
  templateUrl: './account.component.html',
  standalone: true,
  imports: [CommonModule, TranslatePipe, ReactiveFormsModule, ModalComponent, NgOtpInputModule, LabelComponent, InputFieldComponent, ButtonComponent],
})
export class AccountComponent {
  account$: Observable<UserAccount>;
  currentAccount?: UserAccount;
  emailForm: FormGroup;
  googleForm: FormGroup;
  disableForm: FormGroup;
  passwordForm: FormGroup;
  fullNameForm: FormGroup;
  emailChangeForm: FormGroup;
  backupCodes: string[] = [];
  googleSetup?: {secret: string; provisioningUri: string; qrDataUrl?: string};
  emailStep: 'idle' | 'code' = 'idle';
  googleStep: 'idle' | 'confirm' = 'idle';
  disableStep: 'idle' | 'email_code' | 'google_code' = 'idle';
  loadingAction = '';
  isTwoFactorModalOpen = false;
  isDisableModalOpen = false;
  selectedMethod: 'email' | 'google' | '' = '';
  readonly emailFormErrorKey = FORM_ERROR_KEYS.twoFactorEmail;
  readonly googleFormErrorKey = FORM_ERROR_KEYS.twoFactorGoogle;
  readonly disableFormErrorKey = FORM_ERROR_KEYS.twoFactorDisable;
  readonly passwordFormErrorKey = FORM_ERROR_KEYS.changePassword;
  readonly fullNameFormErrorKey = FORM_ERROR_KEYS.accountFullName;
  readonly changeEmailFormErrorKey = FORM_ERROR_KEYS.accountChangeEmail;
  emailFormError$: Observable<string | null>;
  googleFormError$: Observable<string | null>;
  disableFormError$: Observable<string | null>;
  passwordFormError$: Observable<string | null>;
  fullNameFormError$: Observable<string | null>;
  changeEmailFormError$: Observable<string | null>;
  emailFormStatus$: Observable<FormSubmitStatus | null>;
  googleFormStatus$: Observable<FormSubmitStatus | null>;
  disableFormStatus$: Observable<FormSubmitStatus | null>;
  passwordFormStatus$: Observable<FormSubmitStatus | null>;
  fullNameFormStatus$: Observable<FormSubmitStatus | null>;
  changeEmailFormStatus$: Observable<FormSubmitStatus | null>;
  codeInputConfig: NgOtpInputConfig = {
    length: 6,
    inputClass: "dark:bg-dark-900 otp-input !h-[60px] !w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-center text-xl !font-semibold text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-white/60 dark:focus:border-brand-800"
  };
  isFullNameModalOpen = false;
  isEmailModalOpen = false;
  emailChangeStep: 'form' | 'code' = 'form';

  constructor(private accountService: AccountService,
              private twoFactorApi: TwoFactorApiService,
              private backupCodePdfService: BackupCodePdfService,
              private fb: FormBuilder,
              private i18n: TranslationService,
              private responseService: ResponseService,
              private tokenStorage: TokenStorageService,
              private userService: UserService,
              private router: Router) {
    this.emailFormError$ = this.responseService.formError$(this.emailFormErrorKey);
    this.googleFormError$ = this.responseService.formError$(this.googleFormErrorKey);
    this.disableFormError$ = this.responseService.formError$(this.disableFormErrorKey);
    this.passwordFormError$ = this.responseService.formError$(this.passwordFormErrorKey);
    this.fullNameFormError$ = this.responseService.formError$(this.fullNameFormErrorKey);
    this.changeEmailFormError$ = this.responseService.formError$(this.changeEmailFormErrorKey);
    this.emailFormStatus$ = this.responseService.formStatus$(this.emailFormErrorKey);
    this.googleFormStatus$ = this.responseService.formStatus$(this.googleFormErrorKey);
    this.disableFormStatus$ = this.responseService.formStatus$(this.disableFormErrorKey);
    this.passwordFormStatus$ = this.responseService.formStatus$(this.passwordFormErrorKey);
    this.fullNameFormStatus$ = this.responseService.formStatus$(this.fullNameFormErrorKey);
    this.changeEmailFormStatus$ = this.responseService.formStatus$(this.changeEmailFormErrorKey);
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
    this.passwordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/)]],
      confirmPassword: ['', [Validators.required]],
    });
    this.fullNameForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(100)]],
      lastName: ['', [Validators.required, Validators.maxLength(100)]],
    });
    this.emailChangeForm = this.fb.group({
      newEmail: ['', [Validators.required, Validators.email, this.sameEmailValidator]],
      code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    });
    this.account$ = this.accountService.loadAccount().pipe(
      tap((account) => {
        this.currentAccount = account;
        this.emailChangeForm.get('newEmail')?.updateValueAndValidity({emitEvent: false});
      })
    );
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
    this.responseService.clearFormError(this.emailFormErrorKey);
    this.responseService.clearFormError(this.googleFormErrorKey);
  }

  selectMethod(method: 'email' | 'google') {
    if (method === 'email') {
      this.resetGoogleFlow();
      this.selectedMethod = 'email';
      this.responseService.clearFormError(this.emailFormErrorKey);
      this.startEmailSetup();
    }
    if (method === 'google') {
      this.resetEmailFlow();
      this.selectedMethod = 'google';
      this.responseService.clearFormError(this.googleFormErrorKey);
      this.startGoogleSetup();
    }
  }

  startEmailSetup() {
    this.loadingAction = 'email';
    this.responseService.clearFormError(this.emailFormErrorKey);
    this.twoFactorApi.prepareEmail(this.emailFormErrorKey).pipe(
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
    this.responseService.clearFormError(this.emailFormErrorKey);
    this.twoFactorApi.confirmEmail(code, this.emailFormErrorKey).pipe(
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
    this.responseService.clearFormError(this.googleFormErrorKey);
    this.twoFactorApi.prepareGoogle(this.googleFormErrorKey).pipe(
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
    this.responseService.clearFormError(this.googleFormErrorKey);
    this.twoFactorApi.confirmGoogle(code, this.googleFormErrorKey).pipe(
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
    this.responseService.clearFormError(this.disableFormErrorKey);
  }

  confirmDisable() {
    if (this.disableStep === 'idle') {
      if (this.disableForm.get('password')?.invalid) {
        this.disableForm.get('password')?.markAsTouched();
        return;
      }
      this.responseService.clearFormError(this.disableFormErrorKey);
      this.loadingAction = 'disable';
      this.twoFactorApi.requestDisable(this.disableForm.value.password, this.disableFormErrorKey).pipe(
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
    this.responseService.clearFormError(this.disableFormErrorKey);
    this.twoFactorApi.confirmDisable(code, this.disableFormErrorKey).pipe(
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
    this.responseService.clearFormError(this.disableFormErrorKey);
  }

  openFullNameModal() {
    this.isFullNameModalOpen = true;
    this.fullNameForm.reset({
      firstName: this.currentAccount?.firstName ?? '',
      lastName: this.currentAccount?.lastName ?? '',
    });
    this.responseService.clearFormError(this.fullNameFormErrorKey);
  }

  closeFullNameModal() {
    this.isFullNameModalOpen = false;
    this.fullNameForm.reset({firstName: '', lastName: ''});
    this.responseService.clearFormError(this.fullNameFormErrorKey);
  }

  submitFullName() {
    if (this.fullNameForm.invalid) {
      this.fullNameForm.markAllAsTouched();
      return;
    }

    this.loadingAction = 'fullname';
    this.responseService.clearFormError(this.fullNameFormErrorKey);
    const {firstName, lastName} = this.fullNameForm.value;
    this.accountService.changeFullName({
      firstName: firstName || '',
      lastName: lastName || '',
    }, this.fullNameFormErrorKey).pipe(
      finalize(() => this.loadingAction = '')
    ).subscribe({
      next: () => {
        this.refreshAccount();
      },
      error: () => {},
    });
  }

  openEmailModal() {
    this.isEmailModalOpen = true;
    this.emailChangeStep = 'form';
    this.emailChangeForm.reset({
      newEmail: this.currentAccount?.email ?? '',
      code: '',
    });
    this.emailChangeForm.get('newEmail')?.enable({emitEvent: false});
    this.emailChangeForm.get('newEmail')?.updateValueAndValidity({emitEvent: false});
    this.responseService.clearFormError(this.changeEmailFormErrorKey);
  }

  closeEmailModal() {
    this.resetEmailChangeFlow();
    this.isEmailModalOpen = false;
  }

  submitEmailChange() {
    if (this.emailChangeStep === 'form') {
      const control = this.emailChangeForm.get('newEmail');
      if (control?.invalid) {
        control.markAsTouched();
        return;
      }
      const email = control?.value || '';
      this.loadingAction = 'email-change';
      this.responseService.clearFormError(this.changeEmailFormErrorKey);
      this.accountService.requestEmailChange(email, this.changeEmailFormErrorKey).pipe(
        finalize(() => this.loadingAction = '')
      ).subscribe({
        next: () => {
          this.emailChangeStep = 'code';
          this.emailChangeForm.get('code')?.reset('');
          this.emailChangeForm.get('newEmail')?.disable({emitEvent: false});
        },
        error: () => {},
      });
      return;
    }

    const codeControl = this.emailChangeForm.get('code');
    if (codeControl?.invalid) {
      codeControl.markAsTouched();
      return;
    }

    const code = (codeControl?.value || '').toString().replace(/\s+/g, '');
    const email = this.emailChangeForm.getRawValue().newEmail || '';
    this.loadingAction = 'email-change';
    this.responseService.clearFormError(this.changeEmailFormErrorKey);
    this.accountService.confirmEmailChange({email, code}, this.changeEmailFormErrorKey).pipe(
      finalize(() => this.loadingAction = '')
    ).subscribe({
      next: () => {
        this.handleEmailChangeSuccess();
      },
      error: () => {},
    });
  }

  onOtpChange(form: FormGroup, control: string, value: string) {
    form.get(control)?.setValue(value);
  }

  private resetEmailFlow() {
    this.emailStep = 'idle';
    this.emailForm.reset({code: ''});
    this.backupCodes = [];
    this.responseService.clearFormError(this.emailFormErrorKey);
  }

  private resetGoogleFlow() {
    this.googleStep = 'idle';
    this.googleForm.reset({code: ''});
    this.googleSetup = undefined;
    this.backupCodes = [];
    this.responseService.clearFormError(this.googleFormErrorKey);
  }

  resetEmailChangeFlow() {
    this.emailChangeStep = 'form';
    this.emailChangeForm.reset({newEmail: this.currentAccount?.email ?? '', code: ''});
    this.emailChangeForm.get('newEmail')?.enable({emitEvent: false});
    this.emailChangeForm.get('newEmail')?.updateValueAndValidity({emitEvent: false});
    this.responseService.clearFormError(this.changeEmailFormErrorKey);
  }

  hasLocalProvider(account?: UserAccount | null): boolean {
    return (account?.providers ?? []).some((provider) => provider?.toLowerCase() === 'local');
  }

  private sameEmailValidator = (control: AbstractControl) => {
    const newValue = (control.value || '').toString().trim().toLowerCase();
    const currentValue = (this.currentAccount?.email || '').trim().toLowerCase();
    if (!newValue || !currentValue) {
      return null;
    }
    return newValue === currentValue ? {sameEmail: true} : null;
  };

  requestPasswordCreation() {
    if (this.loadingAction === 'password-create') {
      return;
    }
    this.loadingAction = 'password-create';
    this.accountService.requestPasswordCreation().pipe(
      finalize(() => this.loadingAction = '')
    ).subscribe();
  }

  private handleEmailChangeSuccess() {
    this.tokenStorage.clearTokens();
    this.userService.setUser(null);
    this.router.navigate(['/signin']);
  }

  hasTwoFactorEnabled(): boolean {
    return !!this.currentAccount?.twoFactor?.enabled;
  }

  canRenewBackup(): boolean {
    return !!this.currentAccount?.twoFactor?.enabled;
  }

  private refreshAccount() {
    this.account$ = this.accountService.loadAccount(true).pipe(
      tap((account) => {
        this.currentAccount = account;
        this.emailChangeForm.get('newEmail')?.updateValueAndValidity({emitEvent: false});
      })
    );
  }

  private onTwoFactorDisabled() {
    this.backupCodes = [];
    this.googleSetup = undefined;
    this.emailStep = 'idle';
    this.googleStep = 'idle';
    this.disableStep = 'idle';
    this.disableForm.reset({password: '', code: ''});
    this.responseService.clearFormError(this.emailFormErrorKey);
    this.responseService.clearFormError(this.googleFormErrorKey);
    this.responseService.clearFormError(this.disableFormErrorKey);
    this.refreshAccount();
  }

  downloadBackupCodes() {
    if (!this.backupCodes.length) {
      return;
    }

    this.backupCodePdfService.download(this.backupCodes);
  }

  changePassword() {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const currentPassword = this.passwordForm.value.currentPassword || '';
    const newPassword = this.passwordForm.value.newPassword || '';
    const confirmPassword = this.passwordForm.value.confirmPassword || '';

    this.responseService.clearFormError(this.passwordFormErrorKey);

    if (newPassword !== confirmPassword) {
      this.passwordForm.get('confirmPassword')?.setErrors({mismatch: true});
      this.passwordForm.get('confirmPassword')?.markAsTouched();
      this.responseService.setFormError(this.passwordFormErrorKey, null, 'account.security.change.mismatch');
      return;
    }

    this.loadingAction = 'password';
    this.accountService.changePassword({
      currentPassword,
      newPassword,
      confirmPassword
    }, this.passwordFormErrorKey).pipe(
      finalize(() => this.loadingAction = '')
    ).subscribe({
      next: () => {
        this.passwordForm.reset({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      },
      error: () => {},
    });
  }

  get passwordRuleStates() {
    const newPassword = this.passwordForm.get('newPassword')?.value || '';
    const confirmPassword = this.passwordForm.get('confirmPassword')?.value || '';
    return [
      {
        label: 'auth.password.rules.length',
        valid: newPassword.length >= 8,
      },
      {
        label: 'auth.password.rules.uppercase',
        valid: /[A-Z]/.test(newPassword),
      },
      {
        label: 'auth.password.rules.number',
        valid: /\d/.test(newPassword),
      },
      {
        label: 'auth.password.rules.special',
        valid: /[^A-Za-z0-9]/.test(newPassword),
      },
      {
        label: 'auth.password.rules.match',
        valid: !!newPassword && newPassword === confirmPassword,
      },
    ];
  }
}
