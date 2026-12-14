export function buildMetadata({ title, description, path = "/" }) {
    const site = process.env.NEXT_PUBLIC_SITE_URL || "https://www.elite-master.com.ua";
    const url = path.startsWith("http") ? path : `${site.replace(/\/$/, "")}${path}`;
    return {
        title: title || "Elite Master",
        description: description || "",
        alternates: { canonical: url },
        openGraph: {
            title: title || "Elite Master",
            description: description || "",
            url,
            type: "website",
        },
    };
}
