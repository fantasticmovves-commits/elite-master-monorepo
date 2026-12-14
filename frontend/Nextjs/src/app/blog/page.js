"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import SiteChrome from "@/components/SiteChrome";
import { useLang } from "@/context/LangContext";

export default function BlogListPage() {
    const { pick } = useLang();
    const [posts, setPosts] = useState(undefined);

    useEffect(() => {
        api.get("/posts")
            .then((r) => setPosts(Array.isArray(r.data) ? r.data : r.data?.items || []))
            .catch(() => setPosts([]));
    }, []);

    return (
        <SiteChrome>
            <div className="mx-auto max-w-[1000px] px-6 py-16 md:px-10">
                <h1 className="font-serif text-4xl md:text-5xl">Блог</h1>
                {posts === undefined ? (
                    <p className="mt-8 text-muted-foreground">Завантаження…</p>
                ) : posts.length === 0 ? (
                    <p className="mt-8 text-muted-foreground">Поки немає опублікованих статей.</p>
                ) : (
                    <ul className="mt-10 space-y-6">
                        {posts.map((p) => (
                            <li key={p.id || p.slug} className="rounded-2xl border border-border/60 p-6 transition hover:border-accent/40">
                                <Link href={`/blog/${p.slug}`} className="font-serif text-2xl hover:text-accent">
                                    {pick(p.title) || p.slug}
                                </Link>
                                {p.excerpt ? (
                                    <p className="mt-2 text-[15px] text-muted-foreground">{pick(p.excerpt)}</p>
                                ) : null}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </SiteChrome>
    );
}
