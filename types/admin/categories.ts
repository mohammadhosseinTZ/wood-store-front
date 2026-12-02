export type AdminCategory = {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  is_active: number | boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  children?: AdminCategory[];
  parent?: AdminCategory | null;
};

export type AdminCategoryPayload = {
  parent_id?: number | null;
  name: string;
  slug: string;
  description?: string | null;
  image?: File | null;
  is_active?: boolean;
  sort_order?: number;
};

export type AdminCategoriesEnvelope = {
  status: number;
  message: string | null;
  data: {
    current_page: number;
    data: AdminCategory[];
    last_page: number;
    per_page: number;
    total: number;
  };
};

export type AdminCategoryListEnvelope = {
  status: number;
  message: string | null;
  data: AdminCategory[];
};

export type AdminMutationEnvelope = {
  status: number | string;
  message: string | null;
  data: AdminCategory | Record<string, unknown>;
};

export type AdminValidationErrors = Record<string, string[]>;
