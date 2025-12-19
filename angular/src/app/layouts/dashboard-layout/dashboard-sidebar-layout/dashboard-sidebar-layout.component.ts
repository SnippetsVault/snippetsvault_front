import {CommonModule} from '@angular/common';
import {Component, ChangeDetectorRef, OnInit, OnDestroy} from '@angular/core';
import {NavigationEnd, Router, RouterModule} from '@angular/router';
import {Subscription, Observable, finalize} from 'rxjs';
import {SidebarService} from '../../../services/sidebar.service';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {TranslationService} from '../../../services/translation.service';
import {VaultService} from '../../../services/vault.service';
import {VaultSummary} from '../../../models/vault.model';
import {ResponseService} from '../../../services/response.service';
import {VaultCreateModalComponent} from '../../../modals/vault-create-modal/vault-create-modal.component';

type NavItem = {
  name: string;
  fallback: string;
  icon: string;
  path?: string;
  new?: boolean;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

type NavGroup = {
  id: string;
  prefix: string;
  titleKey: string;
  fallback: string;
  items: NavItem[];
};

@Component({
  selector: 'app-dashboard-sidebar-layout',
  imports: [
    CommonModule,
    RouterModule,
    TranslatePipe,
    VaultCreateModalComponent,
  ],
  templateUrl: './dashboard-sidebar-layout.component.html',
})
export class DashboardSidebarLayoutComponent implements OnInit, OnDestroy {

  navItems: NavItem[] = [
    {
      icon: 'mdi-view-grid-outline',
      name: "sidebar.groups.menu.dashboard",
      fallback: "Dashboard",
      path: "/dashboard"
    },
    {
      icon: 'mdi-safe-square-outline',
      name: "vault.list.title",
      fallback: "Vaults",
      path: "/dashboard/vaults"
    },
    {
      icon: 'mdi-account-group-outline',
      name: "team.list.title",
      fallback: "Teams",
      path: "/dashboard/teams"
    },
    {
      icon: 'mdi-file-document-outline',
      name: "item.list.title",
      fallback: "Items",
      path: "/dashboard/items"
    },
  ];

  navGroups: NavGroup[] = [];
  openSubmenu: string | null | number = null;
  subMenuHeights: { [key: string]: number } = {};
  isVaultModalOpen = false;
  isLoadingVaults = false;

  private vaultNavItems: NavItem[] = [];
  private readonly vaultIcon = 'mdi-safe-square-outline';

  readonly isExpanded$: Observable<boolean>;
  readonly isMobileOpen$: Observable<boolean>;

  private subscription: Subscription = new Subscription();

  constructor(
    public sidebarService: SidebarService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private translationService: TranslationService,
    private vaultService: VaultService,
    private responseService: ResponseService,
  ) {
    this.isExpanded$ = this.sidebarService.isExpanded$;
    this.isMobileOpen$ = this.sidebarService.isMobileOpen$;
    this.navGroups = this.buildNavGroups();
  }

  ngOnInit() {
    this.subscription.add(
      this.router.events.subscribe(event => {
        if (event instanceof NavigationEnd) {
          this.setActiveMenuFromRoute(this.router.url);
        }
      })
    );

    this.setActiveMenuFromRoute(this.router.url);
    this.loadVaults();
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  isActive(path?: string): boolean {
    if (!path) {
      return false;
    }

    return this.router.url === path;
  }

  toggleSubmenu(section: string, index: number) {
    const key = `${section}-${index}`;

    if (this.openSubmenu === key) {
      this.openSubmenu = null;
      this.subMenuHeights[key] = 0;
    } else {
      this.openSubmenu = key;

      setTimeout(() => {
        const el = document.getElementById(key);
        if (el) {
          this.subMenuHeights[key] = el.scrollHeight;
          this.cdr.detectChanges();
        }
      });
    }
  }

  private setActiveMenuFromRoute(currentUrl: string) {
    this.navGroups.forEach(group => {
      group.items.forEach((nav, i) => {
        if (nav.subItems) {
          nav.subItems.forEach(subItem => {
            if (currentUrl === subItem.path) {
              const key = `${group.prefix}-${i}`;
              this.openSubmenu = key;

              setTimeout(() => {
                const el = document.getElementById(key);
                if (el) {
                  this.subMenuHeights[key] = el.scrollHeight;
                  this.cdr.detectChanges();
                }
              });
            }
          });
        }
      });
    });
  }

  onSubmenuClick() {
    this.isMobileOpen$.subscribe(isMobile => {
      if (isMobile) {
        this.sidebarService.setMobileOpen(false);
      }
    }).unsubscribe();
  }

  onSingleMenuClick() {
    this.openSubmenu = null;
    this.subMenuHeights = {};

    this.isMobileOpen$.subscribe(isMobile => {
      if (isMobile) {
        this.sidebarService.setMobileOpen(false);
      }
    }).unsubscribe();
  }

  openVaultModal() {
    this.isVaultModalOpen = true;
  }

  closeVaultModal() {
    this.isVaultModalOpen = false;
  }

  handleVaultCreated() {
    this.isVaultModalOpen = false;
    this.loadVaults();
  }

  private buildNavGroups(): NavGroup[] {
    return [
      {
        id: 'main',
        prefix: 'main',
        titleKey: 'sidebar.groups.menu.title',
        fallback: 'Menu',
        items: this.navItems,
      },
      // {
      //   id: 'vaults',
      //   prefix: 'vaults',
      //   titleKey: 'sidebar.groups.vault.title',
      //   fallback: 'Vaults',
      //   items: this.vaultNavItems,
      // },
    ];
  }

  private loadVaults() {
    this.isLoadingVaults = true;
    this.vaultService.getPersonalVaults()
      .pipe(finalize(() => {
        this.isLoadingVaults = false;
      }))
      .subscribe({
        next: (vaults: VaultSummary[]) => {
          this.vaultNavItems = vaults.map((vault) => ({
            icon: this.vaultIcon,
            name: `vault.${vault.id}`,
            fallback: vault.name,
          }));
          this.navGroups = this.buildNavGroups();
        },
        error: (error) => {
          this.responseService.notifyError(error, 'response.vault.load.failed');
        },
      });
  }

}
