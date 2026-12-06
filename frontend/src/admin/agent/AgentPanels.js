import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";
import { ChevronDown, Globe, Loader2, Mail, Plus, RotateCcw, Trash2 } from "lucide-react";
import { apiErrorText } from "@/api";
import { agentApi, fmtDateTime } from "@/admin/agent/agentApi";

export function CompetitorsPanel() {
    const qc = useQueryClient();
    const [url, setUrl] = useState("");
    const [note, setNote] = useState("");
    const { data: items = [] } = useQuery({ queryKey: ["agent-competitors"], queryFn: () => agentApi("get", "/competitors") });

    const refresh = () => {
        qc.invalidateQueries({ queryKey: ["agent-competitors"] });
        qc.invalidateQueries({ queryKey: ["agent-state"] });
    };

    const add = async (e) => {
        e.preventDefault();
        try {
            await agentApi("post", "/competitors", { url, note });
            setUrl("");
            setNote("");
            toast.success("Конкурент добавлен");
            refresh();
        } catch (err) {
            toast.error(apiErrorText(err));
        }
    };

    const remove = async (id) => {
        try {
            await agentApi("delete", `/competitors/${id}`);
            toast.success("Убран из отслеживания");
            refresh();
        } catch (err) {
            toast.error(apiErrorText(err));
        }
    };

    return (
        <div className="space-y-5" data-testid="agent-competitors-panel">
            <form onSubmit={add} className="admin-card flex flex-wrap items-end gap-3 p-5">
                <label className="min-w-[220px] flex-1 text-[12.5px] font-semibold text-muted-foreground">
                    Сайт конкурента
                    <input
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="например, example.com.ua"
                        className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-[14px] font-normal text-foreground outline-none focus:border-accent"
                        data-testid="agent-competitor-url-input"
                    />
                </label>
                <label className="min-w-[180px] flex-1 text-[12.5px] font-semibold text-muted-foreground">
                    Заметка (необязательно)
                    <input
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="чем он опасен"
                        className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-[14px] font-normal text-foreground outline-none focus:border-accent"
                        data-testid="agent-competitor-note-input"
                    />
                </label>
                <button
                    type="submit"
                    disabled={!url.trim()}
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-[13.5px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                    data-testid="agent-competitor-add-button"
                >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Добавить
                </button>
            </form>

            <div className="admin-card overflow-hidden" data-testid="agent-competitors-list">
                {items.length === 0 ? (
                    <p className="p-10 text-center text-[14px] text-muted-foreground" data-testid="agent-competitors-empty">
                        Список пуст. Добавьте сайты, которые стоят выше вас в Google по запросам вроде «ремонт стиральных машин Киев» — агент будет читать их каждую неделю и сравнивать с вашим сайтом.
                    </p>
                ) : (
                    items.map((c) => (
                        <div key={c.id} className="flex items-center gap-3 border-b border-border/60 px-5 py-3.5 last:border-b-0" data-testid={`agent-competitor-${c.domain}`}>
                            <Globe className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                            <div className="min-w-0 flex-1">
                                <a href={c.url} target="_blank" rel="noreferrer" className="text-[14px] font-semibold hover:text-accent">{c.domain}</a>
                                <p className="text-[12.5px] text-muted-foreground">{c.note || `добавлен ${fmtDateTime(c.created_at)}`}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => remove(c.id)}
                                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors hover:border-red-400 hover:text-red-600"
                                aria-label={`Убрать ${c.domain}`}
                                data-testid={`agent-competitor-remove-${c.domain}`}
                            >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

function ReportItem({ report, defaultOpen }) {
    const [open, setOpen] = useState(defaultOpen);
    const running = report.status === "running";
    return (
        <div className="admin-card overflow-hidden" data-testid={`agent-report-${report.status}`}>
            <button type="button" onClick={() => setOpen(!open)} disabled={report.status !== "ready"} className="flex w-full items-center gap-3 px-5 py-4 text-left" data-testid="agent-report-toggle">
                <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-semibold">Отчёт от {fmtDateTime(report.created_at)}</p>
                    <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                        {report.trigger}
                        {report.competitors ? ` · конкурентов: ${report.competitors.length}` : ""}
                    </p>
                </div>
                {running ? (
                    <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-accent">
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        формируется…
                    </span>
                ) : null}
                {report.status === "failed" ? <span className="text-[12.5px] font-semibold text-red-600">не удалось сформировать</span> : null}
                {report.telegram ? <span className="text-[12px] text-muted-foreground">отправлен в Telegram</span> : null}
                {report.emailed ? (
                    <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        отправлен на почту
                    </span>
                ) : null}
                {report.status === "ready" ? <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" /> : null}
            </button>
            {open && report.status === "ready" ? (
                <div className="rich-text border-t border-border px-5 py-4 text-[14px] leading-relaxed text-foreground/90" data-testid="agent-report-content">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{report.content}</ReactMarkdown>
                </div>
            ) : null}
        </div>
    );
}

export function ReportsPanel({ schedule }) {
    const qc = useQueryClient();
    const { data: reports = [] } = useQuery({
        queryKey: ["agent-reports"],
        queryFn: () => agentApi("get", "/reports"),
        refetchInterval: (query) => ((query.state.data || []).some((r) => r.status === "running") ? 4000 : false),
    });
    const running = reports.some((r) => r.status === "running");

    const run = async () => {
        try {
            await agentApi("post", "/reports/run");
            toast.success("Отчёт формируется — обычно это занимает около минуты");
            qc.invalidateQueries({ queryKey: ["agent-reports"] });
        } catch (err) {
            toast.error(apiErrorText(err));
        }
    };

    return (
        <div className="space-y-4" data-testid="agent-reports-panel">
            <div className="admin-card flex flex-wrap items-center gap-3 p-5">
                <p className="min-w-[220px] flex-1 text-[13.5px] text-muted-foreground">
                    Автоматически: <span className="font-semibold text-foreground">{schedule}</span>. Отчёт сохраняется здесь и уходит на почту для уведомлений. Отчёт только читает сайты — ничего не меняет.
                </p>
                <button
                    type="button"
                    onClick={run}
                    disabled={running}
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-[13.5px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                    data-testid="agent-report-run-button"
                >
                    {running ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                    Сформировать сейчас
                </button>
            </div>
            {reports.length === 0 ? (
                <p className="admin-card p-10 text-center text-[14px] text-muted-foreground" data-testid="agent-reports-empty">Отчётов пока нет. Первый появится в понедельник — или сформируйте его сейчас.</p>
            ) : (
                reports.map((r, i) => <ReportItem key={`${r.id}-${r.status}`} report={r} defaultOpen={i === 0} />)
            )}
        </div>
    );
}

const KIND = {
    question: { text: "Запрос", cls: "bg-slate-200 text-slate-700" },
    read: { text: "Чтение", cls: "bg-sky-100 text-sky-800" },
    plan_proposed: { text: "План предложен", cls: "bg-amber-100 text-amber-800" },
    plan_approved: { text: "Разрешение", cls: "bg-emerald-100 text-emerald-800" },
    plan_rejected: { text: "Отклонено", cls: "bg-slate-200 text-slate-700" },
    action_done: { text: "Изменение", cls: "bg-emerald-600 text-white" },
    action_failed: { text: "Ошибка", cls: "bg-red-100 text-red-700" },
    action_reverted: { text: "Откат", cls: "bg-violet-100 text-violet-800" },
    report: { text: "Отчёт", cls: "bg-indigo-100 text-indigo-800" },
    report_failed: { text: "Ошибка отчёта", cls: "bg-red-100 text-red-700" },
    competitor_added: { text: "Конкурент", cls: "bg-slate-200 text-slate-700" },
    competitor_removed: { text: "Конкурент", cls: "bg-slate-200 text-slate-700" },
    robot_check: { text: "Вид робота", cls: "bg-sky-100 text-sky-800" },
    keyword: { text: "Ключевое слово", cls: "bg-slate-200 text-slate-700" },
    settings: { text: "Настройки", cls: "bg-slate-200 text-slate-700" },
    telegram: { text: "Telegram", cls: "bg-sky-100 text-sky-800" },
};

export function HistoryPanel() {
    const qc = useQueryClient();
    const [onlyChanges, setOnlyChanges] = useState(false);
    const { data: log = [] } = useQuery({ queryKey: ["agent-log"], queryFn: () => agentApi("get", "/log") });
    const rows = onlyChanges ? log.filter((e) => e.kind.startsWith("action_") || e.kind.startsWith("plan_")) : log;

    const revert = async (id) => {
        try {
            await agentApi("post", `/log/${id}/revert`);
            toast.success("Изменение откачено");
        } catch (err) {
            toast.error(apiErrorText(err));
        }
        qc.invalidateQueries({ queryKey: ["agent-log"] });
    };

    return (
        <div data-testid="agent-history-panel">
            <label className="mb-3 inline-flex cursor-pointer items-center gap-2 text-[13px] text-muted-foreground">
                <input type="checkbox" checked={onlyChanges} onChange={(e) => setOnlyChanges(e.target.checked)} className="h-4 w-4 accent-[rgb(var(--accent-rgb))]" data-testid="agent-history-only-changes" />
                Только планы и изменения на сайте
            </label>
            <div className="admin-card overflow-hidden">
                {rows.length === 0 ? (
                    <p className="p-10 text-center text-[14px] text-muted-foreground" data-testid="agent-history-empty">История пуста.</p>
                ) : (
                    rows.map((e) => {
                        const kind = KIND[e.kind] || { text: e.kind, cls: "bg-slate-200 text-slate-700" };
                        return (
                            <div key={e.id} className="flex flex-wrap items-start gap-3 border-b border-border/60 px-5 py-3 last:border-b-0" data-testid={`agent-log-${e.kind}`}>
                                <span className="w-28 shrink-0 pt-0.5 text-[12px] text-muted-foreground">{fmtDateTime(e.at)}</span>
                                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${kind.cls}`}>{kind.text}</span>
                                <div className="min-w-0 flex-1">
                                    <p className="break-words text-[13.5px]">{e.title}</p>
                                    {e.detail ? <p className="mt-0.5 break-words text-[12.5px] text-muted-foreground">{e.detail}</p> : null}
                                </div>
                                {e.can_revert ? (
                                    <button
                                        type="button"
                                        onClick={() => revert(e.id)}
                                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12px] font-semibold transition-colors hover:border-accent hover:text-accent"
                                        data-testid="agent-log-revert-button"
                                    >
                                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                        Откатить
                                    </button>
                                ) : null}
                                {e.reverted ? <span className="shrink-0 text-[12px] font-semibold text-violet-700">откачено</span> : null}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
