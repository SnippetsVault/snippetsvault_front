import {Component, OnDestroy, OnInit} from '@angular/core';
import {Subscription} from 'rxjs';
import {NotificationMessage, NotificationService} from '../../services/notification.service';
import {NgClass} from '@angular/common';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [
    NgClass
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
  notifications: NotificationMessage[] = [];
  hideDuration = 5000;
  private subscription = new Subscription();
  private hideTimeouts = new Map<number, ReturnType<typeof setTimeout>>();

  constructor(private notificationService: NotificationService) {
  }

  ngOnInit() {
    this.subscription.add(this.notificationService.notifications$.subscribe((notifications) => {
      const existingIds = new Set(notifications.map((notification) => notification.id));
      for (const [id, timeout] of this.hideTimeouts.entries()) {
        if (!existingIds.has(id)) {
          clearTimeout(timeout);
          this.hideTimeouts.delete(id);
        }
      }
      notifications.forEach((notification) => {
        if (!this.hideTimeouts.has(notification.id)) {
          const duration = notification.hideDuration ?? this.hideDuration;
          const timeout = setTimeout(() => {
            this.handleClose(notification.id);
          }, duration);
          this.hideTimeouts.set(notification.id, timeout);
        }
      });
      this.notifications = notifications;
    }));

  }

  ngOnDestroy() {
    this.subscription.unsubscribe();

    this.hideTimeouts.forEach((timeout) => clearTimeout(timeout));
    this.hideTimeouts.clear();
  }

  onNotificationClose(id: number) {
    this.notificationService.dismiss(id);
  }

  trackById(_: number, notification: NotificationMessage): number {
    return notification.id;
  }

  getBorderColor(notification: NotificationMessage): string {
    return {
      success: 'border-success-500',
      info: 'border-blue-light-500',
      warning: 'border-warning-500',
      error: 'border-error-500'
    }[notification.variant];
  }

  getIconBg(notification: NotificationMessage): string {
    return {
      success: 'bg-success-50 text-success-500',
      info: 'bg-blue-light-50 text-blue-light-500',
      warning: 'bg-warning-50 text-warning-500',
      error: 'bg-error-50 text-error-500'
    }[notification.variant];
  }

  getIcon(notification: NotificationMessage): string {
    switch (notification.variant) {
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

  handleClose(id: number) {
    const timeout = this.hideTimeouts.get(id);
    if (timeout) {
      clearTimeout(timeout);
      this.hideTimeouts.delete(id);
    }
    this.onNotificationClose(id);
  }
}
