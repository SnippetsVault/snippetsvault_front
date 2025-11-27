import {CommonModule} from '@angular/common';
import {Component, EventEmitter, Input, OnDestroy, OnInit, Output} from '@angular/core';

@Component({
  selector: 'app-notification',
  imports: [
    CommonModule,
  ],
  templateUrl: './notification.component.html',
  styles: `
    @keyframes slide-in-right {
      from {
        transform: translateX(120%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    .animate-slide-in-right {
      animation: slide-in-right 280ms ease-out;
    }
  `
})
export class NotificationComponent implements OnInit, OnDestroy {

  @Input() variant: 'success' | 'info' | 'warning' | 'error' = 'info';
  @Input() title!: string;
  @Input() description?: string;
  @Input() hideDuration = 5000;
  @Output() closed = new EventEmitter<void>();

  isVisible = true;
  private hideTimeout?: ReturnType<typeof setTimeout>;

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

  ngOnInit() {
    this.hideTimeout = setTimeout(() => this.handleClose(), this.hideDuration);
  }

  ngOnDestroy() {
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
    }
  }

  handleClose() {
    if (!this.isVisible) {
      return;
    }
    this.isVisible = false;
    this.closed.emit();
  }
}
