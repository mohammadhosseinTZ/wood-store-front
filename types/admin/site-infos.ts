import type { SiteInfo } from '@/types/site-info';

export type { SiteInfo, SiteInfosResponse } from '@/types/site-info';

export type SiteInfoPayload = {
  site_name: string;
  address: string;
  phone_number_one: string;
  phone_number_two: string | null;
  phone_number_three: string | null;
  instagram: string | null;
  whatsapp: string | null;
  telegram: string | null;
};

export type SiteInfoMutationResponse = {
  status: number | string;
  message: string | null;
  data: SiteInfo | Record<string, unknown>;
};

export type SiteInfoValidationErrors = Record<string, string[]>;
