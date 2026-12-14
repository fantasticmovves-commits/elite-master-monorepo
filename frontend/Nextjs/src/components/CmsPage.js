"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import api from "@/lib/api";
import SiteChrome from "@/components/SiteChrome";

const Blocks = dynamic(
    () => import("@/components/site/Blocks").then((m) => m.Blocks),
    {
        ssr: false,
        loading: () => (
            <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
                Завантаження контенту…
            </div>
        ),
    }
);

function PageLoader() {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-accent/20 border-t-accent" aria-label="Loading" />
        </div>
    );
}

export default function CmsPage({ slug }) {
    const [page, setPage] = useState(undefined);
    const [err, setErr] = useState("");

    useEffect(() => {
        let alive = true;
        setPage(undefined);
        setErr("");
        api
            .get(`/pages/by-slug/${encodeURIComponent(slug)}`)
            .then((r) => {
                if (alive) setPage(r.data);
            })
            .catch((e) => {
                if (!alive) return;
                setPage(null);
                const msg =
                    e?.response?.status === 404
                        ? "Сторінка відсутня в CMS"
                        : e?.message || "Помилка завантаження API";
                setErr(msg);
            });
        return () => {
            alive = false;
        };
    }, [slug]);

    if (page === undefined) return <PageLoader />;

    if (page === null) {
        return (
            <SiteChrome>
                <div className="mx-auto max-w-xl px-6 py-32 text-center">
                    <h1 className="font-serif text-4xl">Сторінку не знайдено</h1>
                    <p className="mt-4 text-muted-foreground">slug: {slug}</p>
                    {err ? <p className="mt-2 text-sm text-red-500">{err}</p> : null}
                </div>
            </SiteChrome>
        );
    }

    return (
        <SiteChrome>
            <div data-testid="site-page" data-page-slug={page.slug}>
                <Blocks blocks={page.blocks || []} />
            </div>
        </SiteChrome>
    );
}
