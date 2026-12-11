
import Categories from '@/components/shares/Categories';
import config from '@/services/config';
import { FeaturedCategory } from '@/types/categories';

const res = await fetch(`${config.localapi}categories/featured`);

const data = await res.json();

const categories: FeaturedCategory[] = data.status === 200
  ? data.data
  : [];

export default function FeaturedCategories({ bgVisible = true }: { bgVisible: boolean }) {

  return (
    <Categories
      bgVisible={bgVisible}
      loading={!categories.length}
      categories={(categories ?? []).map((category: FeaturedCategory) => ({
        title: category.name,
        desc: category.description,
        link: `/product-category/${category.slug}`,
      }))}
    />
  );
}
