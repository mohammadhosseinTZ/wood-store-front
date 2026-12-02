import Link from "next/link"
import styles from "./styles.module.css"

interface Props {
    title: string, link?: string
}

export default function TitleWrapper({ title, link }: Props) {
    return (
        <div className={styles.titleWrapper}>
            <h2>{title}</h2>
            {link && <Link href={link}>مشاهده بیشتر <span className="material-symbols-rounded" aria-hidden="true">
                keyboard_arrow_left
            </span></Link>}
        </div>
    )
}
