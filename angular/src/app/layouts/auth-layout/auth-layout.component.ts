import {Component} from '@angular/core';
import {GridShapeComponent} from '../../components/common/grid-shape/grid-shape.component';
import {RouterModule} from '@angular/router';
import {ThemeToggleTwoComponent} from '../../components/common/theme-toggle-two/theme-toggle-two.component';
import {TranslatePipe} from '../../pipe/translate.pipe';
import {AuthLanguageModalLayoutComponent} from './auth-language-modal-layout/auth-language-modal-layout.component';

@Component({
  selector: 'app-auth-layout',
  imports: [
    GridShapeComponent,
    RouterModule,
    ThemeToggleTwoComponent,
    TranslatePipe,
    AuthLanguageModalLayoutComponent,
  ],
  templateUrl: './auth-layout.component.html',
  styles: ``
})
export class AuthLayoutComponent {

}
