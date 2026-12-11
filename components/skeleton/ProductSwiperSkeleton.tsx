import { Skeleton } from "@mui/material";
import styles from "./productSwiper.module.css";

export default function ProductSwiperSkeleton() {
    return (
        <div className={styles.container}>
            <div className={styles.item}>
                <Skeleton variant="rectangular" width={300} height={200} />
                <Skeleton variant="text" width={300} height={35} />
                <Skeleton variant="text" width={300} height={25} />
            </div>
        </div>
    );
}