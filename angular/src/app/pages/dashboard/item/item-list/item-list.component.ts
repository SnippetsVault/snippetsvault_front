import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ItemService} from '../../../../services/item.service';
import {ItemSummary} from '../../../../models/item.model';
import {RouterLink} from '@angular/router';
import {ButtonComponent} from '../../../../components/button/button.component';
import {LabelComponent} from '../../../../components/label/label.component';
import {TranslatePipe} from '../../../../pipe/translate.pipe';

@Component({
  selector: 'app-item-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonComponent, LabelComponent, TranslatePipe],
  templateUrl: './item-list.component.html'
})
export class ItemListComponent implements OnInit {
  items: ItemSummary[] = [];

  constructor(private itemService: ItemService) {}

  ngOnInit(): void {
    this.itemService.getItems().subscribe(items => {
      this.items = items;
    });
  }
}
