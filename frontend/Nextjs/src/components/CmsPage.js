"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Blocks } from "@/components/site/Blocks";
import SiteChrome from "@/components/SiteChrome";
import { useLang } from "@/context/LangContext";

function PageLoader() {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-accent/20 border-t-accent" aria-label="Loading" />
        </div>
    );
}

export default function CmsPage({ slug }) {
    const { pick } = useLang();
    const [page, setPage] = useState(undefined);
    const [err, setErr] = useState("");

    useEffect(() => {
        let alive = true;
        setPage(undefined);
        setErr("");
        api
            .get(`/pages/by-slug/${slug}`)
            .then((r) => {
                if (alive) setPage(r.data);
            })
            .catch((e) => {
                if (!alive) return;
                setPage(null);
                setErr(e?.message || "Помилка завантаження");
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
                    <p className="mt-4 text-muted-foreground">
                        Не вдалося завантажити «{slug}» з API.
                    </p>
                    {err ? <p className="mt-2 text-sm text-red-500">{err}</p> : null}
                    <p className="mt-4 text-sm text-muted-foreground">
                        Перевірте NEXT_PUBLIC_BACKEND_URL і CORS_ORIGINS на бекенді
                        (має бути origin цього Next.js сайту).
                    </p>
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
