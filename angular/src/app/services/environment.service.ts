import {Injectable} from '@angular/core';
import {BehaviorSubject, map} from 'rxjs';
import {environment} from '../../environments/environment';

@Injectable({providedIn: 'root'})
export class EnvironmentService {
  private readonly configSubject = new BehaviorSubject<Record<string, string>>({
    API_BASE_URL: environment.apiUrl,
  });

  get(key: string, fallback = ''): string {
    return this.configSubject.value[key] ?? fallback;
  }
}
