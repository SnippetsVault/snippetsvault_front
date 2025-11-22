import {Component} from '@angular/core';
import {GridShapeComponent} from '../../components/common/grid-shape/grid-shape.component';
import {RouterModule} from '@angular/router';
import {ThemeToggleTwoComponent} from '../../components/common/theme-toggle-two/theme-toggle-two.component';
import {TranslatePipe} from '../../pipe/translate.pipe';

@Component({
  selector: 'app-auth-layout',
  imports: [
    GridShapeComponent,
    RouterModule,
    ThemeToggleTwoComponent,
    TranslatePipe,
  ],
  templateUrl: './auth-layout.component.html',
  styles: ``
})
export class AuthLayoutComponent {

}
