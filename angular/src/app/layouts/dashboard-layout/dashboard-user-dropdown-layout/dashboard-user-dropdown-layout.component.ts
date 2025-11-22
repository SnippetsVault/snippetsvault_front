import {Component, OnDestroy} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {DropdownComponent} from '../../../components/dropdown/dropdown.component';
import {DropdownItemTwoComponent} from '../../../components/dropdown/dropdown-item/dropdown-item.component-two';
import {HeaderDropdownService} from '../../../services/header-dropdown.service';
import {Subscription} from 'rxjs';

@Component({
  selector: 'app-dashboard-user-dropdown-layout',
  templateUrl: './dashboard-user-dropdown-layout.component.html',
  imports: [CommonModule, RouterModule, DropdownComponent, DropdownItemTwoComponent]
})
export class DashboardUserDropdownLayoutComponent implements OnDestroy {
  isOpen = false;
  private dropdownSub?: Subscription;

  constructor(private headerDropdownService: HeaderDropdownService) {
    this.dropdownSub = this.headerDropdownService.currentOpen$.subscribe((open) => {
      this.isOpen = open === 'user';
    });
  }

  toggleDropdown() {
    this.headerDropdownService.toggle('user');
  }

  closeDropdown() {
    this.headerDropdownService.close('user');
  }

  ngOnDestroy() {
    this.dropdownSub?.unsubscribe();
  }
}
