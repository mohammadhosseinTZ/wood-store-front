'use client';

import { useEffect, useState } from 'react';
import { getHeroes } from '@/services/heroes';
import type { Hero } from '@/types/hero';
import ContainedLink from '../buttons/ContainedLink';
import HeroSkeleton from './HeroSkeleton';
import styles from './styles.module.css';

const FALLBACK_HERO: Hero = {
  id: 0,
  title: 'صنایع چوبی تشکر',
  description_part_one: 'مرکز تخصصی فروش انواع ورق خام MDF و محصولات چوبی',
  description_part_two:
    'تامین کننده برترین برندهای ورق MDF با کیفیت تضمینی، تنوع رنگ بی‌نظیر و قیمت رقابتی برای پروژه‌های صنعتی و دکوراسیون داخلی.',
};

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

  const content = hero ?? FALLBACK_HERO;

  return (
    <section
      className={styles.heroWrapper}
      aria-labelledby="hero-title"
      aria-busy={loading}
    >
      <div>
        {loading ? (
          <HeroSkeleton title={FALLBACK_HERO.title} />
        ) : (
          <div className={styles.hero}>
            <h1 id="hero-title">{content.title}</h1>
            <p className={styles.subtitle}>{content.description_part_one}</p>
            <p className={styles.description}>{content.description_part_two}</p>
          </div>
        )}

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
