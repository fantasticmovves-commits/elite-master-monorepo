export const dynamic = "force-dynamic";

import CmsPage from "@/components/CmsPage";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata() {
    try {
        const base = process.env.NEXT_PUBLIC_BACKEND_URL || "";
        const res = await fetch(`${base}/api/pages/by-slug/home`, { next: { revalidate: 30 } });
        if (!res.ok) return buildMetadata({ title: "Elite Master", path: "/" });
        const page = await res.json();
        const seo = page.seo?.ua || page.seo?.ru || {};
        return buildMetadata({
            title: seo.title || page.title?.ua || "Elite Master",
            description: seo.description || "",
            path: "/",
        });
    } catch {
        return buildMetadata({ title: "Elite Master", path: "/" });
    }
}

export default function HomePage() {
    return <CmsPage slug="home" />;
}
