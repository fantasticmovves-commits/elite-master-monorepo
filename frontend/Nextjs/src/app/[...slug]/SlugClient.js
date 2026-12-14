"use client";

import dynamic from "next/dynamic";

const CmsPage = dynamic(() => import("@/components/CmsPage"), {
    ssr: false,
    loading: () => (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "system-ui",
            }}
        >
            Завантаження…
        </div>
    ),
});

export default function SlugClient({ slug }) {
    return <CmsPage slug={slug} />;
}
