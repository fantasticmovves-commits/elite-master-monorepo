"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import SiteChrome from "@/components/SiteChrome";
import { useLang } from "@/context/LangContext";

export default function BlogPostPage() {
    const params = useParams();
    const slug = params?.slug;
    const { pick } = useLang();
    const [post, setPost] = useState(undefined);

    useEffect(() => {
        if (!slug) return;
        api.get(`/posts/by-slug/${slug}`)
            .then((r) => setPost(r.data))
            .catch(() => setPost(null));
    }, [slug]);

    if (post === undefined) {
        return (
            <SiteChrome>
                <div className="flex min-h-[50vh] items-center justify-center">Завантаження…</div>
            </SiteChrome>
        );
    }
    if (post === null) {
        return (
            <SiteChrome>
                <div className="mx-auto max-w-xl px-6 py-32 text-center">
                    <h1 className="font-serif text-3xl">Статтю не знайдено</h1>
                </div>
            </SiteChrome>
        );
    }

    return (
        <SiteChrome>
            <article className="mx-auto max-w-[800px] px-6 py-16 md:px-10">
                <h1 className="font-serif text-4xl md:text-5xl">{pick(post.title) || post.slug}</h1>
                <div
                    className="prose prose-neutral mt-10 max-w-none"
                    dangerouslySetInnerHTML={{ __html: pick(post.body) || pick(post.content) || "" }}
                />
            </article>
        </SiteChrome>
    );
}
