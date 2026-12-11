import { TProduct } from "@/types/products";
import { apiRequest } from "../api";

export const getTopProducts = () =>
    apiRequest<TProduct[]>("products/tops", {
        method: "GET",
    });