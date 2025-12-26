import {Component, EventEmitter, Input, Output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {PaginationWithIconComponent} from '../pagination-with-icon/pagination-with-icon.component';
import {FormsModule} from '@angular/forms';
import {TableAction, TableColumn} from '../table.model';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {RouterLink} from '@angular/router';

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
export class DataTableComponent {
  @Input() data: any[] = [];
  @Input() columns: TableColumn[] = [];
  @Input() actions: TableAction[] = [];
  @Input() totalItems: number = 0;
  @Input() itemsPerPage: number = 10;
  @Input() currentPage: number = 1;
  @Input() isLoading: boolean = false;
  @Input() showHeader: boolean = true;
  @Input() showFooter: boolean = true;

  @Output() pageChange = new EventEmitter<number>();
  @Output() itemsPerPageChange = new EventEmitter<number>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() sortChange = new EventEmitter<{ key: string, order: 'asc' | 'desc' }>();

  sortKey: string = '';
  sortOrder: 'asc' | 'desc' = 'asc';
  searchTerm: string = '';

  get filteredAndSortedData() {
    // Note: This local filtering/sorting logic might need to be adjusted
    // if data is paginated from the backend.
    // Assuming 'data' passed here is the full dataset or the current page data.
    // If 'data' is only the current page, filtering/sorting here only affects the current page.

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

  // If data is already paginated from parent, we might just want to return data.
  // But keeping the logic consistent with the previous implementation:
  get currentData() {
      // If the data length matches itemsPerPage (or less for last page) and totalItems is larger,
      // it implies server-side pagination might be in place or intended.
      // However, the original component did client-side pagination.
      // Let's assume client-side pagination for now based on the inputs.

      // If we are receiving ALL data:
      if (this.data.length > this.itemsPerPage) {
          return this.filteredAndSortedData.slice(this.startIndex, this.endIndex);
      }

      // If we are receiving only the CURRENT PAGE data (server-side pagination pattern),
      // we should just return the filtered/sorted data.
      // Since the user didn't specify, and the previous code did slicing,
      // I will stick to slicing ONLY IF the data array is larger than itemsPerPage.
      // This is a heuristic.
      return this.filteredAndSortedData;
  }

  handlePageChange(page: number) {
    this.pageChange.emit(page);
    this.currentPage = page; // Update local state as well
  }

  handleSort(key: string) {
    if (this.sortKey === key) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = key;
      this.sortOrder = 'asc';
    }
    this.sortChange.emit({key: this.sortKey, order: this.sortOrder});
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

  // Helper to safely parse dates that might be in non-standard formats
  parseDate(dateString: string): Date | null {
      if (!dateString) return null;

      // Try standard parsing first
      let date = new Date(dateString);
      if (!isNaN(date.getTime())) return date;

      // Handle dd/MM/yyyy HH:mm:ss format
      // Example: "19/12/2025 21:04:23"
      const parts = dateString.split(' ');
      if (parts.length >= 1) {
          const dateParts = parts[0].split('/');
          if (dateParts.length === 3) {
              // Assumes dd/MM/yyyy
              const day = parseInt(dateParts[0], 10);
              const month = parseInt(dateParts[1], 10) - 1; // Months are 0-indexed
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
}
