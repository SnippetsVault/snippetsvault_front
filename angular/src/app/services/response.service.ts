import {Injectable} from '@angular/core';
import {NotificationService, NotificationVariant} from './notification.service';
import {TranslationService} from './translation.service';

@Injectable({providedIn: 'root'})
export class ResponseService {
  constructor(private notificationService: NotificationService,
              private translationService: TranslationService) {
  }

  notifySuccess(response: unknown, fallbackKey?: string) {
    this.notifyFromMessage('success', this.extractMessageKey(response), fallbackKey);
  }

  notifyError(error: unknown, fallbackKey?: string) {
    const key = this.extractMessageKey((error as any)?.error ?? error);
    this.notifyFromMessage('error', key, fallbackKey);
  }

  notifyInfo(response: unknown, fallbackKey?: string) {
    this.notifyFromMessage('info', this.extractMessageKey(response), fallbackKey);
  }

  notifyWarning(response: unknown, fallbackKey?: string) {
    this.notifyFromMessage('warning', this.extractMessageKey(response), fallbackKey);
  }

  private notifyFromMessage(variant: NotificationVariant, messageKey?: string, fallbackKey?: string) {
    const description = this.translateResponse(messageKey) || this.translateFallback(fallbackKey);
    const title = this.translateTitle(variant);
    this.notificationService.show({
      title,
      description: description || undefined,
      variant,
    });
  }

  private extractMessageKey(payload: any): string | undefined {
    if (!payload) return undefined;
    if (typeof payload?.message === 'string') return payload.message;
    return undefined;
  }

  private translateResponse(messageKey?: string): string {
    if (!messageKey) return '';
    const fullKey = `response.${messageKey}`;
    const translated = this.translationService.translate(fullKey);
    return translated === fullKey ? '' : translated;
  }


  private translateFallback(fallbackKey?: string): string {
    if (!fallbackKey) return '';
    const translated = this.translationService.translate(fallbackKey);
    return translated === fallbackKey ? '' : translated;
  }

  private translateTitle(variant: NotificationVariant): string {
    const key = `general.notifications.titles.${variant}`;
    return this.translationService.translate(key);
  }
}
