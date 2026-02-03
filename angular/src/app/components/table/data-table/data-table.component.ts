import { Component, EventEmitter, Input, Output, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaginationWithIconComponent } from '../pagination-with-icon/pagination-with-icon.component';
import { FormsModule } from '@angular/forms';
import { TableAction, TableColumn } from '../table.model';
import { TranslatePipe } from '../../../pipe/translate.pipe';
import { RouterLink } from '@angular/router';
import { TranslationService } from '../../../services/translation.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [
    CommonModule,
    PaginationWithIconComponent,
    FormsModule,
    TranslatePipe,
    RouterLink
  ],
  templateUrl: './data-table.component.html',
  styles: ``
})
export class DataTableComponent implements OnInit, OnDestroy {
  @Input() data: any[] = [];
  @Input() columns: TableColumn[] = [];
  @Input() actions: TableAction[] = [];
  @Input() totalItems: number = 0;
  @Input() itemsPerPage: number = 10;
  @Input() currentPage: number = 1;
  @Input() isLoading: boolean = false;
  @Input() showHeader: boolean = true;
  @Input() showFooter: boolean = true;
  @Input() noBorder: boolean = false;

  @Output() pageChange = new EventEmitter<number>();
  @Output() itemsPerPageChange = new EventEmitter<number>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() sortChange = new EventEmitter<{ key: string, order: 'asc' | 'desc' }>();

  sortKey: string = '';
  sortOrder: 'asc' | 'desc' = 'asc';
  searchTerm: string = '';

  dateFormat: string = 'mediumDate';
  dateTimeFormat: string = 'short';
  private langSub: Subscription | null = null;

  constructor(private translationService: TranslationService) { }

  ngOnInit() {
    this.langSub = this.translationService.language$.subscribe(lang => {
      if (lang === 'fr') {
        this.dateFormat = 'dd/MM/y';
        this.dateTimeFormat = 'dd/MM/y HH:mm';
      } else {
        this.dateFormat = 'MMM d, y';
        this.dateTimeFormat = 'M/d/yy, h:mm a';
      }
    });
  }

  ngOnDestroy() {
    if (this.langSub) {
      this.langSub.unsubscribe();
    }
  }

  get filteredAndSortedData() {
    let processedData = [...this.data];

    if (this.searchTerm) {
      processedData = processedData.filter((item) =>
        Object.values(item).some(
          (value) =>
            typeof value === 'string' &&
            value.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            (typeof value === 'object' && value && (value as any).name && (value as any).name.toLowerCase().includes(this.searchTerm.toLowerCase()))
        )
      );
    }

    if (this.sortKey) {
      processedData.sort((a, b) => {
        const valA = this.getCellValue(a, this.sortKey);
        const valB = this.getCellValue(b, this.sortKey);

        if (typeof valA === 'string' && typeof valB === 'string') {
          return this.sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }

        if (typeof valA === 'number' && typeof valB === 'number') {
          return this.sortOrder === 'asc' ? valA - valB : valB - valA;
        }

        return 0;
      });
    }

    return processedData;
  }

  get totalPages() {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  get startIndex() {
    return (this.currentPage - 1) * this.itemsPerPage;
  }

  get endIndex() {
    return Math.min(this.startIndex + this.itemsPerPage, this.totalItems);
  }

  get currentData() {
    if (this.data.length > this.itemsPerPage) {
      return this.filteredAndSortedData.slice(this.startIndex, this.endIndex);
    }

    return this.filteredAndSortedData;
  }

  handlePageChange(page: number) {
    this.pageChange.emit(page);
    this.currentPage = page;
  }

  handleSort(key: string) {
    if (this.sortKey === key) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = key;
      this.sortOrder = 'asc';
    }
    this.sortChange.emit({ key: this.sortKey, order: this.sortOrder });
  }

  onItemsPerPageChange() {
    this.itemsPerPageChange.emit(this.itemsPerPage);
    this.currentPage = 1;
  }

  onSearchChange() {
    this.searchChange.emit(this.searchTerm);
    this.currentPage = 1;
  }

  getCellValue(row: any, field: string): any {
    return field.split('.').reduce((obj, key) => obj?.[key], row);
  }

  parseDate(dateString: string): Date | null {
    if (!dateString) return null;

    let date = new Date(dateString);
    if (!isNaN(date.getTime())) return date;

    const parts = dateString.split(' ');
    if (parts.length >= 1) {
      const dateParts = parts[0].split('/');
      if (dateParts.length === 3) {
        const day = parseInt(dateParts[0], 10);
        const month = parseInt(dateParts[1], 10) - 1;
        const year = parseInt(dateParts[2], 10);

        let hours = 0, minutes = 0, seconds = 0;
        if (parts.length > 1) {
          const timeParts = parts[1].split(':');
          if (timeParts.length >= 2) {
            hours = parseInt(timeParts[0], 10);
            minutes = parseInt(timeParts[1], 10);
            if (timeParts.length > 2) {
              seconds = parseInt(timeParts[2], 10);
            }
          }
        }

        date = new Date(year, month, day, hours, minutes, seconds);
        if (!isNaN(date.getTime())) return date;
      }
    }

    return null;
  }

  getBadgeClasses(color: string): string {
    const colorClasses: Record<string, string> = {
      'green': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'yellow': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      'red': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      'blue': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'gray': 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
      'purple': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
    };
    return colorClasses[color] || colorClasses['gray'];
  }
}
