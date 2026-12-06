import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Globe, Phone, Trash2 } from "lucide-react";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";

const TABS = [
    { key: "all", label: "Усі" },
    { key: "new", label: "Нові" },
    { key: "done", label: "Виконані" },
];

function LeadsList() {
    const qc = useQueryClient();
    const [tab, setTab] = useState("all");
    const { data: leads = [] } = useQuery({
        queryKey: ["leads"],
        queryFn: async () => (await api.get("/admin/leads")).data,
        refetchInterval: 30_000,
    });

    const setStatus = useMutation({
        mutationFn: ({ id, status }) => api.put(`/admin/leads/${id}`, { status }),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["leads"] }),
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const remove = useMutation({
        mutationFn: (id) => api.delete(`/admin/leads/${id}`),
        onSuccess: () => {
            toast.success("Заявку видалено");
            qc.invalidateQueries({ queryKey: ["leads"] });
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const filtered = tab === "all" ? leads : leads.filter((l) => l.status === tab);
    const newCount = leads.filter((l) => l.status === "new").length;

    return (
        <>
            <div className="flex flex-wrap items-center justify-end gap-4">
                <div className="flex gap-1 rounded-full border border-border/60 bg-white p-1" data-testid="leads-filter">
                    {TABS.map((t) => (
                        <button
                            key={t.key}
                            onClick={() => setTab(t.key)}
                            className={`rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors ${
                                tab === t.key ? "bg-accent text-white" : "text-muted-foreground hover:text-foreground"
                            }`}
                            data-testid={`leads-filter-${t.key}`}
                        >
                            {t.label} {t.key === "new" && newCount ? `(${newCount})` : ""}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mt-6 space-y-3" data-testid="leads-list">
                {filtered.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border bg-white p-12 text-center text-muted-foreground">
                        Заявок ще немає. Вони з'являться тут після заповнення форми на сайті.
                    </div>
                ) : (
                    filtered.map((lead) => (
                        <div
                            key={lead.id}
                            className={`rounded-2xl border bg-white p-5 ${lead.status === "new" ? "border-accent/40" : "border-border/60"}`}
                            data-testid={`lead-row-${lead.id}`}
                        >
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <p className="text-[16px] font-semibold" data-testid={`lead-name-${lead.id}`}>{lead.name}</p>
                                        {lead.status === "new" ? (
                                            <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold text-accent" data-testid={`lead-badge-new-${lead.id}`}>
                                                нова
                                            </span>
                                        ) : (
                                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600" data-testid={`lead-badge-done-${lead.id}`}>
                                                виконана
                                            </span>
                                        )}
                                    </div>
                                    <a
                                        href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}
                                        className="mt-1.5 inline-flex items-center gap-2 text-[15px] font-semibold text-accent"
                                        data-testid={`lead-phone-${lead.id}`}
                                    >
                                        <Phone className="h-4 w-4" aria-hidden="true" />
                                        {lead.phone}
                                    </a>
                                    {lead.appliance ? (
                                        <p className="mt-1 text-[13px] text-muted-foreground" data-testid={`lead-appliance-${lead.id}`}>
                                            Техніка: {lead.appliance}
                                        </p>
                                    ) : null}
                                    {lead.message ? (
                                        <p className="mt-2 max-w-xl text-[14px] text-foreground/80" data-testid={`lead-message-${lead.id}`}>
                                            {lead.message}
                                        </p>
                                    ) : null}
                                    <p className="mt-2 text-[12px] text-muted-foreground" data-testid={`lead-date-${lead.id}`}>
                                        {new Date(lead.created_at).toLocaleString("uk-UA")}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {lead.status === "new" ? (
                                        <button
                                            onClick={() => setStatus.mutate({ id: lead.id, status: "done" })}
                                            className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-[13px] font-semibold transition-colors hover:border-emerald-500 hover:text-emerald-600"
                                            data-testid={`lead-mark-done-${lead.id}`}
                                        >
                                            <Check className="h-4 w-4" aria-hidden="true" />
                                            Виконано
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => setStatus.mutate({ id: lead.id, status: "new" })}
                                            className="rounded-full border border-border px-4 py-2 text-[13px] font-semibold transition-colors hover:border-accent hover:text-accent"
                                            data-testid={`lead-mark-new-${lead.id}`}
                                        >
                                            Повернути в нові
                                        </button>
                                    )}
                                    <button
                                        onClick={() => remove.mutate(lead.id)}
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-red-300 hover:text-red-500"
                                        aria-label="Видалити заявку"
                                        data-testid={`lead-delete-${lead.id}`}
                                    >
                                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </>
    );
}

function ReviewsList() {
    const qc = useQueryClient();
    const { data: subs = [] } = useQuery({
        queryKey: ["review-submissions"],
        queryFn: async () => (await api.get("/admin/review-submissions")).data,
    });

    const publish = useMutation({
        mutationFn: (id) => api.post(`/admin/review-submissions/${id}/publish`),
        onSuccess: () => {
            toast.success("Відгук опубліковано на сторінці /reviews");
            qc.invalidateQueries({ queryKey: ["review-submissions"] });
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const remove = useMutation({
        mutationFn: (id) => api.delete(`/admin/review-submissions/${id}`),
        onSuccess: () => {
            toast.success("Відгук видалено");
            qc.invalidateQueries({ queryKey: ["review-submissions"] });
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    return (
        <div className="mt-6 space-y-3" data-testid="reviews-list">
            {subs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border bg-white p-12 text-center text-muted-foreground">
                    Нових відгуків немає. Форма «Залишити відгук» — на сторінці /reviews.
                </div>
            ) : (
                subs.map((r) => (
                    <div
                        key={r.id}
                        className={`rounded-2xl border bg-white p-5 ${r.status === "new" ? "border-accent/40" : "border-border/60"}`}
                        data-testid={`review-row-${r.id}`}
                    >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="max-w-2xl">
                                <div className="flex items-center gap-3">
                                    <p className="text-[16px] font-semibold" data-testid={`review-sub-name-${r.id}`}>{r.name}</p>
                                    {r.rating ? (
                                        <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                                            {r.rating} / 5
                                        </span>
                                    ) : null}
                                    {r.status === "published" ? (
                                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600" data-testid={`review-sub-badge-${r.id}`}>
                                            опубліковано
                                        </span>
                                    ) : (
                                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600" data-testid={`review-sub-badge-${r.id}`}>
                                            на модерації
                                        </span>
                                    )}
                                </div>
                                <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/85" data-testid={`review-sub-text-${r.id}`}>
                                    {r.text}
                                </p>
                                <p className="mt-2 text-[12px] text-muted-foreground">{new Date(r.created_at).toLocaleString("uk-UA")}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                {r.status !== "published" ? (
                                    <button
                                        onClick={() => publish.mutate(r.id)}
                                        className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-accent-hover"
                                        data-testid={`review-sub-publish-${r.id}`}
                                    >
                                        <Globe className="h-4 w-4" aria-hidden="true" />
                                        Опублікувати
                                    </button>
                                ) : null}
                                <button
                                    onClick={() => remove.mutate(r.id)}
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-red-300 hover:text-red-500"
                                    aria-label="Видалити відгук"
                                    data-testid={`review-sub-delete-${r.id}`}
                                >
                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}

export default function Leads() {
    const [view, setView] = useState("leads");
    const { data: leads = [] } = useQuery({
        queryKey: ["leads"],
        queryFn: async () => (await api.get("/admin/leads")).data,
    });
    const { data: subs = [] } = useQuery({
        queryKey: ["review-submissions"],
        queryFn: async () => (await api.get("/admin/review-submissions")).data,
    });
    const newLeads = leads.filter((l) => l.status === "new").length;
    const pendingReviews = subs.filter((s) => s.status === "new").length;
    const stats = [
        { label: "Всього заявок", value: leads.length, testId: "stat-total-leads" },
        { label: "Нові заявки", value: newLeads, testId: "stat-new-leads" },
        { label: "Відгуки на модерації", value: pendingReviews, testId: "stat-pending-reviews" },
    ];
    return (
        <div data-testid="admin-leads-page">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <div className="admin-accent-bar mb-2.5" aria-hidden="true" />
                    <h1 className="font-serif text-3xl font-medium tracking-tight">
                        {view === "leads" ? "Заявки на ремонт" : "Відгуки на модерації"}
                    </h1>
                </div>
                <div className="flex gap-1 rounded-full border border-border/60 bg-white p-1" data-testid="leads-view-switch">
                    {[
                        { key: "leads", label: "Заявки" },
                        { key: "reviews", label: "Відгуки" },
                    ].map((v) => (
                        <button
                            key={v.key}
                            onClick={() => setView(v.key)}
                            className={`rounded-full px-5 py-2 text-[13.5px] font-semibold transition-colors ${
                                view === v.key ? "bg-accent text-white" : "text-muted-foreground hover:text-foreground"
                            }`}
                            data-testid={`view-tab-${v.key}`}
                        >
                            {v.label}
                        </button>
                    ))}
                </div>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3" data-testid="admin-stats-row">
                {stats.map((s) => (
                    <div key={s.testId} className="admin-card p-4 md:p-5" data-testid={s.testId}>
                        <p className="font-serif text-3xl font-medium text-accent md:text-4xl">{s.value}</p>
                        <p className="mt-1 text-[12px] text-muted-foreground md:text-[13px]">{s.label}</p>
                    </div>
                ))}
            </div>
            {view === "leads" ? <LeadsList /> : <ReviewsList />}
        </div>
    );
}
