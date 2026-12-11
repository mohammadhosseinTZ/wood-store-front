import type { AdminAttribute, AdminAttributeOption } from './attributes';

export type AdminAttributeWithOptions = AdminAttribute & {
  options: AdminAttributeOption[];
};

export type AdminProductAttribute = {
  id: number;
  product_id: number;
  attribute_option_id: number;
  created_at: string;
  updated_at: string;
};

export type AdminProductAttributePayload = {
  product_id: number;
  attribute_option_id: number;
};

export type AdminAttributesListEnvelope = {
  status: number;
  message: string | null;
  data: AdminAttributeWithOptions[];
};

type Paginator<T> = {
  current_page: number;
  data: T[];
  last_page: number;
  per_page: number;
  total: number;
};

export type AdminProductAttributesEnvelope = {
  status: number;
  message: string | null;
  data: Paginator<AdminProductAttribute> | AdminProductAttribute[];
};

export type AdminProductAttributeMutationEnvelope = {
  status: number | string;
  message: string | null;
  data: AdminProductAttribute | Record<string, unknown>;
};

export type AdminProductAttributeValidationErrors = Record<string, string[]>;
