import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import api from "@/api";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import Reveal, { SectionHead } from "@/components/site/Reveal";
import { STR } from "@/i18n";
import { useLang } from "@/context/LangContext";
import { applySeo } from "@/pages/seo/seo";
import { useEffect } from "react";
import { imgSrc } from "@/admin/fields";

export default function BlogList() {
    const { lang, pick } = useLang();
    const { data: posts = [] } = useQuery({
        queryKey: ["blog"],
        queryFn: async () => (await api.get("/blog")).data,
    });

    useEffect(() => {
        applySeo({
            title: lang === "ua" ? "Корисні поради — Elite Master" : "Полезные советы — Elite Master",
            description:
                lang === "ua"
                    ? "Поради з догляду за пральними машинами, холодильниками, кондиціонерами та посудомийками від майстрів Elite Master."
                    : "Советы по уходу за стиральными машинами, холодильниками, кондиционерами и посудомойками от мастеров Elite Master.",
            path: "/blog",
        });
    }, [lang]);

    return (
        <div className="min-h-screen" data-testid="blog-list-page">
            <Header />
            <main className="pt-[120px] md:pt-[150px]">
                <section className="pb-16 md:pb-24">
                    <div className="mx-auto max-w-[1200px] px-6 md:px-10">
                        <SectionHead title={STR.blogTitle[lang]} eyebrow="Elite Master" />
                        {posts.length === 0 ? (
                            <p className="mt-12 text-[15px] text-muted-foreground">{STR.blogEmpty[lang]}</p>
                        ) : (
                            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3" data-testid="blog-grid">
                                {posts.map((post, i) => (
                                    <Reveal key={post.id} delay={i * 0.07}>
                                        <Link
                                            to={`/blog/${post.slug}`}
                                            className="group block overflow-hidden rounded-2xl border border-border bg-white transition-all hover:shadow-[0_16px_48px_rgba(0,0,0,0.08)]"
                                            data-testid={`blog-card-${post.slug}`}
                                        >
                                            {post.image ? (
                                                <div className="overflow-hidden">
                                                    <img
                                                        src={imgSrc(post.image)}
                                                        alt={pick(post.title)}
                                                        loading="lazy"
                                                        className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                                    />
                                                </div>
                                            ) : null}
                                            <div className="p-7">
                                                <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-accent">
                                                    {new Date(post.created_at).toLocaleDateString(lang === "ua" ? "uk-UA" : "ru-RU")}
                                                </p>
                                                <h2 className="mt-3 font-serif text-[22px] font-medium leading-snug tracking-tight">
                                                    {pick(post.title)}
                                                </h2>
                                                <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-muted-foreground">
                                                    {pick(post.excerpt)}
                                                </p>
                                                <span className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-semibold text-accent">
                                                    {STR.readArticle[lang]}
                                                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                                                </span>
                                            </div>
                                        </Link>
                                    </Reveal>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
}
