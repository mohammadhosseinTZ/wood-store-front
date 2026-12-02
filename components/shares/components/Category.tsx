import Link from "next/link";
import styles from "./styles.module.css"

type Props = {
    title: string
    desc?: string | null
    link: string
}

export default function Category({ title, desc, link }: Props) {
    return <Link href={link} className={styles.category}>
        <h3>{title}</h3>
        {desc ? <p>{desc}</p> : null}
    </Link>
}
