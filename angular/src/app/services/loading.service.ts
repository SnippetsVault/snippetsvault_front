import {Injectable} from '@angular/core';
import {BehaviorSubject} from 'rxjs';

@Injectable({providedIn: 'root'})
export class LoadingService {
  private readonly counterSubject = new BehaviorSubject<number>(0);
  readonly isLoading$ = this.counterSubject.asObservable();

  start() {
    this.counterSubject.next(this.counterSubject.value + 1);
  }

  stop() {
    const next = this.counterSubject.value - 1;
    this.counterSubject.next(next > 0 ? next : 0);
  }
}
