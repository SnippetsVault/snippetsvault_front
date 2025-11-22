import {CommonModule} from '@angular/common';
import {Component, OnDestroy} from '@angular/core';
import {DropdownComponent} from '../../../components/dropdown/dropdown.component';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {LanguageCode, TranslationService} from '../../../services/translation.service';
import {HeaderDropdownService} from '../../../services/header-dropdown.service';
import {Subscription} from 'rxjs';

@Component({
  selector: 'app-dashboard-language-dropdown-layout',
  templateUrl: './dashboard-language-dropdown-layout.component.html',
  imports: [CommonModule, DropdownComponent, TranslatePipe],
})
export class DashboardLanguageDropdownLayoutComponent implements OnDestroy {
  isOpen = false;
  readonly language$;
  private dropdownSub?: Subscription;

  readonly languages: {code: LanguageCode; labelKey: string}[] = [
    {code: 'fr', labelKey: 'header.language.fr'},
    {code: 'en', labelKey: 'header.language.en'},
  ];

  constructor(
    private translationService: TranslationService,
    private headerDropdownService: HeaderDropdownService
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
    this.translationService.setLanguage(language);
    this.headerDropdownService.close('language');
  }

  ngOnDestroy() {
    this.dropdownSub?.unsubscribe();
  }
}
