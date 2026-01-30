import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataTableComponent } from '../../../components/table/data-table/data-table.component';
import { ItemService } from '../../../services/item.service';
import { ItemSummary } from '../../../models/item.model';
import { TableAction, TableColumn } from '../../../components/table/table.model';
import { TranslatePipe } from '../../../pipe/translate.pipe';

@Component({
  selector: 'app-archive',
  standalone: true,
  imports: [CommonModule, DataTableComponent, TranslatePipe],
  templateUrl: './archive.component.html',
  styles: ``
})
export class ArchiveComponent implements OnInit {
  items: ItemSummary[] = [];
  isLoading = true;

  columns: TableColumn[] = [
    { field: 'name', header: 'item.list.columns.name' },
    { field: 'type', header: 'item.list.columns.item_type' },
    { field: 'updatedAt', header: 'item.list.columns.archived_at', type: 'date' }
  ];

  actions: TableAction[] = [
    {
      label: 'item.actions.restore',
      icon: 'refresh',
      click: (item) => this.restoreItem(item)
    }
  ];

  constructor(private itemService: ItemService) { }

  ngOnInit(): void {
    this.loadItems();
  }

  loadItems(): void {
    this.isLoading = true;
    this.itemService.getArchivedItems().subscribe({
      next: (data) => {
        this.items = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load archived items', err);
        this.isLoading = false;
      }
    });
  }

  restoreItem(item: any): void {
    this.itemService.restoreItem(item.id).subscribe({
      next: () => {
        this.items = this.items.filter(i => i.id !== item.id);
      },
      error: (err) => console.error('Failed to restore item', err)
    });
  }
}
