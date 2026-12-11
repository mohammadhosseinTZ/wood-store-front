import type { AdminPriceType } from './price-types';

export type AdminProductPrice = {
  id: number;
  product_id: number;
  price_type_id: number;
  amount: string | number;
  price_type?: AdminPriceType | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
};

export type AdminProductPricePayload = {
  product_id: number;
  price_type_id: number;
  amount: number;
};

export type AdminProductPricesEnvelope = {
  status: number;
  message: string | null;
  data: AdminProductPrice[];
};

export type AdminProductPriceMutationEnvelope = {
  status: number | string;
  message: string | null;
  data: AdminProductPrice | Record<string, unknown>;
};

export type AdminProductPriceValidationErrors = Record<string, string[]>;
