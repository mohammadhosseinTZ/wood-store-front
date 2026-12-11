const isProd = process.env.NODE_ENV === "production";

export const envValues = {
    apiAddress: `${process.env.NEXT_PUBLIC_API_PROTOCOL}://${process.env.NEXT_PUBLIC_API_HOST}:${process.env.NEXT_PUBLIC_API_PORT}`,
};

const config = {
    localapi: `${envValues.apiAddress}/${process.env.NEXT_PUBLIC_SERVICE}/`,
    path: `${envValues.apiAddress}/`,
    serviceRoute: process.env.NEXT_PUBLIC_SERVICE,
};

export default config;