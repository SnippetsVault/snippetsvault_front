import {Pipe, PipeTransform} from '@angular/core';
import {TranslationService} from '../services/translation.service';

@Pipe({
  name: 'timeAgo',
  standalone: true,
  pure: false
})
export class TimeAgoPipe implements PipeTransform {
  constructor(private translationService: TranslationService) {
  }

  transform(dateString: string): string {

    if (!dateString) {
      return this.translationService.translate('common.time_ago.minutes', {count: 0});
    }

    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return this.translationService.translate('common.time_ago.minutes', {count: 0});
    }

    const now = new Date();
    const diff = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));

    if (diff < 3600) {
      const minutes = Math.max(1, Math.floor(diff / 60));
      return this.translationService.translate('common.time_ago.minutes', {count: minutes});
    }

    if (diff < 86400) {
      const hours = Math.max(1, Math.floor(diff / 3600));
      return this.translationService.translate('common.time_ago.hours', {count: hours});
    }

    const days = Math.max(1, Math.floor(diff / 86400));

    if (days === 1) {
      return this.translationService.translate('common.time_ago.yesterday', {count: 1});
    }

    if (days < 7) {
      return this.translationService.translate('common.time_ago.days', {count: days});
    }

    const weeks = Math.max(1, Math.floor(days / 7));
    if (weeks < 4) {
      return this.translationService.translate('common.time_ago.weeks', {count: weeks});
    }

    const months = Math.max(1, Math.floor(days / 30));
    if (months < 12) {
      return this.translationService.translate('common.time_ago.months', {count: months});
    }

    const years = Math.max(1, Math.floor(days / 365));
    return this.translationService.translate('common.time_ago.years', {count: years});
  }
}
