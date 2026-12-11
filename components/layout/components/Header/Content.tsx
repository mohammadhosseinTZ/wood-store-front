'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Item from "./components/Item";
import styles from "./styles.module.css";
import { isServerApiError } from "@/lib/api-error";
import { getCategoriesMenu } from "@/services/categories";
import type { MenuCategory } from "@/types/categories";

const MENU_CATEGORY_LIMIT = 6;
const MENU_CHILDREN_LIMIT = 4;

const normalizeSlug = (slug: string) => slug.replace(/^\/+/, "").replace(/\/+$/, "");

const getCategoryHref = (category: MenuCategory) =>
    `/product-category/${normalizeSlug(category.slug)}`;

const getChildHref = (category: MenuCategory, childSlug: string) =>
    `/product-category/${normalizeSlug(category.slug)}/${normalizeSlug(childSlug)}`;

export default function Content() {
    const [categories, setCategories] = useState<MenuCategory[]>([]);

    useEffect(() => {
        let cancelled = false;

        getCategoriesMenu()
            .then((loadedCategories) => {
                if (cancelled) return;

                const childIds = new Set<number>();
                for (const category of loadedCategories) {
                    for (const child of category.children ?? []) {
                        childIds.add(child.id);
                    }
                }

                setCategories(
                    loadedCategories
                        .filter((category) => !childIds.has(category.id))
                        .slice(0, MENU_CATEGORY_LIMIT),
                );
            })
            .catch((loadError: unknown) => {
                if (cancelled || isServerApiError(loadError)) return;
                setCategories([]);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const slots: (MenuCategory | null)[] = Array.from(
        { length: MENU_CATEGORY_LIMIT },
        (_, index) => categories[index] ?? null,
    );

    return (
        <div className={styles.content}>
            <div>
                {slots.map((category, index) => {
                    if (!category) {
                        return (
                            <div
                                key={`placeholder-${index}`}
                                className={styles.itemPlaceholder}
                                aria-hidden="true"
                            />
                        );
                    }

                    return (
                        <Item
                            key={category.id}
                            item={{
                                title: category.name,
                                linkCategory: getCategoryHref(category),
                                links: (category.children ?? [])
                                    .slice(0, MENU_CHILDREN_LIMIT)
                                    .map((child) => ({
                                        title: child.name,
                                        link: getChildHref(category, child.slug),
                                    })),
                            }}
                        />
                    );
                })}

                <div className={styles.seeMore}>
                    <Link href={"/product-category"}>مشاهده بیشتر</Link>
                    <span className="material-symbols-rounded">arrow_back</span>
                </div>
            </div>

            <div className={styles.banner}>
                <Image
                    src="/images/products.webp"
                    alt="محصولات"
                    fill
                    style={{ objectFit: "cover" }}
                />
            </div>
        </div>
    );
}
