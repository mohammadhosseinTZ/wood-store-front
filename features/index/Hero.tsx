
import type { Hero } from '@/types/hero';
import ContainedLink from '../../components/buttons/ContainedLink';
import heroStyles from './heroStyles.module.css';
import config from '@/services/config';

export default async function HeroPage() {
  let hero: Hero | null = null;



  try {
    const res = await fetch(`${config.localapi}heroes`, {
      method: 'GET',
      cache: 'force-cache',
    });

    if (res.ok) {
      const data = await res.json();

      if (data.status === 200 && Array.isArray(data.data)) {
        hero = data.data[0] ?? null;
      }
    }
  } catch (error) {
    console.error('Failed to fetch hero:', error);
  }

  return (
    <section
      className={heroStyles.heroWrapper}
      aria-labelledby={hero ? 'hero-title' : undefined}
    >
      <div>
        {hero && (
          <div className={heroStyles.hero}>
            <h1 id="hero-title">{hero.title}</h1>

            <p className={heroStyles.subtitle}>
              {hero.description_part_one}
            </p>

            <p className={heroStyles.description}>
              {hero.description_part_two}
            </p>
          </div>
        )}

        <nav className={heroStyles.heroActions} aria-label="دسترسی سریع">
          <div className={heroStyles.products}>
            <ContainedLink
              title="ارتباط با ما"
              href="tel:02191098500"
              icon="call"
            />

            <ContainedLink
              title="محصولات"
              href="#products"
              className={heroStyles.ContainedLinkCustom}
              icon="shopping_bag"
              themReverse
            />
          </div>

          <div className={heroStyles.products}>
            <ContainedLink
              title="مقالات"
              href="#articles"
              className={heroStyles.ContainedLinkCustom}
              icon="article"
              themReverse
            />

            <ContainedLink
              title="قیمت روز"
              href="#today-price"
              icon="attach_money"
            />
          </div>
        </nav>
      </div>
    </section>
  );
}
