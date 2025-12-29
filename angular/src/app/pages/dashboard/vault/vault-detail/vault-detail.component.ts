import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {VaultService} from '../../../../services/vault.service';
import {VaultDetail} from '../../../../models/vault.model';
import {ButtonComponent} from '../../../../components/button/button.component';
import {LabelComponent} from '../../../../components/label/label.component';
import {TranslatePipe} from '../../../../pipe/translate.pipe';

@Component({
  selector: 'app-vault-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonComponent, LabelComponent, TranslatePipe],
  templateUrl: './vault-detail.component.html'
})
export class VaultDetailComponent implements OnInit {
  vault: VaultDetail | null = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private vaultService: VaultService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.vaultService.getVault(id).subscribe({
        next: (vault) => {
          this.vault = vault;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.router.navigate(['/dashboard']);
        }
      });
    }
  }
}
