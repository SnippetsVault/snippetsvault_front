export interface TeamSummary {
  id: string;
  name: string;
  description: string | null;
  members: number;
  createdAt: string;
  updatedAt: string;
}

export interface TeamDetail {
  id: string;
  name: string;
  description: string | null;
  owner: string;
  members: TeamMember[];
  vaults: TeamVault[];
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  user: string;
  role: string;
  isPending: boolean;
}

export interface TeamVault {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  isDefault?: boolean;
}

export interface CreateTeamPayload {
  name: string;
  description?: string | null;
}

export interface InviteMemberPayload {
  emails: string[];
}
