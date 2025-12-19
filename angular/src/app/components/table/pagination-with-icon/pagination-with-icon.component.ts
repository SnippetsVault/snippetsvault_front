import {Component, Input, Output, EventEmitter} from '@angular/core';
import {CommonModule} from '@angular/common';

@Component({
  selector: 'app-pagination-with-icon',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination-with-icon.component.html',
  styles: ``
})
export class PaginationWithIconComponent {
  @Input() totalPages: number = 1;
  @Input() initialPage: number = 1;
  @Output() pageChange = new EventEmitter<number>();

  currentPage: number = this.initialPage;
  pages: number[] = [];
  startPage: number = 1;
  endPage: number = 1;

  ngOnInit() {
    this.currentPage = this.initialPage;
    this.updatePages();
  }

  ngOnChanges() {
    this.updatePages();
  }

  handlePageChange(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePages();
    this.pageChange.emit(page);
  }

  private updatePages() {
    const pagesToShow = 5;
    this.startPage = Math.max(1, this.currentPage - Math.floor(pagesToShow / 2));
    this.endPage = Math.min(this.totalPages, this.startPage + pagesToShow - 1);

    this.pages = [];
    for (let i = this.startPage; i <= this.endPage; i++) {
      this.pages.push(i);
    }
  }
}
