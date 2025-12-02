import {Injectable} from '@angular/core';
import {BehaviorSubject} from 'rxjs';

@Injectable({providedIn: 'root'})
export class LayoutService {
  private headerOffsetSubject = new BehaviorSubject<number>(0);
  readonly headerOffset$ = this.headerOffsetSubject.asObservable();

  setHeaderOffset(offset: number) {
    this.headerOffsetSubject.next(offset);
  }

  clearHeaderOffset() {
    this.headerOffsetSubject.next(0);
  }
}
