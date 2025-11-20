import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {DropdownComponent} from '../../../components/dropdown/dropdown.component';
import {DropdownItemTwoComponent} from '../../../components/dropdown/dropdown-item/dropdown-item.component-two';

@Component({
  selector: 'app-dashboard-user-dropdown-layout',
  templateUrl: './dashboard-user-dropdown-layout.component.html',
  imports: [CommonModule, RouterModule, DropdownComponent, DropdownItemTwoComponent]
})
export class DashboardUserDropdownLayoutComponent {
  isOpen = false;

  toggleDropdown() {
    this.isOpen = !this.isOpen;
  }

  closeDropdown() {
    this.isOpen = false;
  }
}
