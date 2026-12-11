import type { AdminProduct } from './products';

export type AdminProductImage = {
  id: number;
  product_id: number;
  image: string;
  created_at: string;
  updated_at: string;
};

export type AdminProductWithImages = AdminProduct & {
  images?: AdminProductImage[] | null;
};

export type AdminProductDetails = AdminProductWithImages;

export type AdminProductDetailsEnvelope = {
  status: number;
  message: string | null;
  data: AdminProductDetails;
};

export type AdminProductListEnvelope = {
  status: number;
  message: string | null;
  data: {
    current_page: number;
    data: AdminProductWithImages[];
    last_page: number;
    per_page: number;
    total: number;
  };
};

export type AdminProductImagesMutationEnvelope = {
  status: number | string;
  message: string | null;
  data: AdminProductImage[] | AdminProductImage | Record<string, unknown>;
};

export type AdminProductImageValidationErrors = Record<string, string[]>;
