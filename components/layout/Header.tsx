import Link from "next/link";
import styles from "./styles.module.css";
import MenuItems from "./components/Header/MenuItems";
import HeaderShell from "./components/Header/HeaderShell";
import { getSiteInfo } from "@/services/api/site-info";

const FALLBACK_SITE_NAME = "مهدی تشکر";
const FALLBACK_PHONE = "۰۲۱ ۴۴۲۲۱۹۰۳";

const toLatinDigits = (value: string) =>
    value.replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));

const toTelHref = (value: string) =>
    `tel:${toLatinDigits(value).replace(/[^\d+]/g, "")}`;

export default async function Header() {
    const siteInfo = await getSiteInfo();
    const siteName = siteInfo?.site_name?.trim() || FALLBACK_SITE_NAME;
    const phoneNumber = siteInfo?.phone_number_one?.trim() || FALLBACK_PHONE;

    return (
        <>
            <div className={styles.siteDesc}>
                آخرین بروزرسانی قیمت‌ها:۱۴۰۵/۰۸/۰۲
            </div>

            <HeaderShell
                mobileMenu={<MenuItems mobile />}
            >
                <div className={styles.buttons}>
                    <Link href={toTelHref(phoneNumber)}>
                        {phoneNumber}
                        <span className="material-symbols-rounded">
                            call
                        </span>
                    </Link>
                </div>

                <div className={styles.menuItems}>
                    <MenuItems />
                </div>

                <h6>{siteName}</h6>
            </HeaderShell>
        </>
    );
}
