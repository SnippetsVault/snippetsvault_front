import {CommonModule} from '@angular/common';
import {Component, Input} from '@angular/core';

@Component({
  selector: 'app-notification',
  imports: [
    CommonModule,
  ],
  templateUrl: './notification.component.html',
  styles: ``
})
export class NotificationComponent {

  @Input() variant: 'success' | 'info' | 'warning' | 'error' = 'info';
  @Input() title!: string;
  @Input() description?: string;
  @Input() hideDuration = 3000;

  isVisible = true;

  get borderColor(): string {
    return {
      success: 'border-success-500',
      info: 'border-blue-light-500',
      warning: 'border-warning-500',
      error: 'border-error-500'
    }[this.variant];
  }

  get iconBg(): string {
    return {
      success: 'bg-success-50 text-success-500',
      info: 'bg-blue-light-50 text-blue-light-500',
      warning: 'bg-warning-50 text-warning-500',
      error: 'bg-error-50 text-error-500'
    }[this.variant];
  }

  get icon(): string {
    switch (this.variant) {
      case 'success':
        return 'mdi-check-circle-outline';
      case 'info':
        return 'mdi-information-outline';
      case 'warning':
        return 'mdi-alert-outline';
      case 'error':
        return 'mdi-alert-circle-outline';
      default:
        return '';
    }
  }

  handleClose() {
    this.isVisible = false;
    setTimeout(() => {
      this.isVisible = true;
    }, this.hideDuration);
  }
}
