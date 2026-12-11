"use client";

import { useEffect, useMemo, useState } from "react";
import Box from "@mui/material/Box";
import {
    Breadcrumbs,
    Chip,
    Tab,
    Tabs,
    Typography,
} from "@mui/material";

import DynamicTable from "@/components/shares/table/DynamicTable";
import TitleWrapper from "@/components/shares/TitleWrapper";

import { useApi } from "@/hooks/useApi";
import { getProductsByCategoryId } from "@/services/products";
import config from "@/services/config";

import type { FeaturedCategory } from "@/types/categories";
import type { CategoryProduct } from "@/types/products";

import { formatRowNumber, ROW_NUMBER_FIELD, withRowNumbers } from "@/lib/table";

import Link from "next/link";
import type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";

import styles from "./styles.module.css";
import TableSkelton from "@/components/skeleton/TableSkelton";

type ProductRow = CategoryProduct & {
    categoryName: string;
};

const columnsBase: GridColDef[] = [
    {
        field: ROW_NUMBER_FIELD,
        headerName: "ردیف",
        width: 80,
        sortable: false,
        align: "center",
        headerAlign: "center",
        renderCell: (params) =>
            formatRowNumber(Number(params.value ?? 0)),
    },
    {
        field: "name",
        headerName: "نام محصول",
        flex: 1.8,
        sortable: true,
        align: "center",
        headerAlign: "center",
        renderCell: (params: GridRenderCellParams<ProductRow>) => {
            const attributeText = (params.row.attributes ?? [])
                .map((attribute) => {
                    if (!attribute.value) return null;

                    return `${attribute.name}: ${attribute.value}${attribute.unit ? ` ${attribute.unit}` : ""
                        }`;
                })
                .filter(Boolean)
                .join(" | ");

            return (
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "4px",
                        width: "100%",
                        py: "8px",
                    }}
                >
                    <Typography sx={{ fontWeight: 700, fontSize: "14px" }}>
                        {params.row.name}
                    </Typography>

                    {attributeText && (
                        <Typography sx={{ fontSize: "12px", color: "text.secondary" }}>
                            {attributeText}
                        </Typography>
                    )}
                </Box>
            );
        },
    },
    {
        field: "categoryName",
        headerName: "دسته‌بندی",
        flex: 1,
        sortable: true,
        align: "center",
        headerAlign: "center",
    },
];

const formatPrice = (price: number | null) => {
    if (price === null || !Number.isFinite(price)) return "-";

    return new Intl.NumberFormat("fa-IR").format(price) + " تومان";
};

const getProductPrice = (product: ProductRow, title: string) => {
    const amount = product.prices?.find(
        (price) => price.title === title
    )?.amount;

    if (amount === null || amount === undefined) return null;

    const value = Number(amount);
    return Number.isFinite(value) ? value : null;
};

