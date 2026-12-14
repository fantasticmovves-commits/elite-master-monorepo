"use client";

import { useEffect, useState } from "react";
import CmsPage from "@/components/CmsPage";

export default function HomeClient() {
    const [boot, setBoot] = useState(false);
    useEffect(() => setBoot(true), []);

    // Avoid any SSR mismatch: render CMS only after mount
    if (!boot) {
        return (
            <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "system-ui" }}>
                Запуск…
            </div>
        );
    }

    return <CmsPage slug="home" />;
}
