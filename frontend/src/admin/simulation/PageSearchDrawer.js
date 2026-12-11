import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, Search, X, Columns2, Sparkles, CheckCircle2 } from "lucide-react";

function getTitle(page) {
    if (!page) return "Без назви";
    if (typeof page.title === "string") return page.title || "Без назви";
    return page.title?.ua || page.title?.ru || page.slug || "Без назви";
}

const PageSearchDrawer = forwardRef(function PageSearchDrawer(
    { open, pages = [], loading = false, query = "", onQueryChange, onSelectPage, onClose, onVoiceCommand },
    ref
) {
    const [active, setActive] = useState(0);
    const [twoCol, setTwoCol] = useState(true);
    const listRef = useRef(null);

    const filtered = useMemo(() => {
        const q = (query || "").toLowerCase().trim();
        if (!q) return pages;
        return pages.filter((p) => {
            const t = getTitle(p).toLowerCase();
            const s = (p.slug || "").toLowerCase();
            return t.includes(q) || s.includes(q);
        });
    }, [pages, query]);

    useEffect(() => { setActive(0); }, [query, open]);

    useImperativeHandle(ref, () => ({
        selectActive: () => filtered[active] && onSelectPage?.(filtered[active]),
        move: (dir) => setActive((i) => Math.max(0, Math.min(filtered.length - 1, i + dir))),
        toggleColumns: () => setTwoCol((v) => !v),
    }));

    if (!open) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-y-0 left-0 z-40 flex w-full max-w-xl flex-col border-r bg-white/95 shadow-2xl backdrop-blur"
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b px-4 py-3">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0A44CA] text-white shadow-lg">
                            <Search className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="font-semibold text-[#0A44CA]">Пошук сторінок</p>
                            <p className="text-[11px] text-muted-foreground">L.U.N.O.S. · скажіть назву або номер</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setTwoCol((v) => !v)}
                            className="rounded-xl border border-[#0A44CA]/20 px-2.5 py-1 text-[11px] font-semibold text-[#0A44CA] hover:bg-[#0A44CA]/5"
                        >
                            <Columns2 className="mr-1 inline h-3.5 w-3.5" />
                            {twoCol ? "2 кол" : "1 кол"}
                        </button>
                        <button type="button" onClick={onClose} className="rounded-full p-1.5 hover:bg-muted">
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 px-4 py-2 text-[11px]">
                    <div className="rounded-xl border border-[#0A44CA]/10 bg-white px-2 py-1.5">
                        <p className="text-muted-foreground">Усього</p>
                        <p className="font-bold text-[#0A44CA]">{pages.length}</p>
                    </div>
                    <div className="rounded-xl border border-[#0A44CA]/10 bg-white px-2 py-1.5">
                        <p className="text-muted-foreground">Знайдено</p>
                        <p className="font-bold text-[#0A44CA]">{filtered.length}</p>
                    </div>
                    <div className="rounded-xl border border-[#0A44CA]/10 bg-white px-2 py-1.5">
                        <p className="text-muted-foreground">Позиція</p>
                        <p className="font-bold text-[#0A44CA]">#{active + 1}</p>
                    </div>
                </div>

                {/* Search input */}
                <div className="px-4 pb-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0A44CA]/50" />
                        <input
                            value={query}
                            onChange={(e) => onQueryChange?.(e.target.value)}
                            placeholder="Фільтр або скажіть голосом…"
                            className="w-full rounded-xl border border-[#0A44CA]/20 bg-[#F8FAFF] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0A44CA]/50"
                            autoFocus
                        />
                    </div>
                    <p className="mt-1 text-[10px] text-muted-foreground">«скрол вниз», «дві колонки», «відкрий», «опублікувати»</p>
                </div>

                {/* List */}
                <div ref={listRef} className="flex-1 overflow-y-auto px-4 pb-4">
                    {loading ? (
                        <div className="space-y-2">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#0A44CA]/5" />
                            ))}
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="rounded-2xl border border-dashed py-10 text-center text-sm text-muted-foreground">
                            Сторінок не знайдено
                        </div>
                    ) : (
                        <div className={twoCol ? "grid grid-cols-2 gap-2.5" : "space-y-2"}>
                            {filtered.map((p, i) => (
                                <button
                                    key={p.id || i}
                                    type="button"
                                    onClick={() => onSelectPage?.(p)}
                                    className={`rounded-2xl border p-3 text-left transition ${
                                        i === active
                                            ? "border-[#0A44CA] bg-[#0A44CA]/5 shadow-md"
                                            : "border-[#0A44CA]/10 bg-white hover:border-[#0A44CA]/30"
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#0A44CA]/10 text-[11px] font-bold text-[#0A44CA]">
                                            {i + 1}
                                        </span>
                                        {p.published !== false && (
                                            <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-600">
                                                <CheckCircle2 className="h-2.5 w-2.5" /> Опубл.
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-2 line-clamp-2 text-sm font-medium">{getTitle(p)}</p>
                                    <p className="mt-1 truncate text-[11px] text-muted-foreground">/{p.slug || ""}</p>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer hint */}
                <div className="border-t px-4 py-2 text-center text-[11px] text-muted-foreground">
                    <Sparkles className="mr-1 inline h-3 w-3 text-[#0A44CA]" />
                    Скажіть номер або назву · «відкрий» · «дві колонки»
                </div>
            </motion.div>
        </AnimatePresence>
    );
});

export default PageSearchDrawer;
