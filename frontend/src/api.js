import axios from "axios";

const api = axios.create({
    baseURL: `${process.env.REACT_APP_BACKEND_URL}/api`,
    withCredentials: true,
});

let refreshing = false;
let queue = [];

function processQueue(error) {
    queue.forEach(({ resolve, reject }) => (error ? reject(error) : resolve()));
    queue = [];
}

api.interceptors.response.use(
    (res) => res,
    async (error) => {
        const original = error.config;
        if (error.response?.status === 401 && !original._retry && !original.url?.includes("/auth/refresh")) {
            if (refreshing) {
                return new Promise((resolve, reject) => {
                    queue.push({ resolve, reject });
                }).then(() => api(original));
            }
            original._retry = true;
            refreshing = true;
            try {
                await api.post("/auth/refresh");
                processQueue(null);
                return api(original);
            } catch (e) {
                processQueue(e);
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
