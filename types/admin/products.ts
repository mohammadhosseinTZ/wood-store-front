import type { AdminCategory } from './categories';

export type AdminProduct = {
  id: number;
  name: string;
  slug: string;
  description: string;
  short_description: string | null;
  sku: string | null;
  image: string | null;
  meta_title: string | null;
  meta_description: string | null;
  status: number | boolean;
  is_featured: number | boolean;
  category_id: number;
  created_at: string;
  updated_at: string;
  category?: AdminCategory | null;
};

export type AdminProductPayload = {
  name: string;
  slug: string;
  description: string;
  short_description?: string | null;
  sku?: string | null;
  image?: File | null;
  meta_title?: string | null;
  meta_description?: string | null;
  status: boolean;
  is_featured: boolean;
  category_id: number;
};

export type AdminProductsEnvelope = {
  status: number;
  message: string | null;
  data: {
    current_page: number;
    data: AdminProduct[];
    last_page: number;
    per_page: number;
    total: number;
  };
};

export type AdminProductMutationEnvelope = {
  status: number | string;
  message: string | null;
  data: AdminProduct | Record<string, unknown>;
};

export type AdminProductValidationErrors = Record<string, string[]>;
