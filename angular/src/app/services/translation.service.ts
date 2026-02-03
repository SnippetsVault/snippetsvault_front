import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, forkJoin, map, of } from 'rxjs';
import { TokenStorageService } from "./token-storage.service";
import { environment } from "../../environments/environment";

export type LanguageCode = 'fr' | 'en';

@Injectable({ providedIn: 'root' })
export class TranslationService {
  private readonly storageKey = 'language';
  private readonly translationFiles = [
    'common',
    'general',
    'header',
    'sidebar',
    'home',
    'auth',
    'account',
    'response',
    'vault',
    'team',
    'item',
    'dashboard',
    'audit',
    'pricing',
    'payment',
    'plan',
    'billing'
  ];
  private readonly translationsSubject = new BehaviorSubject<Record<string, string>>({});
  readonly translations$ = this.translationsSubject.asObservable();

  private readonly languageSubject = new BehaviorSubject<LanguageCode>('fr');
  readonly language$ = this.languageSubject.asObservable();
  private pluralRules: Intl.PluralRules = new Intl.PluralRules('fr');

  constructor(private http: HttpClient,
    private tokenStorageService: TokenStorageService) {
    const savedLanguage = localStorage.getItem(this.storageKey) as LanguageCode | null;
    const initialLanguage = savedLanguage || this.detectBrowserLanguage();

    this.languageSubject.next(initialLanguage);
    localStorage.setItem(this.storageKey, initialLanguage);

    this.updateDocumentLanguage(initialLanguage);
    this.pluralRules = new Intl.PluralRules(initialLanguage);
    this.loadLanguage(initialLanguage);
  }

  setLanguage(language: LanguageCode, syncWithBackend = true) {
    if (language === this.languageSubject.value) {
      return;
    }

    this.languageSubject.next(language);
    localStorage.setItem(this.storageKey, language);
    this.updateDocumentLanguage(language);

    if (syncWithBackend && this.tokenStorageService.getAccessToken()) {
      this.http.put(`${environment.apiUserUrl}/change-language`, { language }).subscribe();
    }
    this.pluralRules = new Intl.PluralRules(language);
    this.loadLanguage(language);
  }

  translate(key: string, params: Record<string, any> = {}): string {
    const translations = this.translationsSubject.value;
    let translation = translations[key];

    if (!translation && typeof params['count'] === 'number') {
      const pluralKey = this.resolvePluralKey(key, params['count'], translations);
      if (pluralKey) {
        translation = translations[pluralKey];
      }
    }

    if (!translation) {
      translation = key;
    }

    Object.keys(params).forEach(param => {
      translation = translation.replace(new RegExp(`{${param}}`, 'g'), params[param]);
    });

    return translation;
  }

  getCurrentLanguage(): LanguageCode {
    return this.languageSubject.value;
  }

  private loadLanguage(language: LanguageCode) {
    const requests: Observable<Record<string, string>>[] = this.translationFiles.map((fileName) =>
      this.http
        .get(`/i18n/${language}/${fileName}.${language}.yaml`, { responseType: 'text' })
        .pipe(
          map((content) => this.parseYaml(content)),
          catchError(() => of<Record<string, string>>({}))
        )
    );

    forkJoin<Record<string, string>[]>(requests)
      .pipe(
        map((translationSets: Record<string, string>[]) =>
          translationSets.reduce((all, current) => ({ ...all, ...current }), {} as Record<string, string>)
        )
      )
      .subscribe((translations) => this.translationsSubject.next(translations));
  }

  private detectBrowserLanguage(): LanguageCode {
    const browserLang =
      (typeof navigator !== 'undefined' && (navigator.language || navigator.languages?.[0])) || '';
    return browserLang.toLowerCase().startsWith('en') ? 'en' : 'fr';
  }

  private updateDocumentLanguage(language: LanguageCode) {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('lang', language);
    }
  }

  private parseYaml(yaml: string): Record<string, string> {
    const lines = yaml.split(/\r?\n/);
    const result: Record<string, string> = {};
    const stack: { indent: number; key: string }[] = [];

    for (const rawLine of lines) {
      if (!rawLine.trim() || rawLine.trim().startsWith('#')) {
        continue;
      }

      const indentMatch = rawLine.match(/^(\s*)/);
      const indent = indentMatch ? indentMatch[1].length : 0;
      const trimmed = rawLine.trim();

      while (stack.length && indent <= stack[stack.length - 1].indent) {
        stack.pop();
      }

      if (!trimmed.includes(':')) {
        continue;
      }

      const [keyPart, ...rest] = trimmed.split(':');
      const key = keyPart.trim();
      const valueRaw = rest.join(':').trim();
      const pathParts = [...stack.map((s) => s.key), key];

      if (!valueRaw) {
        stack.push({ indent, key });
        continue;
      }

      let value = valueRaw;
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.substring(1, value.length - 1);
      }

      result[pathParts.join('.')] = value;
    }

    return result;
  }

  private resolvePluralKey(key: string, count: number, translations: Record<string, string>): string | null {
    if (!Number.isFinite(count) || !this.pluralRules) {
      return null;
    }

    const category = this.pluralRules.select(count);
    const directKey = `${key}.${category}`;
    if (translations[directKey]) {
      return directKey;
    }

    const otherKey = `${key}.other`;
    if (translations[otherKey]) {
      return otherKey;
    }

    return null;
  }
}
