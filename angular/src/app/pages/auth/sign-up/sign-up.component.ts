import {Component} from '@angular/core';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {SignupFormComponent} from '../../../components/form/auth/signup-form/signup-form.component';

@Component({
  selector: 'app-sign-up',
  imports: [
    AuthLayoutComponent,
    SignupFormComponent,
  ],
  templateUrl: './sign-up.component.html',
  styles: ``
})
export class SignUpComponent {

}
