import {CommonModule} from '@angular/common';
import {Component, Input} from '@angular/core';
import {ModalComponent} from '../../../components/modal/modal.component';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {LanguageCode, TranslationService} from '../../../services/translation.service';

@Component({
  selector: 'app-auth-language-modal-layout',
  standalone: true,
  imports: [CommonModule, ModalComponent, TranslatePipe],
  templateUrl: './auth-language-modal-layout.component.html',
})
export class AuthLanguageModalLayoutComponent {
  @Input() buttonClass = '';
  isOpen = false;
  readonly language$;

  readonly languages: {code: LanguageCode; labelKey: string}[] = [
    {code: 'fr', labelKey: 'header.language.fr'},
    {code: 'en', labelKey: 'header.language.en'},
  ];

  constructor(private translationService: TranslationService) {
    this.language$ = this.translationService.language$;
  }

  openModal() {
    this.isOpen = true;
  }

  closeModal() {
    this.isOpen = false;
  }

  selectLanguage(language: LanguageCode) {
    this.translationService.setLanguage(language);
    this.closeModal();
  }
}
