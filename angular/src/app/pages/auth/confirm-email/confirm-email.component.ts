import {Component, OnInit, inject} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, RouterModule} from '@angular/router';
import {AuthLayoutComponent} from '../../../layouts/auth-layout/auth-layout.component';
import {AuthService} from '../../../services/auth.service';
import {NotificationService} from '../../../services/notification.service';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {TranslationService} from '../../../services/translation.service';

type ConfirmState = 'loading' | 'success' | 'error';

@Component({
  selector: 'app-confirm-email',
  standalone: true,
  imports: [CommonModule, RouterModule, AuthLayoutComponent, TranslatePipe],
  templateUrl: './confirm-email.component.html',
})
export class ConfirmEmailComponent implements OnInit {
  state: ConfirmState = 'loading';
  message = '';

  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  private translationService = inject(TranslationService);

  ngOnInit(): void {
    const token = this.route.snapshot.paramMap.get('token');
    if (!token) {
      this.state = 'error';
      this.message = 'auth.confirmEmail.error';
      return;
    }

    this.authService.verifyAccount(token).subscribe({
      next: () => {
        this.state = 'success';
        this.message = 'auth.confirmEmail.success';
      },
      error: (err) => {
        this.state = 'error';
        const apiMessage = this.extractError(err);
        this.message = apiMessage ?? 'auth.confirmEmail.error';
        if (apiMessage) {
          this.notificationService.error(this.t('notification.signup.failedTitle'), apiMessage);
        }
      },
    });
  }

  private extractError(err: unknown): string | null {
    if (typeof err === 'object' && err && 'error' in err) {
      const payload = (err as any).error;
      if (typeof payload?.error === 'string') {
        return payload.error;
      }
      if (typeof payload?.message === 'string') {
        return payload.message;
      }
    }
    return null;
  }

  private t(key: string): string {
    return this.translationService.translate(key);
  }
}
