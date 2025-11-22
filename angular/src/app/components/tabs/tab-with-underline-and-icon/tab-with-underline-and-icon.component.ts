import {CommonModule} from '@angular/common';
import {Component} from '@angular/core';

@Component({
  selector: 'app-tab-with-underline-and-icon',
  imports: [
    CommonModule,
  ],
  templateUrl: './tab-with-underline-and-icon.component.html',
  styles: ``
})
export class TabWithUnderlineAndIconComponent {

  activeTabId = 'overview';

  tabData = [
    {
      id: "overview",
      label: "Overview",
      icon: 'mdi-view-grid-outline',
      content:
        "Overview ipsum dolor sit amet consectetur. Non vitae facilisis urna tortor placerat egestas donec. Faucibus diam gravida enim elit lacus a. Tincidunt fermentum condimentum quis et a et tempus. Tristique urna nisi nulla elit sit libero scelerisque ante.",
    },
    {
      id: "notification",
      label: "Notification",
      icon: 'mdi-bell-outline',
      content:
        "Notification ipsum dolor sit amet consectetur. Non vitae facilisis urna tortor placerat egestas donec. Faucibus diam gravida enim elit lacus a. Tincidunt fermentum condimentum quis et a et tempus. Tristique urna nisi nulla elit sit libero scelerisque ante.",
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: 'mdi-chart-box-outline',
      content:
        "Analytics ipsum dolor sit amet consectetur. Non vitae facilisis urna tortor placerat egestas donec. Faucibus diam gravida enim elit lacus a. Tincidunt fermentum condimentum quis et a et tempus. Tristique urna nisi nulla elit sit libero scelerisque ante.",
    },
    {
      id: "customers",
      label: "Customers",
      icon: 'mdi-account-group-outline',
      content:
        "Customers ipsum dolor sit amet consectetur. Non vitae facilisis urna tortor placerat egestas donec. Faucibus diam gravida enim elit lacus a. Tincidunt fermentum condimentum quis et a et tempus. Tristique urna nisi nulla elit sit libero scelerisque ante.",
    },
  ];

  setActiveTab(tabId: string) {
    this.activeTabId = tabId;
  }

  isActive(tabId: string): boolean {
    return this.activeTabId === tabId;
  }

}
