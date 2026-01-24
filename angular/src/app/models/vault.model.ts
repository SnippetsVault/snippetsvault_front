import { Tag } from './item.model';

export interface VaultSummary {
  id: string;
  name: string;
  description: string | null;
  members: number;
  icon?: string;
  color?: string;
  createdAt: string;
  updatedAt: string;
  isDefault?: boolean;
  deletedAt?: string;
}

export interface VaultDetail {
  id: string;
  name: string;
  description: string | null;
  members: VaultMember[];
  items: VaultItem[];
  icon?: string;
  color?: string;
  createdAt: string;
  isDefault: boolean;
  updatedAt: string;
}

export interface VaultMember {
  user: string;
  role: string;
}

export interface VaultItem {
  id: string;
  name: string;
  tags: Tag[];
}

export interface CreateVaultPayload {
  name: string;
  description?: string | null;
  teamId?: string | null;
  icon?: string;
  color?: string;
}

