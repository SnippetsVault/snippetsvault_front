export interface UserAccount {
  email?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  createdAt?: string;
  language?: string;
  providers?: string[];
  twoFactor?: TwoFactorSettings;
  connections?: UserConnection[];
}

export interface TwoFactorSettings {
  enabled: boolean;
  email: boolean;
  google: boolean;
}
export interface UserConnection {
  id: string;
  client?: string | null;
  platform?: string | null;
  ipAddress?: string | null;
  location?: string | null;
  userAgent?: string | null;
  lastAccessAt?: string | null;
  isCurrent?: boolean;
  revoked?: boolean;
}

