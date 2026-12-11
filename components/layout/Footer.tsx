import Link from "next/link"
import Image from "next/image"
import styles from "./styles.module.css"
import { getSiteInfo } from "@/services/api/site-info"

const FALLBACK_ADDRESS =
    "استان فارس، آباده میدان امام علی کوچه حاج مهدی رسولی پلاک124"
const FALLBACK_PHONES = ["۰۹۱۲۹۳۶۶۲۹۳", "۰۹۱۲۹۳۶۶۲۹۷", "۰۹۱۲۹۳۶۶۲۹۱"]

type SocialLink = {
    name: string
    icon: string
    href: string
}

const FALLBACK_SOCIALS: SocialLink[] = [
    { name: "whatsapp", icon: "/icons/whatsapp.png", href: "/" },
    { name: "telegram", icon: "/icons/telegram.png", href: "/" },
    { name: "instagram", icon: "/icons/instagram.png", href: "/" },
]

const toLatinDigits = (value: string) =>
    value.replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))

const isAbsoluteUrl = (value: string) => /^https?:\/\//i.test(value)

const toTelHref = (value: string) =>
    `tel:${toLatinDigits(value).replace(/[^\d+]/g, "")}`

const toInstagramHref = (value: string) =>
    isAbsoluteUrl(value) ? value : `https://instagram.com/${value.replace(/^@/, "")}`

const toTelegramHref = (value: string) =>
    isAbsoluteUrl(value) ? value : `https://t.me/${value.replace(/^@/, "")}`

const toWhatsappHref = (value: string) => {
    if (isAbsoluteUrl(value)) return value
    const digits = toLatinDigits(value).replace(/[^\d]/g, "")
    return `https://wa.me/${digits}`
}

export default async function Footer() {
    const siteInfo = await getSiteInfo()

    const address = siteInfo?.address?.trim() || FALLBACK_ADDRESS
    const phones = siteInfo
        ? [
            siteInfo.phone_number_one,
            siteInfo.phone_number_two,
            siteInfo.phone_number_three,
        ]
            .filter((phone): phone is string => Boolean(phone?.trim()))
            .map((phone) => phone.trim())
        : FALLBACK_PHONES

    const socials: SocialLink[] = []
    if (siteInfo) {
        if (siteInfo.whatsapp?.trim()) {
            socials.push({
                name: "whatsapp",
                icon: "/icons/whatsapp.png",
                href: toWhatsappHref(siteInfo.whatsapp.trim()),
            })
        }
        if (siteInfo.telegram?.trim()) {
            socials.push({
                name: "telegram",
                icon: "/icons/telegram.png",
                href: toTelegramHref(siteInfo.telegram.trim()),
            })
        }
        if (siteInfo.instagram?.trim()) {
            socials.push({
                name: "instagram",
                icon: "/icons/instagram.png",
                href: toInstagramHref(siteInfo.instagram.trim()),
            })
        }
    } else {
        socials.push(...FALLBACK_SOCIALS)
    }

    return (
        <div className={styles.footer}>
            <div className={`${styles.body} container`}>
                <div className={styles.menuItems}>
                    <ul>
                        <li>منو</li>
                        <li><Link href={"/"}>خانه</Link></li>
                        <li><Link href={"/"}>محصولات</Link></li>
                        <li><Link href={"/"}>مقالات</Link></li>
                        <li><Link href={"/"}>درباره ما</Link></li>
                        <li><Link href={"/contact-us"}>تماس با ما</Link></li>
                    </ul>
                    <ul>
                        <li>دسته بندی</li>
                        <li><Link href={"/"}>MDF خام</Link></li>
                    </ul>
                </div>
                <div className={styles.address}>
                    <div>
                        <span className="material-symbols-rounded">
                            person_pin_circle
                        </span>
                        <address>
                            {address}
                        </address>
                    </div>
                    <div className={styles.phone}>
                        <span className="material-symbols-rounded">
                            call
                        </span>
                        <div>
                            {phones.map((phone, index) => (
                                <Link key={`${phone}-${index}`} href={toTelHref(phone)}>
                                    {phone}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            <div className={`${styles.separator} container`}></div>
            <div className={styles.socials}>
                {socials.map((social) => {
                    const isExternal = isAbsoluteUrl(social.href)
                    return (
                        <Link
                            key={social.name}
                            href={social.href}
                            target={isExternal ? "_blank" : undefined}
                            rel={isExternal ? "noopener noreferrer" : undefined}
                        >
                            <div>
                                <Image
                                    src={social.icon}
                                    alt={social.name}
                                    width={22}
                                    height={22}
                                />
                            </div>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}
