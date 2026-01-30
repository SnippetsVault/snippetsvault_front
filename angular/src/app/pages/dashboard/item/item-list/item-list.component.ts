import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ItemService } from '../../../../services/item.service';
import { ItemSummary } from '../../../../models/item.model';
import { RouterLink } from '@angular/router';
import { ButtonComponent } from '../../../../components/button/button.component';
import { LabelComponent } from '../../../../components/label/label.component';
import { TranslatePipe } from '../../../../pipe/translate.pipe';
import { DataTableComponent } from '../../../../components/table/data-table/data-table.component';
import { TableAction, TableColumn } from '../../../../components/table/table.model';
import { ItemCreateModalComponent } from '../../../../modals/item-create-modal/item-create-modal.component';

@Component({
  selector: 'app-item-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonComponent,
    LabelComponent,
    TranslatePipe,
    DataTableComponent,
    ItemCreateModalComponent
  ],
  templateUrl: './item-list.component.html'
})
export class ItemListComponent implements OnInit {
  items: ItemSummary[] = [];
  isLoading = true;
  isCreateModalOpen = false;

  @ViewChild('typeTemplate', { static: true }) typeTemplate!: TemplateRef<any>;
  @ViewChild('tagsTemplate', { static: true }) tagsTemplate!: TemplateRef<any>;

  columns: TableColumn[] = [];
  actions: TableAction[] = [
    {
      label: 'item.list.columns.actions',
      link: (row) => [row.id]
    }
  ];

  constructor(private itemService: ItemService) {
  }

  ngOnInit(): void {
    this.columns = [
      { header: 'item.list.columns.name', field: 'name', isMain: true },
      { header: 'item.list.columns.item_type', field: 'type', type: 'template', template: this.typeTemplate },
      { header: 'item.list.columns.tags', field: 'tags', type: 'template', template: this.tagsTemplate },
      { header: 'item.list.columns.created_at', field: 'createdAt', type: 'date' }
    ];

    this.loadItems();
  }

  loadItems() {
    this.isLoading = true;
    this.itemService.getItems().subscribe({
      next: (items) => {
        this.items = items;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  openCreateModal() {
    this.isCreateModalOpen = true;
  }

  closeCreateModal() {
    this.isCreateModalOpen = false;
  }

  onItemCreated() {
    this.closeCreateModal();
    this.loadItems();
  }
}
