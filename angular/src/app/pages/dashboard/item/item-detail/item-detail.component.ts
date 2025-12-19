import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {ItemService} from '../../../../services/item.service';
import {ItemDetail} from '../../../../models/item.model';
import {ButtonComponent} from '../../../../components/button/button.component';
import {LabelComponent} from '../../../../components/label/label.component';
import {TranslatePipe} from '../../../../pipe/translate.pipe';

@Component({
  selector: 'app-item-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonComponent, LabelComponent, TranslatePipe],
  templateUrl: './item-detail.component.html'
})
export class ItemDetailComponent implements OnInit {
  item: ItemDetail | null = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private itemService: ItemService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.itemService.getItem(id).subscribe({
        next: (item) => {
          this.item = item;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
    }
  }
}
