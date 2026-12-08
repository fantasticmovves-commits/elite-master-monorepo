import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "@/api";
import Header from "@/components/site/Header";
import { FreeMenusLayer } from "@/components/site/CustomMenuRenderer";
import Footer from "@/components/site/Footer";
import NotFound from "@/pages/site/NotFound";
import Reveal from "@/components/site/Reveal";
import { LeadForm, FormContainer } from "@/components/site/LeadForm";
import { STR } from "@/i18n";
import { useLang } from "@/context/LangContext";
import { applySeo } from "@/pages/seo/seo";
import { imgSrc } from "@/admin/fields";

export default function BlogPost() {
    const { slug } = useParams();
    const { lang, pick } = useLang();
    const [post, setPost] = useState(undefined);

    useEffect(() => {
        let alive = true;
        setPost(undefined);
        api
            .get(`/blog/${slug}`)
            .then((r) => alive && setPost(r.data))
            .catch(() => alive && setPost(null));
        return () => {
            alive = false;
        };
    }, [slug]);

    useEffect(() => {
        if (!post) return;
        applySeo({
            title: post.seo?.[lang]?.title || `${pick(post.title)} — Elite Master`,
            description: post.seo?.[lang]?.description || pick(post.excerpt),
            path: `/blog/${post.slug}`,
        });
    }, [post, lang, pick]);

    if (post === undefined) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-accent/20 border-t-accent" aria-label="Loading" />
            </div>
        );
    }
    if (post === null) return <NotFound />;

    return (
        <div className="min-h-screen" data-testid="blog-post-page">
            <Header />
            <FreeMenusLayer />
            <main className="pt-[120px] md:pt-[150px]">
                <article className="mx-auto max-w-[880px] px-6 md:px-10">
                    <Reveal>
                        <Link
                            to="/blog"
                            className="inline-flex items-center gap-2 text-[13px] font-semibold text-muted-foreground transition-colors hover:text-accent"
                            data-testid="blog-back-link"
                        >
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            {STR.backToBlog[lang]}
                        </Link>
                    </Reveal>
                    <Reveal delay={0.08}>
                        <h1 className="mt-6 font-serif text-4xl font-medium leading-tight tracking-tight sm:text-5xl text-balance" data-testid="blog-post-title">
                            {pick(post.title)}
                        </h1>
                    </Reveal>
                    <Reveal delay={0.12}>
                        <p className="mt-4 text-[13px] font-semibold uppercase tracking-[0.18em] text-accent">
                            {new Date(post.created_at).toLocaleDateString(lang === "ua" ? "uk-UA" : "ru-RU", { day: "numeric", month: "long", year: "numeric" })}
                        </p>
                    </Reveal>
                    {post.image ? (
                        <Reveal delay={0.16} className="mt-8">
                            <img
                                src={imgSrc(post.image)}
                                alt={pick(post.title)}
                                className="aspect-[21/9] w-full rounded-2xl object-cover shadow-[0_24px_64px_rgba(0,0,0,0.10)]"
                                data-testid="blog-post-image"
                            />
                        </Reveal>
                    ) : null}
                    <Reveal delay={0.2} className="mt-10" data-testid="blog-post-body">
                        {(() => {
                            const body = pick(post.body);
                            if (/<[a-z][\s\S]*>/i.test(body)) {
                                return <div className="rich-text text-[16px] text-foreground/85" dangerouslySetInnerHTML={{ __html: body }} />;
                            }
                            return (
                                <div className="space-y-5">
                                    {body
                                        .split("\n")
                                        .filter(Boolean)
                                        .map((line, i) =>
                                            line.startsWith("## ") ? (
                                                <h2 key={i} className="pt-4 font-serif text-2xl font-medium tracking-tight">
                                                    {line.slice(3)}
                                                </h2>
                                            ) : (
                                                <p key={i} className="text-[16px] leading-relaxed text-foreground/85">
                                                    {line}
                                                </p>
                                            )
                                        )}
                                </div>
                            );
                        })()}
                    </Reveal>
                </article>
                <FormContainer title={pick(STR.formCtaTitle)} text={pick(STR.formCtaText)} />
            </main>
            <Footer />
        </div>
    );
}
