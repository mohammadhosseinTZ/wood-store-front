import config from "./config";

type ApiOptions = Omit<RequestInit, "body"> & {
    body?: unknown;
    next?: {
        revalidate?: number | false;
        tags?: string[];
    };
};

interface ApiResponse<T> {
    status: number;
    message: string | null;
    data: T;
}

export async function apiRequest<T>(
    endpoint: string,
    options: ApiOptions = {}
): Promise<T | null> {
    try {
        const { body, headers, ...fetchOptions } = options;

        const isFormData =
            typeof FormData !== "undefined" && body instanceof FormData;

        const response = await fetch(`${config.localapi}${endpoint}`, {
            ...fetchOptions,
            headers: {
                ...(isFormData
                    ? {}
                    : { "Content-Type": "application/json" }),
                Accept: "application/json",
                ...headers,
            },
            body:
                body === undefined
                    ? undefined
                    : isFormData
                        ? body
                        : JSON.stringify(body),
        });

        if (!response.ok) {
            throw new Error(`خطای سرور: ${response.status}`);
        }

        const result: ApiResponse<T> = await response.json();

        if (result.status !== 200) {
            throw new Error(result.message || "خطا در دریافت اطلاعات");
        }

        return result.data;

    } catch (error) {
        console.error(`API Error [${endpoint}]:`, error);
        return null;
    }
}