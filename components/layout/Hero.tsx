'use client';

import { useEffect, useState } from 'react';
import { getHeroes } from '@/services/heroes';
import type { Hero } from '@/types/hero';
import ContainedLink from '../buttons/ContainedLink';
import HeroSkeleton from './HeroSkeleton';
import styles from './styles.module.css';

export default function HeroPage() {
  const [hero, setHero] = useState<Hero | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    getHeroes()
      .then((items) => {
        if (!cancelled) setHero(items[0] ?? null);
      })
      .catch(() => {
        if (!cancelled) setHero(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!loading && !hero) return null;

  return (
    <section
      className={styles.heroWrapper}
      aria-labelledby={loading ? undefined : 'hero-title'}
      aria-busy={loading}
    >
      <div>
        {loading ? (
          <HeroSkeleton />
        ) : hero ? (
          <div className={styles.hero}>
            <h1 id="hero-title">{hero.title}</h1>
            <p className={styles.subtitle}>{hero.description_part_one}</p>
            <p className={styles.description}>{hero.description_part_two}</p>
          </div>
        ) : null}

        <nav className={styles.heroActions} aria-label="دسترسی سریع">
          <div className={styles.products}>
            <ContainedLink title="ارتباط با ما" href="tel:02191098500" icon="call" />
            <ContainedLink
              title="محصولات"
              href="#products"
              className={styles.ContainedLinkCustom}
              icon="shopping_bag"
              themReverse={true}
            />
          </div>
          <div className={styles.products}>
            <ContainedLink
              title="مقالات"
              href="#articles"
              className={styles.ContainedLinkCustom}
              icon="shopping_bag"
              themReverse={true}
            />
            <ContainedLink title="قیمت روز" href="#today-price" icon="attach_money" />
          </div>
        </nav>
      </div>
    </section>
  );
}
