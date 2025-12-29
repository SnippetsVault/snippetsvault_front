import {CommonModule} from '@angular/common';
import {ChangeDetectorRef, Component, OnDestroy, OnInit} from '@angular/core';
import {NavigationEnd, Router, RouterModule} from '@angular/router';
import {Observable, Subscription} from 'rxjs';
import {SidebarService} from '../../../services/sidebar.service';
import {TranslatePipe} from '../../../pipe/translate.pipe';
import {TranslationService} from '../../../services/translation.service';
import {VaultCreateModalComponent} from '../../../modals/vault-create-modal/vault-create-modal.component';
import {WorkspaceMode, WorkspaceService} from '../../../services/workspace.service';
import {TeamService} from '../../../services/team.service';
import {TeamDetail} from '../../../models/team.model';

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

  navGroups: NavGroup[] = [];
  openSubmenu: string | null | number = null;
  subMenuHeights: { [key: string]: number } = {};
  isVaultModalOpen = false;
  isLoadingVaults = false;
  selectedTeamId: string | null = null;
  currentMode: WorkspaceMode = 'PERSONAL';
  activeTeamId: string | null = null;
  activeTeamName: string | null = null;
  teams: TeamDetail[] = [];

  readonly isExpanded$: Observable<boolean>;
  readonly isMobileOpen$: Observable<boolean>;

  private subscription: Subscription = new Subscription();

  constructor(
    public sidebarService: SidebarService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private translationService: TranslationService,
    private workspaceService: WorkspaceService,
    private teamService: TeamService
  ) {
    this.isExpanded$ = this.sidebarService.isExpanded$;
    this.isMobileOpen$ = this.sidebarService.isMobileOpen$;
  }

  t(key: string, fallback: string): string {
    const translated = this.translationService.translate(key);
    return translated === key ? fallback : translated;
  }

  ngOnInit() {
    this.currentMode = this.workspaceService.currentMode;
    this.checkActiveTeamFromUrl(this.router.url);

    this.subscription.add(
      this.router.events.subscribe(event => {
        if (event instanceof NavigationEnd) {
          this.checkActiveTeamFromUrl(this.router.url);
          this.setActiveMenuFromRoute(this.router.url);
        }
      })
    );

    this.subscription.add(
      this.workspaceService.mode$.subscribe(mode => {
        this.currentMode = mode;
        if (mode === 'PERSONAL') {
          this.activeTeamId = null;
          this.activeTeamName = null;
          if (this.router.url.includes('/teams/')) {
            this.router.navigate(['/dashboard']);
          }
        }
        this.updateNavGroups();
      })
    );

    this.subscription.add(
      this.workspaceService.isLoadingVaults$.subscribe(isLoading => {
        this.isLoadingVaults = isLoading;
      })
    );

    this.subscription.add(
      this.teamService.teamsWithDetails$.subscribe(teams => {
        this.teams = teams;
        this.updateActiveTeamName();
        this.updateNavGroups();
      })
    );

    this.updateNavGroups();
    this.setActiveMenuFromRoute(this.router.url);
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  private checkActiveTeamFromUrl(url: string) {
    const match = url.match(/\/teams\/([^\/]+)/);
    const isTeamsRoute = url.includes('/dashboard/teams');

    if (match) {
      this.activeTeamId = match[1];
      this.updateActiveTeamName();
      if (this.currentMode !== 'TEAMS') {
        this.workspaceService.setMode('TEAMS');
      }
    } else if (isTeamsRoute) {
      this.activeTeamId = null;
      this.activeTeamName = null;
      if (this.currentMode !== 'TEAMS') {
        this.workspaceService.setMode('TEAMS');
      }
    } else {
      if (this.currentMode === 'TEAMS') {
        const path = url.split('?')[0];
        if (path !== '/dashboard' && path !== '/') {
          this.workspaceService.setMode('PERSONAL');
        }
      }
      this.activeTeamId = null;
      this.activeTeamName = null;
    }
    this.updateNavGroups();
  }

  private updateActiveTeamName() {
    if (this.activeTeamId && this.teams.length > 0) {
      const team = this.teams.find(t => t.id === this.activeTeamId);
      this.activeTeamName = team ? team.name : null;
    } else {
      this.activeTeamName = null;
    }
  }

  isActive(path?: string): boolean {
    if (!path) {
      return false;
    }

    if (path === '/dashboard' || path === '/dashboard/vaults') {
      return this.router.url === path || this.router.url.startsWith(path + '?');
    }

    return this.router.url === path || this.router.url.startsWith(path + '/');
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

  private updateNavGroups() {
    this.navGroups = this.buildNavGroups();
  }

  private buildNavGroups(): NavGroup[] {
    if (this.currentMode === 'PERSONAL') {
      return [
        {
          id: 'personal',
          prefix: 'personal',
          titleKey: 'sidebar.groups.personal.title',
          fallback: 'Personnel',
          items: [
            {
              icon: 'mdi-view-dashboard-outline',
              name: "sidebar.menu.dashboard",
              fallback: "Tableau de bord",
              path: "/dashboard"
            },
            {
              icon: 'mdi-safe-square-outline',
              name: "sidebar.menu.my_vaults",
              fallback: "Mes coffres",
              path: "/dashboard/vaults"
            },
            {
              icon: 'mdi-history',
              name: "sidebar.menu.recent_activity",
              fallback: "Activité récente",
              path: "/dashboard/activity"
            },
            {
              icon: 'mdi-archive-outline',
              name: "sidebar.menu.archived",
              fallback: "Archive",
              path: "/dashboard/archived"
            },
            {
              icon: 'mdi-trash-can-outline',
              name: "sidebar.menu.deleted",
              fallback: "Récemment supprimé",
              path: "/dashboard/deleted"
            }
          ],
        }
      ];
    } else {
      if (!this.activeTeamId) {
        return [];
      }

      const teamPrefix = `/dashboard/teams/${this.activeTeamId}`;
      const teamTitle = this.activeTeamName ? this.activeTeamName : '';

      return [
        {
          id: 'team',
          prefix: 'team',
          title: teamTitle,
          fallback: '',
          items: [
            {
              icon: 'mdi-view-dashboard-outline',
              name: "sidebar.menu.team.overview",
              fallback: "Vue d'ensemble",
              path: `${teamPrefix}/overview`
            },
            {
              icon: 'mdi-safe-square-outline',
              name: "sidebar.menu.team.shared_vaults",
              fallback: "Coffres partagés",
              path: `${teamPrefix}/vaults`
            },
            {
              icon: 'mdi-account-group-outline',
              name: "sidebar.menu.team.members",
              fallback: "Membres",
              path: `${teamPrefix}/members`
            },
            {
              icon: 'mdi-file-document-outline',
              name: "sidebar.menu.team.audit",
              fallback: "Audit & Logs",
              path: `${teamPrefix}/audit`
            },
            {
              icon: 'mdi-cog-outline',
              name: "sidebar.menu.team.settings",
              fallback: "Paramètres de l'équipe",
              path: `${teamPrefix}/settings`
            }
          ],
        }
      ];
    }
  }

  setMode(mode: WorkspaceMode) {
    if (this.currentMode !== mode) {
      this.workspaceService.setMode(mode);
      this.router.navigate(['/dashboard']);
    }
  }
}
