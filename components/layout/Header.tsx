import Link from "next/link";
import styles from "./styles.module.css";
import MenuItems from "./components/Header/MenuItems";
import HeaderShell from "./components/Header/HeaderShell";

export default function Header() {
    return (
        <>
            <div className={styles.siteDesc}>
                آخرین بروزرسانی قیمت‌ها:۱۴۰۵/۰۸/۰۲
            </div>

            <HeaderShell
                mobileMenu={<MenuItems mobile />}
            >
                <div className={styles.buttons}>
                    <Link href="/">
                        ۰۲۱ ۴۴۲۲۱۹۰۳
                        <span className="material-symbols-rounded">
                            call
                        </span>
                    </Link>
                </div>

                <div className={styles.menuItems}>
                    <MenuItems />
                </div>

                <h6>مهدی تشکر</h6>
            </HeaderShell>
        </>
    );
}
