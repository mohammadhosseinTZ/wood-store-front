export type FeaturedCategory = {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  is_active: number | boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
};

export type FeaturedCategoriesResponse = {
  status: number | string;
  message: string | null;
  data: FeaturedCategory[];
};
