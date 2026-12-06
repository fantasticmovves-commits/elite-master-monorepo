import { useState } from "react";
import { toast } from "sonner";
import { Check, CircleAlert, Lock, MinusCircle, ShieldCheck, X } from "lucide-react";
import { apiErrorText } from "@/api";
import { agentApi } from "@/admin/agent/agentApi";

const TYPE_LABELS = {
    update_seo: "SEO",
    update_block_text: "Текст блока",
    create_post_draft: "Черновик статьи",
    publish_post: "Публикация",
    create_page: "Новая страница",
    update_page_meta: "Меню / заголовок",
    add_block: "Новый блок",
    remove_block: "Убрать блок",
    move_block: "Переставить блок",
    update_post: "Правка статьи",
    set_published: "Показать / скрыть",
    update_settings: "Настройки",
    set_custom_code: "Стили и скрипты",
    write_file: "Файл кода",
    edit_file: "Правка кода",
};

const PLAN_STATUS = {
    pending: { text: "Ждёт вашего разрешения", cls: "bg-amber-100 text-amber-800" },
    executed: { text: "Выполнен после разрешения", cls: "bg-emerald-100 text-emerald-800" },
    rejected: { text: "Отклонён — ничего не изменено", cls: "bg-slate-200 text-slate-700" },
    superseded: { text: "Заменён новым планом", cls: "bg-slate-200 text-slate-700" },
    executing: { text: "Выполняется…", cls: "bg-sky-100 text-sky-800" },
};

const ACTION_STATUS = {
    done: { text: "выполнено", icon: Check, cls: "text-emerald-600" },
    failed: { text: "ошибка", icon: CircleAlert, cls: "text-red-600" },
    skipped: { text: "пропущено", icon: MinusCircle, cls: "text-muted-foreground" },
};

function Value({ value }) {
    if (value == null || value === "") return <span className="text-muted-foreground">—</span>;
    if (typeof value === "string") return <span className="block max-h-72 overflow-y-auto whitespace-pre-wrap break-words">{value}</span>;
    return (
        <span className="block space-y-1">
            {Object.entries(value).map(([k, v]) => (
                <span key={k} className="block break-words">
                    <span className="font-semibold">{k}:</span> <span className="whitespace-pre-wrap">{typeof v === "object" ? JSON.stringify(v) : String(v)}</span>
                </span>
            ))}
        </span>
    );
}

function ActionRow({ action, index, pending, checked, onToggle }) {
    const st = ACTION_STATUS[action.status];
    return (
        <li className="rounded-xl border border-border p-3.5" data-testid={`agent-plan-action-${index}`}>
            <div className="flex items-start gap-3">
                {pending ? (
                    <input
                        type="checkbox"
                        checked={checked}
                        onChange={onToggle}
                        className="mt-1 h-4 w-4 shrink-0 accent-[rgb(var(--accent-rgb))]"
                        aria-label={`Включить действие ${index + 1}`}
                        data-testid={`agent-plan-action-check-${index}`}
                    />
                ) : null}
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-accent">{TYPE_LABELS[action.type] || action.type}</span>
                        <span className="text-[13.5px] font-semibold">{index + 1}. {action.title}</span>
                        {st ? (
                            <span className={`inline-flex items-center gap-1 text-[12px] font-semibold ${st.cls}`} data-testid={`agent-plan-action-status-${index}`}>
                                <st.icon className="h-3.5 w-3.5" aria-hidden="true" />
                                {st.text}
                            </span>
                        ) : null}
                    </div>
                    {action.reason ? <p className="mt-1 text-[12.5px] text-muted-foreground">{action.reason}</p> : null}
                    {action.error ? <p className="mt-1 text-[12.5px] text-red-600">{action.error}</p> : null}
                    <div className="mt-2.5 grid gap-2 text-[12.5px] sm:grid-cols-2">
                        {action.before != null ? (
                            <div className="rounded-lg bg-red-500/[0.07] p-2.5">
                                <p className="mb-1 text-[10.5px] font-bold uppercase tracking-wide text-red-700/80">Сейчас</p>
                                <Value value={action.before} />
                            </div>
                        ) : null}
                        <div className={`rounded-lg bg-emerald-500/[0.09] p-2.5 ${action.before == null ? "sm:col-span-2" : ""}`}>
                            <p className="mb-1 text-[10.5px] font-bold uppercase tracking-wide text-emerald-700/90">Станет</p>
                            <Value value={action.after} />
                        </div>
                    </div>
                </div>
            </div>
        </li>
    );
}

export function PlanCard({ plan, onChanged }) {
    const pending = plan.status === "pending";
    const [selected, setSelected] = useState(() => new Set(plan.actions.map((a) => a.id)));
    const [busy, setBusy] = useState(false);
    const status = PLAN_STATUS[plan.status] || PLAN_STATUS.pending;

    const toggle = (id) =>
        setSelected((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });

    const decide = async (path, body, okText) => {
        setBusy(true);
        try {
            await agentApi("post", `/plans/${plan.id}/${path}`, body);
            toast.success(okText);
        } catch (err) {
            toast.error(apiErrorText(err));
        } finally {
            setBusy(false);
            onChanged();
        }
    };

    return (
        <div className="admin-card mt-3 overflow-hidden border-l-4 border-l-amber-400" data-testid="agent-plan-card">
            <div className="flex flex-wrap items-center gap-2.5 border-b border-border px-4 py-3">
                <ShieldCheck className="h-4.5 w-4.5 text-accent" aria-hidden="true" />
                <p className="text-[14px] font-semibold">Список действий на подтверждение</p>
                <span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${status.cls}`} data-testid="agent-plan-status">{status.text}</span>
            </div>
            <div className="p-4">
                {plan.summary ? <p className="text-[13.5px] text-foreground/85">{plan.summary}</p> : null}
                <ol className="mt-3 space-y-2.5">
                    {plan.actions.map((a, i) => (
                        <ActionRow key={a.id} action={a} index={i} pending={pending} checked={selected.has(a.id)} onToggle={() => toggle(a.id)} />
                    ))}
                </ol>
                {pending ? (
                    <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            disabled={busy || selected.size === 0}
                            onClick={() => decide("approve", { action_ids: [...selected] }, "Выполнено по вашему разрешению")}
                            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                            data-testid="agent-plan-approve-button"
                        >
                            <Check className="h-4 w-4" aria-hidden="true" />
                            Можно — выполнить ({selected.size})
                        </button>
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => decide("reject", undefined, "План отклонён — ничего не изменено")}
                            className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[13.5px] font-semibold transition-colors hover:border-red-400 hover:text-red-600 disabled:opacity-50"
                            data-testid="agent-plan-reject-button"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                            Отклонить
                        </button>
                        <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            Пока вы не разрешите, на сайте ничего не меняется. Можно также написать «можно» или «поехали».
                        </span>
                    </div>
                ) : null}
            </div>
        </div>
    );
}
