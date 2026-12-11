export type SiteInfo = {
  id: number;
  site_name: string;
  address: string;
  phone_number_one: string;
  phone_number_two: string | null;
  phone_number_three: string | null;
  instagram: string;
  whatsapp: string;
  telegram: string;
  created_at?: string;
  updated_at?: string;
};

export type SiteInfoPayload = {
  site_name: string;
  address: string;
  phone_number_one: string;
  phone_number_two: string | null;
  phone_number_three: string | null;
  instagram: string;
  whatsapp: string;
  telegram: string;
};

export type SiteInfosResponse = {
  status: number | string;
  message: string | null;
  data: SiteInfo[];
};

export type SiteInfoMutationResponse = {
  status: number | string;
  message: string | null;
  data: SiteInfo | Record<string, unknown>;
};

export type SiteInfoValidationErrors = Record<string, string[]>;
