import heroSkeleton from './heroSkeleton.module.css';

export default function HeroSkeleton() {
  return (
    <div
      className={heroSkeleton.heroSkeleton}
      role="status"
      aria-live="polite"
      aria-label="در حال بارگذاری محتوای بخش معرفی"
    >
      <span className={`${heroSkeleton.skeletonLine} ${heroSkeleton.skeletonTitle}`} aria-hidden="true" />
      <span className={`${heroSkeleton.skeletonLine} ${heroSkeleton.skeletonSubtitle}`} aria-hidden="true" />
      <span className={`${heroSkeleton.skeletonLine} ${heroSkeleton.skeletonText}`} aria-hidden="true" />
      <span className={`${heroSkeleton.skeletonLine} ${heroSkeleton.skeletonText} ${heroSkeleton.skeletonTextShort}`} aria-hidden="true" />
    </div>
  );
}
