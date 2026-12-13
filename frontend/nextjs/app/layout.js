import "./globals.css";
import { SITE_ORIGIN, getSiteSettings, pickLang } from "@/lib/site-api";

export async function generateMetadata() {
  const settings = await getSiteSettings();
  const brand = pickLang(settings?.brand, "ua") || "Elite Master";
  const tagline = pickLang(settings?.tagline, "ua") || "Сервіс побутової техніки у Києві";
  return {
    title: {
      default: `${brand} — ${tagline}`,
      template: `%s | ${brand}`,
    },
    description: tagline,
    metadataBase: new URL(SITE_ORIGIN),
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="uk">
      <body className="bg-[#F9F8F6] text-[#1C1D20] antialiased selection:bg-[#1C1D20] selection:text-white">
        {children}
      </body>
    </html>
  );
}
