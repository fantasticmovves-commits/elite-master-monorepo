import axios from "axios";

const ACCESS_TOKEN_KEY = "em_access_token";
const REFRESH_TOKEN_KEY = "em_refresh_token";

export function getStoredAccessToken() {
    try {
        return window.localStorage.getItem(ACCESS_TOKEN_KEY) || "";
    } catch {
        return "";
    }
}

export function getStoredRefreshToken() {
    try {
        return window.localStorage.getItem(REFRESH_TOKEN_KEY) || "";
    } catch {
        return "";
    }
}

export function setStoredTokens({ access_token, refresh_token } = {}) {
    try {
        if (typeof access_token === "string") {
            if (access_token) window.localStorage.setItem(ACCESS_TOKEN_KEY, access_token);
            else window.localStorage.removeItem(ACCESS_TOKEN_KEY);
        }
        if (typeof refresh_token === "string") {
            if (refresh_token) window.localStorage.setItem(REFRESH_TOKEN_KEY, refresh_token);
            else window.localStorage.removeItem(REFRESH_TOKEN_KEY);
        }
    } catch {
        // storage unavailable
    }
}

export function clearStoredTokens() {
    try {
        window.localStorage.removeItem(ACCESS_TOKEN_KEY);
        window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    } catch {
        // storage unavailable
    }
}

const rawBackendUrl = (process.env.REACT_APP_BACKEND_URL || "").replace(/\/+$/, "");
const baseURL = rawBackendUrl ? `${rawBackendUrl}/api` : "/api";

const api = axios.create({
    baseURL,
    withCredentials: true,
});

api.interceptors.request.use((config) => {
    const token = getStoredAccessToken();
    if (token && !config.headers?.Authorization) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

let refreshing = false;
let queue = [];

function processQueue(error, newAccessToken = "") {
    queue.forEach(({ resolve, reject }) => (error ? reject(error) : resolve(newAccessToken)));
    queue = [];
}

api.interceptors.response.use(
    (res) => res,
    async (error) => {
        const original = error.config;
        if (
            original &&
            error.response?.status === 401 &&
            !original._retry &&
            !original.url?.includes("/auth/refresh") &&
            !original.url?.includes("/auth/login")
        ) {
            if (refreshing) {
                return new Promise((resolve, reject) => {
                    queue.push({ resolve, reject });
                }).then((token) => {
                    if (token) {
                        original.headers = original.headers || {};
                        original.headers.Authorization = `Bearer ${token}`;
                    }
                    return api(original);
                });
            }
            original._retry = true;
            refreshing = true;
            try {
                const storedRefresh = getStoredRefreshToken();
                const { data } = await api.post(
                    "/auth/refresh",
                    storedRefresh ? { refresh_token: storedRefresh } : {}
                );
                if (data?.access_token || data?.refresh_token) {
                    setStoredTokens({
                        access_token: data.access_token ?? "",
                        refresh_token: data.refresh_token ?? storedRefresh,
                    });
                }
                const nextToken = data?.access_token || getStoredAccessToken();
                processQueue(null, nextToken);
                if (nextToken) {
                    original.headers = original.headers || {};
                    original.headers.Authorization = `Bearer ${nextToken}`;
                }
                return api(original);
            } catch (e) {
                clearStoredTokens();
                processQueue(e, "");
                return Promise.reject(e);
            } finally {
                refreshing = false;
            }
        }
        return Promise.reject(error);
    }
);

export function apiErrorText(e) {
    const detail = e?.response?.data?.detail;
    if (detail == null) return e?.message || "Помилка запиту";
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) return detail.map((d) => d?.msg || JSON.stringify(d)).join(", ");
    if (typeof detail === "object" && detail.msg) return detail.msg;
    return String(detail);
}

export default api;
