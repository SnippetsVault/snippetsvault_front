import {Injectable} from '@angular/core';
import {BehaviorSubject} from 'rxjs';

type DropdownName = 'language' | 'notification' | 'user';

@Injectable({providedIn: 'root'})
export class HeaderDropdownService {
  private currentOpenSubject = new BehaviorSubject<DropdownName | null>(null);
  readonly currentOpen$ = this.currentOpenSubject.asObservable();

  toggle(name: DropdownName) {
    const next = this.currentOpenSubject.value === name ? null : name;
    this.currentOpenSubject.next(next);
  }

  close(name: DropdownName) {
    if (this.currentOpenSubject.value === name) {
      this.currentOpenSubject.next(null);
    }
  }
}
