import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, Router} from '@angular/router';
import {VaultService} from '../../../../services/vault.service';
import {VaultDetail} from '../../../../models/vault.model';

@Component({
  selector: 'app-vault-detail',
  standalone: true,
  imports: [CommonModule],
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
