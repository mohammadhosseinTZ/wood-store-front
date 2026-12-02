import styles from './styles.module.css';

export default function CategorySkeleton() {
    return <div className={`${styles.category} ${styles.categorySkeleton}`} aria-hidden="true">
        <span className={`${styles.skeletonBar} ${styles.skeletonTitle}`} />
        <span className={`${styles.skeletonBar} ${styles.skeletonLine}`} />
        <span className={`${styles.skeletonBar} ${styles.skeletonLine} ${styles.skeletonLineShort}`} />
    </div>
}
