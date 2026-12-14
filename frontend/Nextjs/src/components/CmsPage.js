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
    const { lang, pick } = useLang();
    const [page, setPage] = useState(undefined);

    useEffect(() => {
        let alive = true;
        setPage(undefined);
        api
            .get(`/pages/by-slug/${slug}`)
            .then((r) => alive && setPage(r.data))
            .catch(() => alive && setPage(null));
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
                    <p className="mt-4 text-muted-foreground">Перевірте адресу або поверніться на головну.</p>
                </div>
            </SiteChrome>
        );
    }

    return (
        <SiteChrome>
            <div data-testid="site-page" data-page-slug={page.slug}>
                <Blocks blocks={page.blocks} />
            </div>
        </SiteChrome>
    );
}
