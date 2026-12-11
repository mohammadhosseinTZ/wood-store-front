export type AdminPriceType = {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
};

export type AdminPriceTypePayload = {
  title: string;
};

export type AdminPriceTypesEnvelope = {
  status: number;
  message: string | null;
  data: {
    current_page: number;
    data: AdminPriceType[];
    last_page: number;
    per_page: number;
    total: number;
  };
};

export type AdminPriceTypeListEnvelope = {
  status: number;
  message: string | null;
  data: AdminPriceType[];
};

export type AdminPriceTypeMutationEnvelope = {
  status: number | string;
  message: string | null;
  data: AdminPriceType | Record<string, unknown>;
};

export type AdminPriceTypeValidationErrors = Record<string, string[]>;
