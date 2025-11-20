import {CommonModule} from '@angular/common';
import {Component} from '@angular/core';
import {RouterModule} from '@angular/router';
import {DropdownComponent} from '../../../components/dropdown/dropdown.component';
import {DropdownItemComponent} from '../../../components/dropdown/dropdown-item/dropdown-item.component';

@Component({
  selector: 'app-dashboard-notification-dropdown-layout',
  templateUrl: './dashboard-notification-dropdown-layout.component.html',
  imports: [CommonModule, RouterModule, DropdownComponent, DropdownItemComponent]
})
export class DashboardNotificationDropdownLayoutComponent {
  isOpen = false;
  notifying = true;

  toggleDropdown() {
    this.isOpen = !this.isOpen;
    this.notifying = false;
  }

  closeDropdown() {
    this.isOpen = false;
  }
}
