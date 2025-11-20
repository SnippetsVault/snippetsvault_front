import {Component} from '@angular/core';
import {LabelComponent} from '../../label/label.component';
import {InputFieldComponent} from '../../input/input-field.component';
import {RouterModule} from '@angular/router';

@Component({
  selector: 'app-reset-password-form',
  imports: [
    LabelComponent,
    InputFieldComponent,
    RouterModule,
  ],
  templateUrl: './reset-password-form.component.html',
  styles: ``
})
export class ResetPasswordFormComponent {

}
