import {CommonModule} from '@angular/common';
import {Component, OnDestroy} from '@angular/core';
import {DropdownComponent} from '../../../components/dropdown/dropdown.component';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {LanguageCode, TranslationService} from '../../../services/translation.service';
import {HeaderDropdownService} from '../../../services/header-dropdown.service';
import {Subscription, finalize} from 'rxjs';
import {AccountService} from '../../../services/account.service';
import {UserService} from '../../../services/user.service';

@Component({
  selector: 'app-dashboard-language-dropdown-layout',
  templateUrl: './dashboard-language-dropdown-layout.component.html',
  imports: [CommonModule, DropdownComponent, TranslatePipe],
})
export class DashboardLanguageDropdownLayoutComponent implements OnDestroy {
  isOpen = false;
  readonly language$;
  private dropdownSub?: Subscription;
  private savingLanguage = false;

  readonly languages: {code: LanguageCode; labelKey: string}[] = [
    {code: 'fr', labelKey: 'header.language.fr'},
    {code: 'en', labelKey: 'header.language.en'},
  ];

  constructor(
    private translationService: TranslationService,
    private headerDropdownService: HeaderDropdownService,
    private accountService: AccountService,
    private userService: UserService
  ) {
    this.language$ = this.translationService.language$;
    this.dropdownSub = this.headerDropdownService.currentOpen$.subscribe((open) => {
      this.isOpen = open === 'language';
    });
  }

  toggleDropdown() {
    this.headerDropdownService.toggle('language');
  }

  closeDropdown() {
    this.headerDropdownService.close('language');
  }

  selectLanguage(language: LanguageCode) {
    if (language === this.translationService.getCurrentLanguage() || this.savingLanguage) {
      this.headerDropdownService.close('language');
      return;
    }

    this.translationService.setLanguage(language);
    const currentUser = this.userService.currentUser;
    if (currentUser) {
      this.savingLanguage = true;
      this.accountService.changeLanguage(language).pipe(
        finalize(() => this.savingLanguage = false)
      ).subscribe({
        next: () => {
          const latest = this.userService.currentUser;
          if (latest) {
            this.userService.setUser({...latest, language});
          }
        },
        error: () => {},
      });
    }

    this.headerDropdownService.close('language');
  }

  ngOnDestroy() {
    this.dropdownSub?.unsubscribe();
  }
}
