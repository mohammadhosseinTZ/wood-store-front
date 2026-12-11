
import Categories from '@/components/shares/Categories';
import { getFeaturedProducts } from '@/services/api/catrgory';
import { FeaturedCategory } from '@/types/categories';

const categories = await getFeaturedProducts() || [];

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
