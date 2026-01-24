export interface TeamSummary {
  id: string;
  name: string;
  description: string | null;
  icon?: string;
  color?: string;
  members: number;
  createdAt: string;
  updatedAt: string;
}

export interface TeamOwner {
  email: string;
  firstName: string | null;
  lastName: string | null;
}

export interface TeamDetail {
  id: string;
  name: string;
  description: string | null;
  icon?: string;
  color?: string;
  owner: TeamOwner;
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
  icon?: string;
  color?: string;
  createdAt: string;
  updatedAt: string;
  isDefault?: boolean;
}

export interface CreateTeamPayload {
  name: string;
  description?: string | null;
  icon?: string;
  color?: string;
}

export interface InviteMemberPayload {
  emails: string[];
}
