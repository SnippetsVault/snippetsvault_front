import {Injectable} from '@angular/core';
import {BehaviorSubject} from 'rxjs';

export type NotificationVariant = 'success' | 'info' | 'warning' | 'error';

export interface NotificationMessage {
  id: number;
  title: string;
  description?: string;
  variant: NotificationVariant;
  hideDuration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<NotificationMessage[]>([]);
  readonly notifications$ = this.notificationsSubject.asObservable();

  private counter = 0;

  show(notification: Omit<NotificationMessage, 'id'>): number {
    const hideDuration = notification.hideDuration ?? 5000;
    const entry: NotificationMessage = {
      ...notification,
      id: ++this.counter,
      hideDuration,
    };
    this.notificationsSubject.next([...this.notificationsSubject.value, entry]);
    return entry.id;
  }

  success(title: string, description?: string, hideDuration?: number): number {
    return this.show({title, description, variant: 'success', hideDuration});
  }

  error(title: string, description?: string, hideDuration?: number): number {
    return this.show({title, description, variant: 'error', hideDuration});
  }

  info(title: string, description?: string, hideDuration?: number): number {
    return this.show({title, description, variant: 'info', hideDuration});
  }

  warning(title: string, description?: string, hideDuration?: number): number {
    return this.show({title, description, variant: 'warning', hideDuration});
  }

  dismiss(id: number): void {
    this.notificationsSubject.next(
      this.notificationsSubject.value.filter((notification) => notification.id !== id)
    );
  }

  clear(): void {
    this.notificationsSubject.next([]);
  }
}
