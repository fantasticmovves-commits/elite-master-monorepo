"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import api from "@/lib/api";
import SiteChrome from "@/components/SiteChrome";

const Blocks = dynamic(
    () => import("@/components/site/Blocks").then((m) => ({ default: m.Blocks })),
    {
        ssr: false,
        loading: () => (
            <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
                Завантаження контенту…
            </div>
        ),
    }
);

export default function CmsPage({ slug }) {
    const [page, setPage] = useState(undefined);
    const [err, setErr] = useState("");

    useEffect(() => {
        let alive = true;
        setPage(undefined);
        setErr("");
        const base = process.env.NEXT_PUBLIC_BACKEND_URL || "";
        // Prefer api client, fallback to fetch for clearer errors
        api
            .get(`/pages/by-slug/${encodeURIComponent(slug)}`)
            .then((r) => {
                if (alive) setPage(r.data);
            })
            .catch(async (e) => {
                if (!alive) return;
                try {
                    const res = await fetch(`${base}/api/pages/by-slug/${encodeURIComponent(slug)}`);
                    if (res.ok) {
                        const data = await res.json();
                        if (alive) setPage(data);
                        return;
                    }
                    setErr(`API ${res.status}: ${res.statusText}. BACKEND=${base}`);
                } catch (e2) {
                    setErr((e?.message || "axios error") + " | fetch: " + (e2?.message || ""));
                }
                setPage(null);
            });
        return () => {
            alive = false;
        };
    }, [slug]);

    if (page === undefined) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-8">
                <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-blue-200 border-t-blue-600" />
                <p className="text-sm text-gray-500">Завантаження «{slug}»…</p>
            </div>
        );
    }

    if (page === null) {
        return (
            <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center p-8 text-center">
                <h1 className="text-3xl font-semibold">Не вдалося завантажити сторінку</h1>
                <p className="mt-3 text-gray-600">slug: {slug}</p>
                {err ? <p className="mt-2 text-sm text-red-600 break-all">{err}</p> : null}
                <p className="mt-4 text-xs text-gray-400">
                    NEXT_PUBLIC_BACKEND_URL має вказувати на backend без слеша в кінці
                </p>
            </div>
        );
    }

    return (
        <SiteChrome>
            <div data-testid="site-page" data-page-slug={page.slug || slug}>
                <Blocks blocks={Array.isArray(page.blocks) ? page.blocks : []} />
            </div>
        </SiteChrome>
    );
}
