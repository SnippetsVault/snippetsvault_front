import {Component} from '@angular/core';
import {RouterModule} from '@angular/router';
import {ThemeToggleButtonComponent} from '../../components/common/theme-toggle/theme-toggle-button.component';
import {TranslatePipe} from '../../pipe/translate.pipe';
import {AuthLanguageModalLayoutComponent} from './auth-language-modal-layout/auth-language-modal-layout.component';

@Component({
  selector: 'app-auth-layout',
  imports: [
    RouterModule,
    ThemeToggleButtonComponent,
    TranslatePipe,
    AuthLanguageModalLayoutComponent,
  ],
  templateUrl: './auth-layout.component.html',
  styles: ``
})
export class AuthLayoutComponent {

}
