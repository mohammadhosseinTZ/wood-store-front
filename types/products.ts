export type ProductAttribute = {
  id: number;
  name?: string;
  slug?: string;
  type?: string;
  value?: string;
  unit?: string | null;
  attribute_option?: {
    id: number;
    value: string;
    attribute?: {
      id: number;
      name: string;
      slug: string;
      type: string;
      unit: string | null;
    } | null;
  } | null;
};

export type ProductPrice = {
  id: number;
  amount: string | number;
  title?: string;
  price_type?: {
    id: number;
    title: string;
  } | null;
};

export type CategoryProduct = {
  id: number;
  name: string;
  slug: string;
  short_description: string | null;
  image: string | null;
  status: number | boolean;
  attributes: ProductAttribute[];
  prices: ProductPrice[];
};

export type CategoryProductsMeta = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

export type CategoryWithProducts = {
  id: number;
  name: string;
  slug: string;
  products: CategoryProduct[];
  meta?: CategoryProductsMeta;
};

export type ProductsByCategoryEnvelope = {
  status: number | string;
  message: string | null;
  data: CategoryWithProducts[] | {
    data: CategoryProduct[];
    meta?: CategoryProductsMeta;
  };
};


export interface TProduct {
  id: number;
  is_featured: number;
  description: string;
  meta_description: string;
  meta_title: string;
  name: string;
  short_description: string;
  slug: string;
  status: number;
  image: string;
  prices: ProductPrice[];
  attributes: TAttributes[];
}

export interface ProductsResponse {
  data: TProduct[];
}

export interface TAttributes {
  "id": number,
  "name": string,
  "slug": string,
  "type": string,
  "value": string,
  "unit": string
}