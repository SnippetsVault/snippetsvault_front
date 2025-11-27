import {Component} from '@angular/core';
import {RouterModule} from '@angular/router';
import {NotificationContainerComponent} from './components/notification/notification-container/notification-container.component';
import {BlockLoadingComponent} from './components/spinner/block-loading/block-loading.component';
import {AsyncPipe} from '@angular/common';
import {LoadingService} from './services/loading.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterModule,
    NotificationContainerComponent,
    BlockLoadingComponent,
    AsyncPipe,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'SnippetsVault';

  constructor(public loadingService: LoadingService) {}
}
