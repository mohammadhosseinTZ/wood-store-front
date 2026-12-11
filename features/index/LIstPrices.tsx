"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./styles.module.css";

import {
    Box,
    Breadcrumbs,
    Chip,
    Tab,
    Tabs,
    Typography,
} from "@mui/material";

import DynamicTable from "@/components/shares/table/DynamicTable";
import TitleWrapper from "@/components/shares/TitleWrapper";
import { formatRowNumber, ROW_NUMBER_FIELD, withRowNumbers } from "@/lib/table";
import { isServerApiError } from "@/lib/api-error";
import { getFeaturedCategories } from "@/services/categories";
import { getProductsByCategoryId } from "@/services/products";
import type { FeaturedCategory } from "@/types/categories";
import type {
    CategoryProduct,
    CategoryProductsMeta,
    CategoryWithProducts,
    ProductsByCategoryEnvelope,
} from "@/types/products";
import Link from "next/link";
import type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";

const formatPrice = (price: number | null) => {
    if (price === null || !Number.isFinite(price)) return "-";

    return new Intl.NumberFormat("fa-IR").format(price) + " تومان";
};

const getProductPrice = (product: CategoryProduct, title: string) => {
    const amount = product.prices?.find((price) => price.title === title)?.amount;

    if (amount === null || amount === undefined) return null;

    const value = Number(amount);
    return Number.isFinite(value) ? value : null;
};

const getAttributeText = (product: CategoryProduct) => {
    const values = (product.attributes ?? [])
        .map((attribute) => attribute.value?.trim())
        .filter((value): value is string => Boolean(value));

    return values.join(" ");
};

function normalizeCategoryProductsResponse(response: ProductsByCategoryEnvelope) {
    const payload = response.data;

    if (Array.isArray(payload)) {
        const category = (payload[0] as CategoryWithProducts | undefined) ?? null;
        const meta = category?.meta;

        return {
            categoryName: category?.name ?? null,
            products: category?.products ?? [],
            meta: {
                per_page: meta?.per_page ?? 0,
                last_page: meta?.last_page ?? 1,
                total: meta?.total ?? category?.products?.length ?? 0,
            } satisfies CategoryProductsMeta,
        };
    }

    return {
        categoryName: null,
        products: payload?.data ?? [],
        meta: {
            per_page: payload?.meta?.per_page ?? 0,
            last_page: payload?.meta?.last_page ?? 1,
            total: payload?.meta?.total ?? payload?.data?.length ?? 0,
        } satisfies CategoryProductsMeta,
    };
}

