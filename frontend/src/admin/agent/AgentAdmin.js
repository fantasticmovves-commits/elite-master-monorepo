import { useCallback, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { agentApi } from "@/admin/agent/agentApi";
import AgentChat from "@/admin/agent/AgentChat";
import { CompetitorsPanel, HistoryPanel, ReportsPanel } from "@/admin/agent/AgentPanels";
import { CallsPanel, NotifyPanel, RobotPanel, SeoDataPanel } from "@/admin/agent/AgentExtras";

const TABS = [
    { key: "chat", label: "Чат" },
    { key: "competitors", label: "Конкуренты" },
    { key: "reports", label: "Отчёты" },
    { key: "seo", label: "SEO-данные" },
    { key: "calls", label: "Звонки" },
    { key: "robot", label: "Вид робота" },
    { key: "notify", label: "Уведомления" },
    { key: "history", label: "История" },
];

export default function AgentAdmin() {
    const qc = useQueryClient();
    const [tab, setTab] = useState("chat");
    const { data: state } = useQuery({ queryKey: ["agent-state"], queryFn: () => agentApi("get", "/state") });
    const { data: seoData } = useQuery({ queryKey: ["agent-seo-data"], queryFn: () => agentApi("get", "/seo-data") });
    const seoConnected = Boolean(seoData?.connected);

    const onActivity = useCallback(() => {
        qc.invalidateQueries({ queryKey: ["agent-state"] });
        qc.invalidateQueries({ queryKey: ["agent-log"] });
    }, [qc]);

    return (
        <div data-testid="admin-agent-page">
            <div className="admin-accent-bar mb-2.5" aria-hidden="true" />
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="font-serif text-3xl font-medium tracking-tight">
                        Elite Master AI агент <span className="text-muted-foreground" data-testid="agent-version">v{state?.version || "1.2"}</span>
                    </h1>
                    <p className="mt-1 text-[13.5px] text-muted-foreground">Анализирует сайт, SEO и конкурентов и предлагает, как подняться в Google и получать больше звонков.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1.5 text-[12px] font-bold text-emerald-800" data-testid="agent-mode-badge">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        Режим: только чтение
                    </span>
                    {state?.pending_plans ? (
                        <span className="rounded-full bg-amber-100 px-3 py-1.5 text-[12px] font-bold text-amber-800" data-testid="agent-pending-badge">Ждёт разрешения: {state.pending_plans}</span>
                    ) : null}
                    <span className="rounded-full border border-border px-3 py-1.5 text-[12px] font-semibold text-muted-foreground" data-testid="agent-telegram-badge">
                        Telegram: {state?.telegram_configured ? "подключён" : "не настроен"}
                    </span>
                    <span
                        className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold ${
                            seoConnected ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-border text-muted-foreground"
                        }`}
                        data-testid="agent-seo-service-badge"
                    >
                        Сервис SEO-данных: {seoConnected ? "подключён" : "не подключён"}
                    </span>
                </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5" role="tablist">
                {TABS.map((t) => (
                    <button
                        key={t.key}
                        type="button"
                        role="tab"
                        aria-selected={tab === t.key}
                        onClick={() => setTab(t.key)}
                        className={`rounded-full px-4 py-2 text-[13.5px] font-semibold transition-colors ${
                            tab === t.key ? "bg-accent text-white" : "border border-border text-muted-foreground hover:border-accent hover:text-accent"
                        }`}
                        data-testid={`agent-tab-${t.key}`}
                    >
                        {t.label}
                        {t.key === "competitors" && state ? ` (${state.competitors})` : ""}
                    </button>
                ))}
            </div>

            <div className="mt-4">
                {tab === "chat" ? <AgentChat onActivity={onActivity} /> : null}
                {tab === "competitors" ? <CompetitorsPanel /> : null}
                {tab === "reports" ? <ReportsPanel schedule={state?.schedule || ""} /> : null}
                {tab === "seo" ? <SeoDataPanel /> : null}
                {tab === "calls" ? <CallsPanel /> : null}
                {tab === "robot" ? <RobotPanel /> : null}
                {tab === "notify" ? <NotifyPanel /> : null}
                {tab === "history" ? <HistoryPanel /> : null}
            </div>
        </div>
    );
}
