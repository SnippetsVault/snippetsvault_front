import {CommonModule} from '@angular/common';
import {Component, OnDestroy} from '@angular/core';
import {RouterModule} from '@angular/router';
import {DropdownComponent} from '../../../components/dropdown/dropdown.component';
import {DropdownItemComponent} from '../../../components/dropdown/dropdown-item/dropdown-item.component';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {HeaderDropdownService} from '../../../services/header-dropdown.service';
import {Subscription} from 'rxjs';

@Component({
  selector: 'app-dashboard-notification-dropdown-layout',
  templateUrl: './dashboard-notification-dropdown-layout.component.html',
  imports: [CommonModule, RouterModule, DropdownComponent, DropdownItemComponent, TranslatePipe]
})
export class DashboardNotificationDropdownLayoutComponent implements OnDestroy {
  isOpen = false;
  notifying = true;
  private dropdownSub?: Subscription;

  constructor(
    private headerDropdownService: HeaderDropdownService
  ) {
    this.dropdownSub = this.headerDropdownService.currentOpen$.subscribe((open) => {
      this.isOpen = open === 'notification';
    });
  }

  toggleDropdown() {
    this.headerDropdownService.toggle('notification');
    this.notifying = false;
  }

  closeDropdown() {
    this.headerDropdownService.close('notification');
  }

  ngOnDestroy() {
    this.dropdownSub?.unsubscribe();
  }
}
