import Image from 'next/image'
import Link from 'next/link'
import styles from "./styles.module.css"
import { TProduct } from '@/types/products'
import config from '@/services/config'


export default function Product({ product }: { product: TProduct }) {

    return (
        <div className={styles.products}>
            <Link href={`/product/${product.slug}`} className={styles.imageWrapper}>
                <img
                    alt={product.name}
                    src={`${config.localapi}${product.image}`}
                />
            </Link>
            <div className={styles.info}>
                <h5> <Link href={`/product/${product.slug}`}>{product.name}</Link> </h5>
                <p>{product.description}</p>
                <div className={styles.seperator}></div>
                <div className={styles.attributes}>
                    <span className="material-symbols-rounded">
                        checklist
                    </span>
                    <div className={styles.attributeItmes}>
                        {[...product.attributes].map(el => <span>{el.value}</span>)}
                    </div>
                </div>


            </div>
            <Link className={styles.details} href={`/product/${product.slug}`}>مشاهده جزئیات بیشتر + لیست قیمت</Link>
        </div>
    )
}
