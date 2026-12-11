
import axios from "axios";
import { clearToken, getToken } from "./AuthToken";

const ApiClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
    },
});

ApiClient.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

ApiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        // Token vencido o inválido: se limpia la sesión y se vuelve al login
        const isAuthRequest = String(error.config?.url ?? "").startsWith("/auth/");
        if (axios.isAxiosError(error) && error.response?.status === 401 && !isAuthRequest) {
            clearToken();
            const { default: router } = await import("@/router");
            await router.push({ name: "login" });
        }
        return Promise.reject(error);
    }
);

export default ApiClient;
