import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "@/api";
import Header from "@/components/site/Header";
import { FreeMenusLayer } from "@/components/site/CustomMenuRenderer";
import Footer from "@/components/site/Footer";
import { Blocks } from "@/components/site/Blocks";
import NotFound from "./NotFound";
import { useLang } from "@/context/LangContext";
import { applySeo } from "@/pages/seo/seo";
function PageLoader() {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-accent/20 border-t-accent" aria-label="Loading" />
        </div>
    );
}

export default function SitePage() {
    const { pathname } = useLocation();
    const { lang, pick } = useLang();
    const slug = pathname === "/" ? "home" : pathname.replace(/^\/+|\/+$/g, "");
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

    useEffect(() => {
        if (!page) return;
        const seo = page.seo || {};
        applySeo({
            title: seo[lang]?.title || pick(page.title) || "Elite Master",
            description: seo[lang]?.description || "",
            path: page.slug === "home" ? "/" : `/${page.slug}`,
        });
    }, [page, lang, pick]);

    if (page === undefined) return <PageLoader />;
    if (page === null) return <NotFound />;

    return (
        <div className="min-h-screen" data-testid="site-page" data-page-slug={page.slug}>
            <Header />
            <FreeMenusLayer />
            <main>
                <Blocks blocks={page.blocks} />
            </main>
            <Footer />
        </div>
    );
}
