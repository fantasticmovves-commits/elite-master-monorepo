import { Link } from "react-router-dom";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import { STR } from "@/i18n";
import { useLang } from "@/context/LangContext";

export default function NotFound() {
    const { lang } = useLang();
    return (
        <div className="min-h-screen">
            <Header />
            <main className="flex min-h-[70vh] items-center justify-center px-6 pt-[76px]">
                <div className="max-w-md text-center" data-testid="not-found">
                    <p className="font-serif text-7xl text-accent/30">404</p>
                    <h1 className="mt-4 font-serif text-3xl font-medium tracking-tight">{STR.notFoundTitle[lang]}</h1>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{STR.notFoundText[lang]}</p>
                    <Link
                        to="/"
                        className="mt-8 inline-flex items-center rounded-full bg-accent px-8 py-4 text-[15px] font-semibold text-white transition-colors hover:bg-accent-hover"
                        data-testid="not-found-home-link"
                    >
                        {STR.toHome[lang]}
                    </Link>
                </div>
            </main>
            <Footer />
        </div>
    );
}
