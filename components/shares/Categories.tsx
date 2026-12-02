import TitleWrapper from "@/components/shares/TitleWrapper"
import styles from "./styles.module.css"
import Category from "@/components/shares/components/Category"
import CategorySkeleton from "@/components/shares/components/CategorySkeleton"

type CategoryItem = {
    title: string
    desc?: string | null
    link: string
}

type Props = {
    title?: string
    bgVisible?: boolean
    categories: CategoryItem[]
    loading?: boolean
}

export default function Categories({
    title = "دسته بندی محصولات",
    bgVisible = false,
    categories,
    loading = false,
}: Props) {
    if (!loading && categories.length === 0) return null

    return <div className={`tagsContainer ${styles.categoriesWrapper}`} aria-busy={loading || undefined}>
        {bgVisible && <div className={styles.bg} aria-hidden="true"></div>}

        <div className="container">
            <TitleWrapper title={title} link='/' />

            <div className={styles.categoriesWrapper}>
                {
                    loading
                        ? Array.from({ length: 5 }).map((_, index) => (
                            <CategorySkeleton key={`category-skeleton-${index}`} />
                        ))
                        : categories.map(c => (
                            <Category key={c.link} title={c.title} desc={c.desc} link={c.link} />
                        ))
                }
            </div>
        </div>
    </div>
}
