"use client";

import api from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

export function useSettings() {
    const { data } = useQuery({
        queryKey: ["settings"],
        queryFn: async () => (await api.get("/settings")).data,
        staleTime: 120_000,
    });
    return data || null;
}

export function useNavPages() {
    const { data } = useQuery({
        queryKey: ["pages"],
        queryFn: async () => (await api.get("/pages")).data,
        staleTime: 120_000,
    });
    return (data || []).filter((p) => p.inNav).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function phoneToTel(phone) {
    const digits = (phone || "").replace(/\D/g, "");
    if (digits.length === 10) return `tel:+38${digits}`;
    if (digits.length === 12) return `tel:+${digits}`;
    return `tel:+${digits}`;
}
