import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, NavigationEnd, Router, RouterModule} from '@angular/router';
import {Title} from '@angular/platform-browser';
import {filter, map, mergeMap} from 'rxjs/operators';
import {NotificationComponent} from './components/notification/notification.component';
import {TranslationService} from './services/translation.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterModule,
    NotificationComponent,
  ],
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit {
  title = 'SnippetsVault';
  private currentTitleKey: string | null = null;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private titleService: Title,
    private translationService: TranslationService
  ) {}

  ngOnInit() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(() => this.activatedRoute),
      map(route => {
        while (route.firstChild) {
          route = route.firstChild;
        }
        return route;
      }),
      mergeMap(route => route.data)
    ).subscribe(data => {
      this.currentTitleKey = data['titleKey'];
      this.updateTitle();
    });

    this.translationService.translations$.subscribe(() => {
      this.updateTitle();
    });
  }

  private updateTitle() {
    if (this.currentTitleKey) {
      const translatedTitle = this.translationService.translate(this.currentTitleKey);
      this.titleService.setTitle(translatedTitle);
    } else {
      this.titleService.setTitle(this.title);
    }
  }
}
