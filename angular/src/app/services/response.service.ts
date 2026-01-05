import {Injectable} from '@angular/core';
import {BehaviorSubject, Observable} from 'rxjs';
import {distinctUntilChanged, map} from 'rxjs/operators';
import {NotificationService, NotificationVariant} from './notification.service';
import {TranslationService} from './translation.service';

export type FormSubmitStatus = 'success' | 'error';

@Injectable({providedIn: 'root'})
export class ResponseService {
  private formErrorsSubject = new BehaviorSubject<Record<string, string>>({});
  private formStatusSubject = new BehaviorSubject<Record<string, FormSubmitStatus>>({});

  constructor(private notificationService: NotificationService,
              private translationService: TranslationService) {
  }

  formError$(formKey: string): Observable<string | null> {
    return this.formErrorsSubject.asObservable().pipe(
      map((errors) => errors[formKey] ?? null),
      distinctUntilChanged()
    );
  }

  formStatus$(formKey: string): Observable<FormSubmitStatus | null> {
    return this.formStatusSubject.asObservable().pipe(
      map((statuses) => statuses[formKey] ?? null),
      distinctUntilChanged()
    );
  }

  setFormError(formKey: string, payload: unknown, fallbackKey?: string) {
    const message = this.resolveMessage(payload, fallbackKey);
    if (!message) {
      this.clearFormError(formKey);
      return;
    }
    this.formErrorsSubject.next({
      ...this.formErrorsSubject.value,
      [formKey]: message,
    });
  }

  clearFormError(formKey: string) {
    if (!(formKey in this.formErrorsSubject.value)) return;
    const updated = {...this.formErrorsSubject.value};
    delete updated[formKey];
    this.formErrorsSubject.next(updated);
  }

  setFormStatus(formKey: string, status: FormSubmitStatus) {
    this.formStatusSubject.next({
      ...this.formStatusSubject.value,
      [formKey]: status,
    });
  }

  clearFormStatus(formKey: string) {
    if (!(formKey in this.formStatusSubject.value)) return;
    const updated = {...this.formStatusSubject.value};
    delete updated[formKey];
    this.formStatusSubject.next(updated);
  }

  notify(response: unknown, fallbackKey?: string, variant: NotificationVariant = 'info') {
    this.notifyFromMessage(variant, this.extractMessageKey(response), fallbackKey);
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
    const description = this.resolveMessageFromKey(messageKey, fallbackKey);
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

  private resolveMessage(payload: unknown, fallbackKey?: string): string {
    const key = this.extractMessageKey(payload);
    return this.resolveMessageFromKey(key, fallbackKey);
  }

  private resolveMessageFromKey(messageKey?: string, fallbackKey?: string): string {
    const translated = this.translateResponse(messageKey);
    if (translated) return translated;
    return this.translateFallback(fallbackKey);
  }

  private translateResponse(messageKey?: string): string {
    if (!messageKey) return '';
    const fullKey = `response.${messageKey}`;
    const translated = this.translationService.translate(fullKey);
    if (translated !== fullKey) return translated;
    const direct = this.translationService.translate(messageKey);
    return direct === messageKey ? '' : direct;
  }


  private translateFallback(fallbackKey?: string): string {
    if (!fallbackKey) return '';
    const translated = this.translationService.translate(fallbackKey);
    return translated === fallbackKey ? '' : translated;
  }

  private translateTitle(variant: NotificationVariant): string {
    const key = `general.notifications.titles.${variant}`;
    const translated = this.translationService.translate(key);
    return translated === key
      ? this.translationService.translate('general.notifications.titles.error')
      : translated;
  }
}
