import { apiRequest } from "../api";
import { FeaturedCategory } from "@/types/categories";

export const getFeaturedProducts = () =>
    apiRequest<FeaturedCategory[]>("categories/featured", {
        method: "GET",
    });