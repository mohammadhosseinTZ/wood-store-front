import { apiRequest } from "../api";
import type { Hero } from "@/types/hero";

export const getHeroes = () =>
    apiRequest<Hero[]>("heroes", {
        method: "GET",
        cache: "force-cache",
    });