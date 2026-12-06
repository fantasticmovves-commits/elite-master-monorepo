import axios from "axios";

const api = axios.create({
    baseURL: `${process.env.REACT_APP_BACKEND_URL}/api`,
    withCredentials: true,
});

export function apiErrorText(e) {
    const detail = e?.response?.data?.detail;
    if (detail == null) return e?.message || "Помилка запиту";
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) return detail.map((d) => d?.msg || JSON.stringify(d)).join(", ");
    if (typeof detail === "object" && detail.msg) return detail.msg;
    return String(detail);
}

export default api;
