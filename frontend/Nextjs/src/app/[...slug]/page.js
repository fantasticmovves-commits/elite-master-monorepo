export const dynamic = "force-dynamic";

import CmsPage from "@/components/CmsPage";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }) {
    const slug = (params.slug || []).join("/");
    try {
        const base = process.env.NEXT_PUBLIC_BACKEND_URL || "";
        const res = await fetch(`${base}/api/pages/by-slug/${slug}`, { next: { revalidate: 30 } });
        if (!res.ok) return buildMetadata({ title: "Сторінку не знайдено", path: `/${slug}` });
        const page = await res.json();
        const seo = page.seo?.ua || page.seo?.ru || {};
        return buildMetadata({
            title: seo.title || page.title?.ua || page.slug,
            description: seo.description || "",
            path: `/${slug}`,
        });
    } catch {
        return buildMetadata({ title: "Elite Master", path: `/${slug}` });
    }
}

export default function DynamicPage({ params }) {
    const slug = (params.slug || []).join("/") || "home";
    return <CmsPage slug={slug} />;
}
