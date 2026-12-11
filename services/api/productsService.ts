import config from "../config"
import http from "../httpService"


const loginEndpoint = `${config.serviceRoute}/products`;

export const getProductsListService = () => {
    return http.get(`${config.localapi}${loginEndpoint}/tops`);
};
