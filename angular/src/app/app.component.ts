import {Component} from '@angular/core';
import {RouterModule} from '@angular/router';
import {NotificationComponent} from './components/notification/notification.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterModule,
    NotificationComponent,
    NotificationComponent,
  ],
  templateUrl: './app.component.html',
})
export class AppComponent {
  title = 'SnippetsVault';

  constructor() {}
}
