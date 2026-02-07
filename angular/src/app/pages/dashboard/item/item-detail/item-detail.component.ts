import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {ItemService} from '../../../../services/item.service';
import {ItemDetail} from '../../../../models/item.model';

@Component({
  selector: 'app-item-detail',
  standalone: true,
  imports: [],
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
