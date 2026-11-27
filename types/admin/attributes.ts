export type AdminAttributeType = 'select' | 'text' | 'number' | 'boolean';

export type AdminAttribute = {
  id: number;
  name: string;
  slug: string;
  type: AdminAttributeType;
  unit: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminAttributePayload = {
  name: string;
  slug: string;
  type: AdminAttributeType;
  unit?: string;
};

export type AdminAttributesEnvelope = {
  status: number;
  message: string | null;
  data: {
    current_page: number;
    data: AdminAttribute[];
    last_page: number;
    per_page: number;
    total: number;
  };
};

export type AdminAttributeMutationEnvelope = {
  status: number | string;
  message: string | null;
  data: AdminAttribute | Record<string, unknown>;
};

export type AdminAttributeValidationErrors = Record<string, string[]>;
