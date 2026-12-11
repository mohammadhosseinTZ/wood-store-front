
"use client";

import { useEffect, useState } from "react";

import Product from "@/components/shares/components/Product";

import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import "swiper/css";

import styles from "./styles.module.css";
import { Navigation } from "swiper/modules";
import { TProduct } from "@/types/products";
import ProductSwiperSkeleton from "../skeleton/ProductSwiperSkeleton";


export default function Products({ title = "محصولات", products }: {
    title?: string, products: TProduct[]
}) {
    const [swiper, setSwiper] = useState<SwiperType | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <>
            {
                !mounted || products.length == 0
                    ?
                    <ProductSwiperSkeleton />
                    :
                    <Swiper
                        dir="rtl"
                        modules={[Navigation]}
                        navigation
                        onSwiper={setSwiper}
                        slidesPerView={1.2}
                        spaceBetween={12}
                        breakpoints={{
                            600: {
                                slidesPerView: 2,
                                spaceBetween: 16,
                            },
                            900: {
                                slidesPerView: 2.5,
                                spaceBetween: 20,
                            },
                            1400: {
                                slidesPerView: 3,
                                spaceBetween: 24,
                            },
                        }}
                        className={styles.productsSwiper}
                    >
                        {products.map((product) => (
                            <SwiperSlide key={product.id}>
                                <Product
                                    product={product}
                                />
                            </SwiperSlide>
                        ))}
                    </Swiper>}
        </>
    );
}