export default function ListPrices() {
    const [categories, setCategories] = useState<FeaturedCategory[]>([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
    const [selectedCategoryName, setSelectedCategoryName] = useState<string | null>(null);
    const [products, setProducts] = useState<CategoryProduct[]>([]);
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(0);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        getFeaturedCategories()
            .then((loadedCategories) => {
                if (cancelled) return;

                const rootCategories = loadedCategories.filter(
                    (category) => category.parent_id == null,
                );

                setCategories(rootCategories);
                setSelectedCategoryId((current) => {
                    const nextId =
                        current != null &&
                        rootCategories.some((category) => category.id === current)
                            ? current
                            : rootCategories[0]?.id ?? null;
                    const nextCategory = rootCategories.find((category) => category.id === nextId);
                    setSelectedCategoryName(nextCategory?.name ?? null);
                    return nextId;
                });
                if (rootCategories.length === 0) {
                    setLoadingProducts(false);
                }
                setError("");
            })
            .catch((loadError: unknown) => {
                if (cancelled || isServerApiError(loadError)) return;
                setError(
                    loadError instanceof Error
                        ? loadError.message
                        : "خطا در بارگذاری دسته بندی ها",
                );
            })
            .finally(() => {
                if (!cancelled) setLoadingCategories(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        if (selectedCategoryId == null) return;

        let cancelled = false;

        getProductsByCategoryId(selectedCategoryId, page + 1)
            .then((response) => {
                if (cancelled) return;

                setProducts(response.data?.data ?? []);
                setPageSize(response.data?.meta?.per_page ?? 0);
                setLastPage(response.data?.meta?.last_page ?? 1);
                setTotal(response.data?.meta?.total ?? 0);
                setError("");
            })
            .catch((loadError: unknown) => {
                if (cancelled || isServerApiError(loadError)) return;
                setError(
                    loadError instanceof Error
                        ? loadError.message
                        : "خطا در بارگذاری محصولات",
                );
            })
            .finally(() => {
                if (!cancelled) setLoadingProducts(false);
            });

        return () => {
            cancelled = true;
        };
    }, [selectedCategoryId, page]);

    const activeCategory = useMemo(
        () => categories.find((category) => category.id === selectedCategoryId) ?? null,
        [categories, selectedCategoryId],
    );

    const priceTitles = useMemo(() => {
        const titles: string[] = [];
        const seen = new Set<string>();

        for (const product of products) {
            for (const price of product.prices ?? []) {
                if (!price.title || seen.has(price.title)) continue;
                seen.add(price.title);
                titles.push(price.title);
            }
        }

        return titles;
    }, [products]);

    const columns = useMemo<GridColDef[]>(() => {
        const priceColumns: GridColDef[] = priceTitles.map((title) => ({
            field: `price_${title}`,
            headerName: title,
            flex: 1.2,
            align: "center",
            headerAlign: "center",
            renderCell: (params: GridRenderCellParams<CategoryProduct>) =>
                formatPrice(getProductPrice(params.row, title)),
        }));

        return [
            {
                field: ROW_NUMBER_FIELD,
                headerName: "ردیف",
                width: 80,
                sortable: false,
                align: "center",
                headerAlign: "center",
                renderCell: (params: GridRenderCellParams) =>
                    formatRowNumber(Number(params.value ?? 0)),
            },
            {
                field: "name",
                headerName: "نام محصول",
                flex: 1.8,
                sortable: true,
                align: "center",
                headerAlign: "center",
                renderCell: (params: GridRenderCellParams<CategoryProduct>) => {
                    const attributeText = getAttributeText(params.row);

                    return (
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "4px",
                                width: "100%",
                                lineHeight: 1.8,
                                py: "8px",
                                whiteSpace: "normal",
                            }}
                        >
                            <Typography component="span" sx={{ fontWeight: 700, fontSize: "14px" }}>
                                {params.row.name}
                            </Typography>
                            {attributeText && (
                                <Typography
                                    component="span"
                                    sx={{ fontSize: "12px", color: "text.secondary" }}
                                >
                                    {attributeText}
                                </Typography>
                            )}
                        </Box>
                    );
                },
            },
            ...priceColumns,
            {
                field: "link",
                headerName: "عملیات",
                flex: 1.2,
                align: "center",
                headerAlign: "center",
                renderCell: (params: GridRenderCellParams<CategoryProduct>) => (
                    <Link
                        href={`/product/${params.row.slug || params.row.id}`}
                        className={styles.linkDetails}
                    >
                        مشاهده جزئیات
                    </Link>
                ),
            },
        ];
    }, [priceTitles]);

    const handleCategoryChange = (_: React.SyntheticEvent, newValue: number) => {
        setLoadingProducts(true);
        setSelectedCategoryId(newValue);
        setPage(0);
    };

    const handlePageChange = (value: React.SetStateAction<number | string>) => {
        const next = typeof value === "function" ? value(page) : value;
        setLoadingProducts(true);
        setPage(Number(next));
    };

    const tableRows = useMemo(
        () => withRowNumbers(products, page, pageSize),
        [products, page, pageSize],
    );

    return (
        <Box className="tagsContainer">
            <TitleWrapper title="لیست قیمت امروز" link="/" />

            <Box sx={{ mt: 3 }}>
                <Box
                    sx={{
                        background: "#fff",
                        padding: "15px ",
                        borderRadius: "var(--radius--card)",
                        boxShadow: "0 8px 32px #0000001a",
                    }}
                >
                    <Tabs
                        value={selectedCategoryId ?? false}
                        onChange={handleCategoryChange}
                        variant="scrollable"
                        scrollButtons="auto"
                        allowScrollButtonsMobile
                        sx={{
                            borderBottom: 1,
                            borderColor: "divider",
                            "& .MuiTab-root": {
                                minWidth: 100,
                                fontWeight: 600,
                            },
                            "& .MuiTabScrollButton-root svg": {
                                transform: "rotate(180deg)",
                            },
                        }}
                    >
                        {categories.map((category) => (
                            <Tab
                                key={category.id}
                                label={category.name}
                                value={category.id}
                            />
                        ))}
                    </Tabs>
                </Box>

                {error && (
                    <Typography color="error" sx={{ mt: 2 }}>
                        {error}
                    </Typography>
                )}

                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 2,
                        mt: 4,
                        mb: 2,
                    }}
                >
                    <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 5 }}>
                        <Breadcrumbs separator="/">
                            <Typography
                                sx={{
                                    fontSize: {
                                        lg: "20px",
                                        xs: "14px",
                                    },
                                }}
                            >
                                {activeCategory?.name ?? "دسته بندی"}
                            </Typography>
                        </Breadcrumbs>

                        <Chip
                            label={`${total.toLocaleString("fa-IR")} محصول`}
                            color="primary"
                            variant="filled"
                            sx={{
                                fontFamily: '"YekanBakh", Tahoma, Arial, sans-serif',
                                fontSize: {
                                    lg: "20px",
                                    xs: "14px",
                                },
                            }}
                        />
                    </Box>
                </Box>

                {loadingCategories || loadingProducts ? (
                    <Typography sx={{ py: 7, textAlign: "center" }}>
                        در حال بارگذاری...
                    </Typography>
                ) : products.length > 0 ? (
                    <Box
                        sx={{
                            background: "#fff",
                            borderRadius: "var(--radius--card)",
                            boxShadow: "0 8px 32px #0000001a",
                        }}
                    >
                        <DynamicTable
                            columns={columns}
                            rows={tableRows}
                            paginateCount={lastPage}
                            page={page}
                            setPage={handlePageChange}
                            autoHeight
                        />
                    </Box>
                ) : (
                    <Box
                        sx={{
                            py: 7,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 1,
                            bgcolor: "action.hover",
                            borderRadius: 2,
                        }}
                    >
                        <Typography>
                            محصولی برای این دسته بندی ثبت نشده است.
                        </Typography>

                        <Typography variant="body2" color="text.secondary">
                            به زودی قیمت محصولات این بخش اضافه خواهد شد.
                        </Typography>
                    </Box>
                )}
            </Box>
        </Box>
    );
}