export default function ListPrices() {
    const { fetchData, loadingById } = useApi();

    const [categories, setCategories] = useState<FeaturedCategory[]>([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
    const [products, setProducts] = useState<ProductRow[]>([]);
    const [page, setPage] = useState(0);

    const [loadingCategories, setLoadingCategories] = useState(true);
    const [error, setError] = useState("");

    const rowsPerPage = Number(
        process.env.NEXT_PUBLIC_DATA_GRID_PAGE_SIZE
    ) || 10;

    // دریافت دسته‌بندی‌ها
    useEffect(() => {
        let cancelled = false;

        const getCategories = async () => {
            try {
                const res = await fetch(
                    `${config.localapi}categories/parents`
                );

                if (!res.ok) {
                    throw new Error("خطا در دریافت دسته‌بندی‌ها");
                }

                const result = await res.json();

                if (cancelled) return;

                if (result.status === 200) {
                    const data: FeaturedCategory[] = result.data ?? [];

                    setCategories(data);

                    if (data.length > 0) {
                        setSelectedCategoryId(data[0].id);
                    }
                }
            } catch (error) {
                if (!cancelled) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "خطا در دریافت دسته‌بندی‌ها"
                    );
                }
            } finally {
                if (!cancelled) setLoadingCategories(false);
            }
        };

        getCategories();

        return () => {
            cancelled = true;
        };
    }, []);

    // دریافت محصولات دسته‌بندی
    useEffect(() => {
        if (selectedCategoryId === null) return;

        let cancelled = false;

        const tableInit = async () => {
            setError("");

            const response = await fetchData(
                () => getProductsByCategoryId(selectedCategoryId),
                false,
                "loadingTable"
            );

            if (cancelled) return;

            const loadedProducts: ProductRow[] = (response ?? []).flatMap(
                (category: {
                    name: string;
                    products?: CategoryProduct[];
                }) =>
                    (category.products ?? []).map((product) => ({
                        ...product,
                        categoryName: category.name,
                    }))
            );

            setProducts(loadedProducts);
            setPage(0);
        };

        tableInit();

        return () => {
            cancelled = true;
        };
    }, [selectedCategoryId]);

    const activeCategory = categories.find(
        (category) => category.id === selectedCategoryId
    );

    // عنوان قیمت‌ها
    const priceTitles = useMemo(() => {
        const titles = new Set<string>();

        products.forEach((product) => {
            product.prices?.forEach((price) => {
                if (price.title) titles.add(price.title);
            });
        });

        return Array.from(titles);
    }, [products]);

    // ستون‌های جدول
    const columns = useMemo<GridColDef[]>(() => [
        ...columnsBase,

        ...priceTitles.map((title) => ({
            field: `price_${title}`,
            headerName: title,
            flex: 1.2,
            align: "center" as const,
            headerAlign: "center" as const,
            renderCell: (params: GridRenderCellParams<ProductRow>) =>
                formatPrice(getProductPrice(params.row, title)),
        })),

        {
            field: "link",
            headerName: "عملیات",
            flex: 1.2,
            align: "center",
            headerAlign: "center",
            renderCell: (params: GridRenderCellParams<ProductRow>) => (
                <Link
                    href={`/product/${params.row.slug || params.row.id}`}
                    className={styles.linkDetails}
                >
                    مشاهده جزئیات
                </Link>
            ),
        },
    ], [priceTitles]);

    // تغییر دسته‌بندی
    const handleCategoryChange = (
        _: React.SyntheticEvent,
        newValue: number
    ) => {
        setSelectedCategoryId(newValue);
        setPage(0);
    };

    // صفحه‌بندی سمت فرانت‌اند
    const tableRows = useMemo(() => {
        const start = page * rowsPerPage;
        const paginatedProducts = products.slice(
            start,
            start + rowsPerPage
        );

        return withRowNumbers(
            paginatedProducts,
            page,
            rowsPerPage
        );
    }, [products, page, rowsPerPage]);

    const paginateCount = Math.ceil(products.length / rowsPerPage);

    const loading = loadingCategories || loadingById.loadingTable;

    return (
        <Box className="tagsContainer">
            <TitleWrapper title="لیست قیمت امروز" link="/" />

            <Box sx={{ mt: 3 }}>
                <Box
                    sx={{
                        background: "#fff",
                        padding: "15px",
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
                        flexWrap: "wrap",
                        gap: 5,
                        mt: 4,
                        mb: 2,
                    }}
                >
                    <Breadcrumbs separator="/">
                        <Typography sx={{ fontSize: { lg: "20px", xs: "14px" } }}>
                            {activeCategory?.name ?? "دسته‌بندی"}
                        </Typography>
                    </Breadcrumbs>

                    <Chip
                        label={`${products.length.toLocaleString("fa-IR")} محصول`}
                        color="primary"
                        sx={{
                            fontFamily: '"YekanBakh", Tahoma, Arial, sans-serif',
                            fontSize: { lg: "20px", xs: "14px" },
                        }}
                    />
                </Box>

                {loading ? (
                    <TableSkelton />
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
                            paginateCount={paginateCount}
                            page={page}
                            setPage={setPage as any}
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
                            محصولی برای این دسته‌بندی ثبت نشده است.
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
