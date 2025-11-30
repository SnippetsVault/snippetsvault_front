import {Component, OnInit, inject} from '@angular/core';

import {ActivatedRoute, RouterModule} from '@angular/router';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {AuthService} from '../../../services/auth.service';
import {TranslatePipe} from '../../../pipe/translate.pipe';

type ConfirmState = 'loading' | 'success' | 'error';

@Component({
  selector: 'app-confirm-email',
  standalone: true,
  imports: [RouterModule, AuthLayoutComponent, TranslatePipe],
  templateUrl: './confirm-email.component.html',
})
export class ConfirmEmailComponent implements OnInit {
  state: ConfirmState = 'loading';
  message = '';

  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);

  ngOnInit(): void {
    const token = this.route.snapshot.paramMap.get('token');
    if (!token) {
      this.state = 'error';
      return;
    }

    this.authService.verifyAccount(token).subscribe({
      next: () => {
        this.state = 'success';
      },
      error: (err) => {
        this.state = 'error';
      },
    });
  }
}
