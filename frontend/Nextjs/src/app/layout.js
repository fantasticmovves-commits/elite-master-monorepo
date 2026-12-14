export const dynamic = "force-dynamic";

import "./globals.css";
import { Suspense } from "react";
import Providers from "@/components/Providers";

export const metadata = {
    title: {
        default: "Elite Master — ремонт побутової техніки",
        template: "%s · Elite Master",
    },
    description: "Ремонт холодильників, пральних машин та іншої техніки у Києві",
};

export default function RootLayout({ children }) {
    return (
        <html lang="uk">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Manrope:wght@400;500;600;700&display=swap"
                    rel="stylesheet"
                />
            </head>
            <body className="min-h-screen bg-background font-sans antialiased">
                <Providers>
                    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Завантаження…</div>}>
                        {children}
                    </Suspense>
                </Providers>
            </body>
        </html>
    );
}
