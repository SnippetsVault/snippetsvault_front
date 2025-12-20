import {Component, Input, OnDestroy} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Router, RouterModule} from '@angular/router';
import {DropdownComponent} from '../../../components/dropdown/dropdown.component';
import {DropdownItemTwoComponent} from '../../../components/dropdown/dropdown-item/dropdown-item.component-two';
import {HeaderDropdownService} from '../../../services/header-dropdown.service';
import {Subscription, finalize} from 'rxjs';
import {AuthService} from '../../../services/auth.service';
import {TokenStorageService} from '../../../services/token-storage.service';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {ModalComponent} from '../../../components/modal/modal.component';
import {UserAccount} from '../../../models/user.model';
import {environment} from '../../../../environments/environment';
import {LanguageCode, TranslationService} from '../../../services/translation.service';

@Component({
  selector: 'app-dashboard-user-dropdown-layout',
  templateUrl: './dashboard-user-dropdown-layout.component.html',
  imports: [CommonModule, RouterModule, DropdownComponent, DropdownItemTwoComponent, TranslatePipe, ModalComponent]
})
export class DashboardUserDropdownLayoutComponent implements OnDestroy {
  isOpen = false;
  private dropdownSub?: Subscription;
  private langSub?: Subscription;
  @Input() user: UserAccount | null = null;
  showLogoutModal = false;
  showLanguageModal = false;
  currentLanguage: LanguageCode = 'fr';

  readonly languages: {code: LanguageCode; labelKey: string}[] = [
    {code: 'fr', labelKey: 'header.language.fr'},
    {code: 'en', labelKey: 'header.language.en'},
  ];

  constructor(
    private headerDropdownService: HeaderDropdownService,
    private authService: AuthService,
    private tokenStorage: TokenStorageService,
    private router: Router,
    private translationService: TranslationService
  ) {
    this.dropdownSub = this.headerDropdownService.currentOpen$.subscribe((open) => {
      this.isOpen = open === 'user';
    });
    this.langSub = this.translationService.language$.subscribe((lang) => {
      this.currentLanguage = lang;
    });
  }

  toggleDropdown() {
    this.headerDropdownService.toggle('user');
  }

  closeDropdown() {
    this.headerDropdownService.close('user');
  }

  openLogoutModal() {
    this.showLogoutModal = true;
  }

  closeLogoutModal() {
    this.showLogoutModal = false;
  }

  openLanguageModal() {
    this.showLanguageModal = true;
    this.closeDropdown();
  }

  closeLanguageModal() {
    this.showLanguageModal = false;
  }

  selectLanguage(code: LanguageCode) {
    this.translationService.setLanguage(code);
    this.closeLanguageModal();
  }

  confirmLogout() {
    const refreshToken = this.tokenStorage.getRefreshToken() || '';
    this.authService.logout(refreshToken).pipe(
      finalize(() => {
        this.tokenStorage.clearTokens();
        this.closeDropdown();
        this.closeLogoutModal();
        this.router.navigate(['/signin']);
      })
    ).subscribe({
      next: () => {},
      error: () => {},
    });
  }

  ngOnDestroy() {
    this.dropdownSub?.unsubscribe();
    this.langSub?.unsubscribe();
  }

  get avatarUrl(): string {
    const avatar = this.user?.avatar;
    if (!avatar) {
      return '/images/user/owner.webp';
    }

    const isAbsolute = avatar.startsWith('http://') || avatar.startsWith('https://');
    return isAbsolute ? avatar : `${environment.backendBaseUrl}${avatar}`;
  }
}
