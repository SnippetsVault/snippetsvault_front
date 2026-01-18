import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {ButtonComponent} from '../../../../components/button/button.component';
import {LabelComponent} from '../../../../components/label/label.component';
import {ReactiveFormsModule} from '@angular/forms';
import {DataTableComponent} from '../../../../components/table/data-table/data-table.component';
import {TableColumn} from '../../../../components/table/table.model';
import {VaultDetail} from '../../../../models/vault.model';
import {VaultService} from '../../../../services/vault.service';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {TimeAgoPipe} from '../../../../pipe/time-ago.pipe';
import {TranslationService} from '../../../../services/translation.service';

export type VaultItemType = 'Variable' | 'Secret' | 'File' | 'Snippet';

export interface VaultItem {
  id: number;
  key: string;
  value: string;
  type: VaultItemType;
  lastModified: string;
  revealed?: boolean;
}

@Component({
  selector: 'app-vault-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ButtonComponent,
    LabelComponent,
    ReactiveFormsModule,
    DataTableComponent,
    TranslatePipe,
    TimeAgoPipe
  ],
  templateUrl: './vault-detail.component.html',
})
export class VaultDetailComponent implements OnInit {
  @ViewChild('keyTemplate', {static: true}) keyTemplate!: TemplateRef<any>;
  @ViewChild('valueTemplate', {static: true}) valueTemplate!: TemplateRef<any>;
  @ViewChild('typeTemplate', {static: true}) typeTemplate!: TemplateRef<any>;
  @ViewChild('actionsTemplate', {static: true}) actionsTemplate!: TemplateRef<any>;

  vault: VaultDetail | null = null;
  isLoading = false;
  recentColumns: TableColumn[] = [];

  recentItems: VaultItem[] = [
    {
      id: 1,
      key: 'DATABASE_URL',
      value: 'postgres://user:pass@host:port/db',
      type: 'Variable',
      lastModified: '2h ago',
    },
    {
      id: 2,
      key: 'STRIPE_PUBLIC_KEY',
      value: 'pk_test_51H...',
      type: 'Secret',
      lastModified: '1 day ago',
      revealed: false,
    },
    {
      id: 3,
      key: 'Login Command',
      value: 'ssh -i "key.pem" user@server.com',
      type: 'Snippet',
      lastModified: '3 days ago',
    },
    {
      id: 4,
      key: 'nginx.conf',
      value: '/etc/nginx/nginx.conf',
      type: 'File',
      lastModified: '1 week ago',
    },
    {
      id: 5,
      key: 'API_ENDPOINT',
      value: 'https://api.example.com/v1',
      type: 'Variable',
      lastModified: '2 weeks ago',
    },
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private vaultService: VaultService,
    private translationService: TranslationService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.vaultService.getVault(id).subscribe({
        next: (vault) => {
          this.vault = vault;
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
          this.router.navigate(['/dashboard']);
        }
      });
    }

    this.updateColumns();
    this.translationService.translations$.subscribe(() => {
      this.updateColumns();
    });
  }

  private updateColumns() {
    this.recentColumns = [
      {header: this.translationService.translate('vault.detail.columns.key'), field: 'key', type: 'template', template: this.keyTemplate},
      {header: this.translationService.translate('vault.detail.columns.value'), field: 'value', type: 'template', template: this.valueTemplate},
      {header: this.translationService.translate('vault.detail.columns.type'), field: 'type', type: 'template', template: this.typeTemplate},
      {header: this.translationService.translate('vault.detail.columns.last_modified'), field: 'lastModified', type: 'text'},
      {header: this.translationService.translate('vault.detail.columns.actions'), field: 'actions', type: 'template', template: this.actionsTemplate}
    ];
  }

  toggleSecret(item: VaultItem): void {
    if (item.type === 'Secret') {
      item.revealed = !item.revealed;
    }
  }
}
