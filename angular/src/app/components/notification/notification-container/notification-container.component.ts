import {CommonModule} from '@angular/common';
import {Component, OnDestroy, OnInit} from '@angular/core';
import {Subscription} from 'rxjs';
import {NotificationComponent} from '../notification/notification.component';
import {
  NotificationMessage,
  NotificationService
} from '../../../services/notification.service';

@Component({
  selector: 'app-notification-container',
  standalone: true,
  imports: [
    CommonModule,
    NotificationComponent,
  ],
  templateUrl: './notification-container.component.html',
  styles: ``
})
export class NotificationContainerComponent implements OnInit, OnDestroy {
  notifications: NotificationMessage[] = [];
  private subscription?: Subscription;

  constructor(private notificationService: NotificationService) {
  }

  ngOnInit() {
    this.subscription = this.notificationService.notifications$.subscribe((notifications) => {
      this.notifications = notifications;
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  onNotificationClose(id: number) {
    this.notificationService.dismiss(id);
  }

  trackById(_: number, notification: NotificationMessage): number {
    return notification.id;
  }
}
