
import {Component, OnDestroy, OnInit} from '@angular/core';
import {Subscription} from 'rxjs';
import {NotificationComponent} from '../notification/notification.component';
import {
  NotificationMessage,
  NotificationService
} from '../../../services/notification.service';
import {LayoutService} from '../../../services/layout.service';

@Component({
  selector: 'app-notification-container',
  standalone: true,
  imports: [
    NotificationComponent
],
  templateUrl: './notification-container.component.html',
  styles: ``
})
export class NotificationContainerComponent implements OnInit, OnDestroy {
  notifications: NotificationMessage[] = [];
  headerOffset = 0;
  private subscription = new Subscription();

  constructor(private notificationService: NotificationService,
              private layoutService: LayoutService) {
  }

  ngOnInit() {
    this.subscription.add(this.notificationService.notifications$.subscribe((notifications) => {
      this.notifications = notifications;
    }));

    this.subscription.add(this.layoutService.headerOffset$.subscribe((offset) => {
      this.headerOffset = offset ?? 0;
    }));
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  onNotificationClose(id: number) {
    this.notificationService.dismiss(id);
  }

  trackById(_: number, notification: NotificationMessage): number {
    return notification.id;
  }

  get topOffset(): number {
    const baseOffset = 16;
    return (this.headerOffset || 0) + baseOffset;
  }
}
