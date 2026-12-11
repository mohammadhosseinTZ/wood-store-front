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

export type MenuCategoryChild = {
  id: number;
  name: string;
  slug: string;
};

export type MenuCategory = {
  id: number;
  name: string;
  slug: string;
  children: MenuCategoryChild[];
};

export type CategoriesMenuResponse = {
  status: number | string;
  message: string | null;
  data: MenuCategory[];
};
