export interface ItemSummary {
  id: string;
  name: string;
  content: string;
  description: string | null;
  type: string;
  tags: Tag[];
  createdAt: string;
  updatedAt: string;
}

export interface ItemDetail {
  id: string;
  name: string;
  content: string;
  description: string | null;
  type: string;
  tags: Tag[];
  vault?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  name: string;
}

export interface CreateItemPayload {
  name: string;
  content: string;
  description?: string | null;
  type: string;
  vaultId?: string;
  tags?: string[];
}
