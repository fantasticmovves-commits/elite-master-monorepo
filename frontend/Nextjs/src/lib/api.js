import axios from "axios";

const baseURL = `${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api`;

const api = axios.create({
    baseURL,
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

export async function fetchPage(slug) {
    const { data } = await api.get(`/pages/by-slug/${slug}`);
    return data;
}

export async function fetchSettings() {
    const { data } = await api.get(`/settings`);
    return data;
}

export async function fetchPosts() {
    const { data } = await api.get(`/posts`);
    return data;
}

export async function fetchPost(slug) {
    const { data } = await api.get(`/posts/by-slug/${slug}`);
    return data;
}

export default api;
