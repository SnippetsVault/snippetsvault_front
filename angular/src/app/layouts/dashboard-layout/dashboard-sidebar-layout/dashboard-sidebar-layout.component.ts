import {CommonModule} from '@angular/common';
import {Component, ChangeDetectorRef, OnInit, OnDestroy} from '@angular/core';
import {NavigationEnd, Router, RouterModule} from '@angular/router';
import {Subscription, Observable, finalize} from 'rxjs';
import {SidebarService} from '../../../services/sidebar.service';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {TranslationService} from '../../../services/translation.service';
import {VaultService} from '../../../services/vault.service';
import {ResponseService} from '../../../services/response.service';
import {VaultCreateModalComponent} from '../../../modals/vault-create-modal/vault-create-modal.component';
import {WorkspaceService} from '../../../services/workspace.service';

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
  titleKey?: string;
  title?: string;
  fallback: string;
  items: NavItem[];
  teamId?: string;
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
  ];

  navGroups: NavGroup[] = [];
  openSubmenu: string | null | number = null;
  subMenuHeights: { [key: string]: number } = {};
  isVaultModalOpen = false;
  isLoadingVaults = false;
  selectedTeamId: string | null = null;

  private vaultNavItems: NavItem[] = [];
  private teamVaultGroups: NavGroup[] = [];
  private readonly vaultIcon = 'mdi-safe-square-outline';

  readonly isExpanded$: Observable<boolean>;
  readonly isMobileOpen$: Observable<boolean>;

  private subscription: Subscription = new Subscription();

  constructor(
    public sidebarService: SidebarService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private translationService: TranslationService,
    private workspaceService: WorkspaceService,
  ) {
    this.isExpanded$ = this.sidebarService.isExpanded$;
    this.isMobileOpen$ = this.sidebarService.isMobileOpen$;
    this.navGroups = this.buildNavGroups();
  }

  t(key: string, fallback: string): string {
    const translated = this.translationService.translate(key);
    return translated === key ? fallback : translated;
  }

  ngOnInit() {
    this.subscription.add(
      this.router.events.subscribe(event => {
        if (event instanceof NavigationEnd) {
          this.setActiveMenuFromRoute(this.router.url);
        }
      })
    );

    this.subscription.add(
      this.workspaceService.vaults$.subscribe(vaults => {
        this.vaultNavItems = vaults.map((vault) => ({
          icon: this.vaultIcon,
          name: vault.isDefault ? 'vault.default_personal' : vault.name,
          fallback: vault.name,
          path: `/dashboard/vaults/${vault.id}`
        }));
        this.navGroups = this.buildNavGroups();
      })
    );

    this.subscription.add(
      this.workspaceService.teamVaults$.subscribe(teamGroups => {
        this.teamVaultGroups = teamGroups.map(group => ({
          id: `team-${group.teamId}`,
          prefix: `team-${group.teamId}`,
          title: group.teamName,
          fallback: group.teamName,
          teamId: group.teamId,
          items: group.vaults.map(vault => ({
            icon: this.vaultIcon,
            name: vault.isDefault ? 'vault.default_team' : vault.name,
            fallback: vault.name,
            path: `/dashboard/vaults/${vault.id}`
          }))
        }));
        this.navGroups = this.buildNavGroups();
      })
    );

    this.subscription.add(
      this.workspaceService.isLoadingVaults$.subscribe(isLoading => {
        this.isLoadingVaults = isLoading;
      })
    );

    this.setActiveMenuFromRoute(this.router.url);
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

  openVaultModal(teamId?: string) {
    this.selectedTeamId = teamId || null;
    this.isVaultModalOpen = true;
  }

  closeVaultModal() {
    this.isVaultModalOpen = false;
    this.selectedTeamId = null;
  }

  handleVaultCreated() {
    this.isVaultModalOpen = false;
    this.selectedTeamId = null;
    this.workspaceService.refreshVaults();
  }

  private buildNavGroups(): NavGroup[] {
    const groups: NavGroup[] = [
      {
        id: 'main',
        prefix: 'main',
        titleKey: 'sidebar.groups.menu.title',
        fallback: 'Menu',
        items: this.navItems,
      }
    ];

    if (this.workspaceService.currentMode === 'PERSONAL' && this.vaultNavItems.length > 0) {
      groups.push({
        id: 'vaults',
        prefix: 'vaults',
        titleKey: 'sidebar.groups.vaults',
        fallback: 'Vaults',
        items: this.vaultNavItems,
      });
    } else if (this.workspaceService.currentMode === 'TEAMS' && this.teamVaultGroups.length > 0) {
      groups.push(...this.teamVaultGroups);
    }

    return groups;
  }

}
