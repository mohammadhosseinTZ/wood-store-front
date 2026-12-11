export type SiteInfo = {
  id: number;
  site_name: string;
  address: string;
  phone_number_one: string;
  phone_number_two: string | null;
  phone_number_three: string | null;
  instagram: string | null;
  whatsapp: string | null;
  telegram: string | null;
  created_at?: string;
  updated_at?: string;
};

export type SiteInfosResponse = {
  status: number | string;
  message: string | null;
  data: SiteInfo[];
};
