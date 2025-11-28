import {Component} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {CreatePasswordFormComponent} from '../../../components/form/auth/create-password-form/create-password-form.component';

@Component({
  selector: 'app-create-password',
  imports: [AuthLayoutComponent, CreatePasswordFormComponent],
  templateUrl: './create-password.component.html',
  styles: ``
})
export class CreatePasswordComponent {
  readonly token: string | null;

  constructor(route: ActivatedRoute) {
    this.token = route.snapshot.paramMap.get('token');
  }
}
