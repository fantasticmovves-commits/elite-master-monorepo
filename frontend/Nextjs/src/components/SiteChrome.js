"use client";

import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import { FreeMenusLayer } from "@/components/site/CustomMenuRenderer";

export default function SiteChrome({ children }) {
    return (
        <div className="min-h-screen">
            <Header />
            <FreeMenusLayer />
            <main>{children}</main>
            <Footer />
        </div>
    );
}
