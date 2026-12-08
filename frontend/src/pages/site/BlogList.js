import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import api from "@/api";
import Header from "@/components/site/Header";
import { FreeMenusLayer } from "@/components/site/CustomMenuRenderer";
import Footer from "@/components/site/Footer";
import Reveal, { SectionHead } from "@/components/site/Reveal";
import { STR } from "@/i18n";
import { useLang } from "@/context/LangContext";
import { applySeo } from "@/pages/seo/seo";
import { useEffect, useMemo, useState } from "react";
import { imgSrc } from "@/admin/fields";

// Тематичні вкладки. Фільтрація тільки на боці браузера: URL статей і сторінки /blog не змінюються.
const TOPICS = [
    { id: "fridge", re: /holodyl|холодил|холодиль|refrigerator|fridge/i, label: { ua: "Холодильники", ru: "Холодильники" } },
    { id: "washing", re: /pral|пральн|стиральн|стирал|washing/i, label: { ua: "Пральні машини", ru: "Стиральные машины" } },
    { id: "ac", re: /kondyt|kondic|кондиц|кондиціон|кондиционер/i, label: { ua: "Кондиціонери", ru: "Кондиционеры" } },
    { id: "dish", re: /posudom|посудом|dishwash/i, label: { ua: "Посудомийки", ru: "Посудомойки" } },
];

const ALL_LABEL = { ua: "Усі статті", ru: "Все статьи" };
const EMPTY_TOPIC = { ua: "У цій темі поки немає статей.", ru: "В этой теме пока нет статей." };

// Тема визначається за тим, яка техніка згадується першою в заголовку або slug.
function detectTopic(post) {
    const text = `${post.slug || ""} ${post.title?.ua || ""} ${post.title?.ru || ""}`;
    let best = null;
    let bestIdx = Infinity;
    for (const t of TOPICS) {
        const m = text.search(t.re);
        if (m !== -1 && m < bestIdx) {
            best = t.id;
            bestIdx = m;
        }
    }
    return best;
}

export default function BlogList() {
    const { lang, pick } = useLang();
    const { data: posts = [] } = useQuery({
        queryKey: ["blog"],
        queryFn: async () => (await api.get("/blog")).data,
    });

    const [topic, setTopic] = useState(() => {
        const h = (typeof window !== "undefined" ? window.location.hash : "").replace("#", "");
        return TOPICS.some((t) => t.id === h) ? h : "all";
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

    const topicOf = useMemo(() => {
        const map = {};
        posts.forEach((p) => {
            map[p.id] = detectTopic(p);
        });
        return map;
    }, [posts]);

    const counts = useMemo(() => {
        const c = { all: posts.length };
        TOPICS.forEach((t) => {
            c[t.id] = posts.filter((p) => topicOf[p.id] === t.id).length;
        });
        return c;
    }, [posts, topicOf]);

    const tabs = [{ id: "all", label: ALL_LABEL }, ...TOPICS.filter((t) => counts[t.id] > 0)];
    const activeTopic = tabs.some((t) => t.id === topic) ? topic : "all";

    const choose = (id) => {
        setTopic(id);
        // Якір (#) не створює нової адреси для пошуковиків: canonical і так завжди /blog.
        try {
            const url = window.location.pathname + window.location.search + (id === "all" ? "" : `#${id}`);
            window.history.replaceState(window.history.state, "", url);
        } catch (e) {
            /* ignore */
        }
    };

    return (
        <div className="min-h-screen" data-testid="blog-list-page">
            <Header />
            <FreeMenusLayer />
            <main className="pt-[120px] md:pt-[150px]">
                <section className="pb-16 md:pb-24">
                    <div className="mx-auto max-w-[1200px] px-6 md:px-10">
                        <SectionHead title={STR.blogTitle[lang]} eyebrow="Elite Master" />
                        {posts.length > 0 && tabs.length > 2 ? (
                            <div
                                className="mt-8 flex flex-wrap gap-2.5"
                                role="group"
                                aria-label={lang === "ua" ? "Теми статей" : "Темы статей"}
                                data-testid="blog-topic-tabs"
                            >
                                {tabs.map((t) => {
                                    const active = activeTopic === t.id;
                                    return (
                                        <button
                                            key={t.id}
                                            type="button"
                                            onClick={() => choose(t.id)}
                                            aria-pressed={active}
                                            data-testid={`blog-tab-${t.id}`}
                                            className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[14px] font-semibold transition-all ${
                                                active
                                                    ? "border-transparent bg-accent text-white shadow-[0_8px_22px_rgba(37,99,235,0.28)]"
                                                    : "border-border bg-white text-foreground/80 hover:border-accent hover:text-accent"
                                            }`}
                                        >
                                            {t.label[lang]}
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[11.5px] leading-none ${
                                                    active ? "bg-white/25 text-white" : "bg-black/5 text-foreground/60"
                                                }`}
                                            >
                                                {counts[t.id]}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        ) : null}
                        {posts.length === 0 ? (
                            <p className="mt-12 text-[15px] text-muted-foreground">{STR.blogEmpty[lang]}</p>
                        ) : (
                            <>
                                {activeTopic !== "all" && counts[activeTopic] === 0 ? (
                                    <p className="mt-10 text-[15px] text-muted-foreground">{EMPTY_TOPIC[lang]}</p>
                                ) : null}
                                <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3" data-testid="blog-grid">
                                    {posts.map((post, i) => {
                                        const visible = activeTopic === "all" || topicOf[post.id] === activeTopic;
                                        // Усі картки лишаються в HTML (внутрішні посилання для Google не зникають), невідповідні лише ховаються.
                                        return (
                                            <div key={post.id} className={visible ? "" : "hidden"} aria-hidden={visible ? undefined : true}>
                                                <Reveal delay={i * 0.07}>
                                                    <Link
                                                        to={`/blog/${post.slug}`}
                                                        className="group block overflow-hidden rounded-2xl border border-border bg-white transition-all hover:shadow-[0_16px_48px_rgba(0,0,0,0.08)]"
                                                        data-testid={`blog-card-${post.slug}`}
                                                        tabIndex={visible ? undefined : -1}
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
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
}
