export interface ItemSummary {
  id: string;
  name: string;
  content: string;
  description: string | null;
  type: string;
  language?: string | null;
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
  language?: string | null;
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
  language?: string | null;
  vaultId?: string;
  tags?: string[];
}
