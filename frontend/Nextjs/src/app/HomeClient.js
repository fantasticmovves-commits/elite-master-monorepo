"use client";

import dynamic from "next/dynamic";

// Весь CMS UI тільки в браузері — без SSR (leaflet/window не ламають сторінку)
const CmsPage = dynamic(() => import("@/components/CmsPage"), {
    ssr: false,
    loading: () => (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "system-ui, sans-serif",
                fontSize: 16,
                color: "#333",
            }}
        >
            Завантаження сайту…
        </div>
    ),
});

export default function HomeClient() {
    return <CmsPage slug="home" />;
}
