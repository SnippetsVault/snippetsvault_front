export interface DashboardStat {
  label: string;
  value: number;
  trend: string;
  trendCount: number;
  icon: string;
  type: 'code' | 'terminal' | 'variable';
  color: string;
}

export interface DashboardRecentItem {
  id: string;
  name: string;
  preview: string;
  type: string;
  typeCount: number;
  icon: string;
  iconColor: string;
  bgColor: string;
}

export interface DashboardRelativeTime {
  key: string;
  count: number;
}

export interface DashboardVaultOverview {
  id: string;
  name: string;
  description: string | null;
  count: number;
  icon: string;
  color: string;
  isDefault: boolean;
  updatedAt: string;
  updatedAtDate: DashboardRelativeTime;
}

export interface DashboardTeamOverview {
  id: string;
  name: string;
  role: string;
  updatedAt: string;
  updatedAtDate: DashboardRelativeTime;
  description: string | null;
  members: number;
  vaultsCount: number;
  itemsCount: number;
  color: string;
}

export interface DashboardOverviewResponse {
  personal: {
    stats: DashboardStat[];
    recentItems: DashboardRecentItem[];
  };
}
