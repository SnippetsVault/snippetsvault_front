export interface VaultSummary {
  id: string;
  name: string;
  description: string | null;
  members: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVaultPayload {
  name: string;
  description?: string | null;
  teamId?: string | null;
}
