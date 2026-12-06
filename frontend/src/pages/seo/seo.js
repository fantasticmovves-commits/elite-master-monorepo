export function applySeo({ title, description, path }) {
    if (title) document.title = title;
    const setMeta = (attr, key, content) => {
        if (!content) return;
        let el = document.head.querySelector(`meta[${attr}="${key}"]`);
        if (!el) {
            el = document.createElement("meta");
            el.setAttribute(attr, key);
            document.head.appendChild(el);
        }
        el.setAttribute("content", content);
    };
    if (description) setMeta("name", "description", description);
    const origin = window.location.origin;
    setMeta("property", "og:title", title || "Elite Master");
    setMeta("property", "og:description", description || title || "");
    setMeta("property", "og:url", `${origin}${path}`);
    setMeta("property", "og:image", `${origin}/og-image.jpg`);
    setMeta("name", "twitter:image", `${origin}/og-image.jpg`);
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
        link = document.createElement("link");
        link.setAttribute("rel", "canonical");
        document.head.appendChild(link);
    }
    link.setAttribute("href", `${origin}${path}`);
}
