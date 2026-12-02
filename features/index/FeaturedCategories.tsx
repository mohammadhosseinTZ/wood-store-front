'use client';

import { useEffect, useState } from 'react';
import Categories from '@/components/shares/Categories';
import { getFeaturedCategories } from '@/services/categories';
import type { FeaturedCategory } from '@/types/categories';

const MAX_FEATURED_CATEGORIES = 5;

function normalizeSlug(slug: string) {
  return slug.replace(/^\/+|\/+$/g, '');
}

type Props = {
  bgVisible?: boolean;
};

export default function FeaturedCategories({ bgVisible = true }: Props) {
  const [categories, setCategories] = useState<FeaturedCategory[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    getFeaturedCategories()
      .then((items) => {
        if (!cancelled) setCategories(items.slice(0, MAX_FEATURED_CATEGORIES));
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const loading = categories === null;

  return (
    <Categories
      bgVisible={bgVisible}
      loading={loading}
      categories={(categories ?? []).map((category) => ({
        title: category.name,
        desc: category.description,
        link: `/product-category/${normalizeSlug(category.slug)}`,
      }))}
    />
  );
}
