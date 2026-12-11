import { forwardRef, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, Search, X } from "lucide-react";

function getTitle(page) {
    if (!page) return "Без назви";
    if (typeof page.title === "string") return page.title || "Без назви";
    return page.title?.ua || page.title?.ru || page.slug || "Без назви";
}

function normalize(s) {
    return (s || "").toLowerCase().replace(/ё/g, "е").replace(/[«»""'.,!?;:()—–-]/g, " ").replace(/\s+/g, " ").trim();
}

const PageSearchDrawer = forwardRef(function PageSearchDrawer(
    { open, pages = [], loading = false, query = "", onQueryChange, onSelect, onClose },
    ref
) {
    const [active, setActive] = useState(0);

    const filtered = useMemo(() => {
        const q = normalize(query);
        if (!q) return pages;
        return pages.filter((p) => {
            const t = normalize(`${getTitle(p)} ${p.slug || ""}`);
            return t.includes(q);
        });
    }, [pages, query]);

    return (
        <AnimatePresence>
            {open ? (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-40 flex items-end justify-center bg-black/30 p-4"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ y: 40 }}
                        animate={{ y: 0 }}
                        exit={{ y: 40 }}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-lg rounded-3xl border bg-white p-4 shadow-2xl"
                    >
                        <div className="mb-3 flex items-center justify-between">
                            <p className="font-semibold">Пошук сторінок</p>
                            <button type="button" onClick={onClose} className="rounded-full p-1 hover:bg-muted">
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <div className="relative mb-3">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                value={query}
                                onChange={(e) => onQueryChange(e.target.value)}
                                placeholder="Назва або slug…"
                                className="w-full rounded-xl border bg-background py-2 pl-9 pr-3 text-sm"
                                autoFocus
                            />
                        </div>
                        <div className="max-h-72 space-y-1 overflow-y-auto">
                            {loading ? (
                                <p className="py-6 text-center text-sm text-muted-foreground">Завантаження…</p>
                            ) : filtered.length === 0 ? (
                                <p className="py-6 text-center text-sm text-muted-foreground">Нічого не знайдено</p>
                            ) : (
                                filtered.map((p, i) => (
                                    <button
                                        key={p.id || i}
                                        type="button"
                                        onClick={() => onSelect(p)}
                                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-accent/10 ${
                                            i === active ? "bg-accent/10" : ""
                                        }`}
                                    >
                                        <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                                        <div className="min-w-0">
                                            <p className="truncate font-medium">{getTitle(p)}</p>
                                            <p className="truncate text-xs text-muted-foreground">/{p.slug}</p>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
});

export default PageSearchDrawer;
