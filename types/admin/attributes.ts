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

export type AdminAttributeOption = {
  id: number;
  attribute_id: number;
  value: string;
  created_at: string;
  updated_at: string;
};

export type AdminAttributeOptionPayload = {
  value: string;
};

export type AdminAttributeWithOptions = AdminAttribute & {
  options: AdminAttributeOption[];
};

export type AdminAttributesListEnvelope = {
  status: number;
  message: string | null;
  data: AdminAttributeWithOptions[];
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

export type AdminAttributeOptionsEnvelope = {
  status: number;
  message: string | null;
  data: AdminAttributeOption[];
};

export type AdminAttributeMutationEnvelope = {
  status: number | string;
  message: string | null;
  data: AdminAttribute | Record<string, unknown>;
};

export type AdminAttributeOptionMutationEnvelope = {
  status: number | string;
  message: string | null;
  data: AdminAttributeOption | Record<string, unknown>;
};

export type AdminAttributeValidationErrors = Record<string, string[]>;
