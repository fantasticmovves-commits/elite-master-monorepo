import "./globals.css";
import { Suspense } from "react";
import { Manrope, Cormorant_Garamond } from "next/font/google";
import CustomCodeClient from "@/components/CustomCodeClient";
import VisitorTracker from "@/components/VisitorTracker";
import { SITE_ORIGIN, getSiteSettings, pickLang } from "@/lib/site-api";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export async function generateMetadata() {
  const settings = await getSiteSettings();
  const brand = pickLang(settings?.brand, "ua") || "Elite Master";
  const tagline =
    pickLang(settings?.tagline, "ua") ||
    "Ремонт побутової техніки у Києві: пральні машини, холодильники, кондиціонери, посудомийки";
  return {
    title: {
      default: `${brand} — Ремонт побутової техніки у Києві`,
      template: `%s | ${brand}`,
    },
    description: tagline,
    metadataBase: new URL(SITE_ORIGIN),
    verification: {
      google: "t5GQ2dRkaHRQvnOKTLYwYKD10toi1aAQWMHRdqhnBpo",
    },
    icons: {
      icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='9' fill='%230A44CA'/%3E%3Cpath d='M9 20.5 16 13l7 7.5' stroke='white' stroke-width='2.6' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M12 24.5h8' stroke='white' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E",
    },
  };
}

export default async function RootLayout({ children }) {
  const settings = await getSiteSettings();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: "Elite Master",
    description:
      "Сервісний центр з ремонту побутової техніки у Києві: пральні машини, холодильники, кондиціонери та посудомийні машини. Виїзд майстра додому.",
    telephone: "+380444666632",
    address: {
      "@type": "PostalAddress",
      streetAddress: "вул. Озерна, 4",
      addressLocality: "Київ",
      addressCountry: "UA",
    },
    areaServed: "Київ та Київська область",
    openingHours: "Mo-Su 09:00-20:00",
  };

  return (
    <html lang="uk" className={`${manrope.variable} ${cormorant.variable}`}>
      <body className="bg-[#F9F8F6] text-[#191B20] antialiased selection:bg-[#0A44CA] selection:text-white" style={{ zoom: 0.95 }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Suspense fallback={null}>
          <VisitorTracker />
        </Suspense>
        <CustomCodeClient settings={settings} />
        {children}
      </body>
    </html>
  );
}
