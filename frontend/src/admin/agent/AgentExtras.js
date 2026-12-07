import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, CircleAlert, Loader2, Phone, Plus, Send, Trash2, TriangleAlert } from "lucide-react";
import { apiErrorText } from "@/api";
import { agentApi, fmtDateTime } from "@/admin/agent/agentApi";

const inputCls = "w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-[14px] text-foreground outline-none focus:border-accent";
const primaryBtn = "inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-[13.5px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40";

function YesNo({ ok }) {
    return ok ? <span className="font-semibold text-emerald-600">да</span> : <span className="font-semibold text-red-600">нет</span>;
}

function GscTable({ title, rows = [], keyName, keyLabel, empty, compact = false }) {
    if (!rows || rows.length === 0) {
        return (
            <div className="rounded-xl border border-border p-4">
                <p className="mb-1 text-[13px] font-semibold">{title}</p>
                <p className="text-[13px] text-muted-foreground">{empty}</p>
            </div>
        );
    }
    return (
        <div className="rounded-xl border border-border p-4">
            <p className="mb-2 text-[13px] font-semibold">{title}</p>
            <div className="overflow-x-auto">
                <table className={`w-full text-left text-[13px] ${compact ? "min-w-[360px]" : "min-w-[520px]"}`}>
                    <thead className="text-[11.5px] uppercase tracking-wide text-muted-foreground">
                        <tr>
                            <th className="py-2 pr-3 font-semibold">{keyLabel}</th>
                            <th className="py-2 pr-3 font-semibold">Клики</th>
                            <th className="py-2 pr-3 font-semibold">Показы</th>
                            <th className="py-2 pr-3 font-semibold">CTR</th>
                            <th className="py-2 font-semibold">Позиция</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.slice(0, compact ? 12 : 25).map((r) => (
                            <tr key={`${r[keyName]}-${r.clicks}-${r.impressions}`} className="border-t border-border/60">
                                <td className={`py-2 pr-3 ${keyName === "page" || keyName === "date" ? "font-mono text-[12.5px]" : "font-semibold"}`}>
                                    {r[keyName]}
                                </td>
                                <td className="py-2 pr-3">{r.clicks}</td>
                                <td className="py-2 pr-3">{r.impressions}</td>
                                <td className="py-2 pr-3">{r.ctr}%</td>
                                <td className="py-2">{r.position}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

// ---------------------------------------------------------------- SEO data

export function SeoDataPanel() {
    const qc = useQueryClient();
    const [phrase, setPhrase] = useState("");
    const { data } = useQuery({ queryKey: ["agent-seo-data"], queryFn: () => agentApi("get", "/seo-data") });
    const keywords = data?.keywords || [];
    const gsc = data?.gsc || {};
    const refresh = () => qc.invalidateQueries({ queryKey: ["agent-seo-data"] });

    const add = async (e) => {
        e.preventDefault();
        try {
            await agentApi("post", "/keywords", { phrase });
            setPhrase("");
            refresh();
        } catch (err) {
            toast.error(apiErrorText(err));
        }
    };

    const remove = async (id) => {
        try {
            await agentApi("delete", `/keywords/${id}`);
            refresh();
        } catch (err) {
            toast.error(apiErrorText(err));
        }
    };

    const statusLabel = (p) => (p.status === "connected" ? "подключён" : "не подключён");
    const statusCls = (p) =>
        p.status === "connected"
            ? "rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800"
            : "rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700";

    return (
        <div className="space-y-5" data-testid="agent-seo-panel">
            <div className="admin-card p-5">
                <p className="text-[15px] font-semibold">Сервис SEO-данных</p>
                <p className="mt-1 text-[13px] text-muted-foreground">
                    {data?.connected
                        ? "Google Search Console подключён. Ниже — данные за последние 28 дней и ключевые слова."
                        : "Сейчас ничего не подключено и ничего не оплачивается. Ниже — варианты на выбор."}
                </p>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {(data?.providers || []).map((p) => (
                        <div key={p.key} className="rounded-xl border border-border p-4" data-testid={`agent-seo-provider-${p.key}`}>
                            <div className="flex flex-wrap items-center gap-2">
                                <p className="text-[14.5px] font-semibold">{p.name}</p>
                                <span className={statusCls(p)} data-testid={`agent-seo-provider-status-${p.key}`}>
                                    {statusLabel(p)}
                                </span>
                            </div>
                            <p className="mt-1.5 text-[13px] font-semibold text-accent">{p.price}</p>
                            <p className="mt-2 text-[13px]"><span className="font-semibold">Что даёт:</span> {p.gives}</p>
                            <p className="mt-1 text-[13px] text-muted-foreground"><span className="font-semibold">Ограничения:</span> {p.limits}</p>
                            <p className="mt-1 text-[13px] text-muted-foreground"><span className="font-semibold">Что нужно:</span> {p.needs}</p>
                            {p.error ? <p className="mt-2 text-[12.5px] text-red-600">{p.error}</p> : null}
                        </div>
                    ))}
                </div>

                {gsc?.connected ? (
                    <div className="mt-5 space-y-4" data-testid="agent-gsc-summary">
                        <div className="rounded-xl border border-border p-4">
                            <p className="text-[14px] font-semibold">
                                Google Search Console · {gsc.period?.start} — {gsc.period?.end}
                            </p>
                            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                                <div>
                                    <p className="text-[11.5px] uppercase tracking-wide text-muted-foreground">Клики</p>
                                    <p className="mt-1 font-serif text-2xl font-medium">{gsc.totals?.clicks ?? 0}</p>
                                </div>
                                <div>
                                    <p className="text-[11.5px] uppercase tracking-wide text-muted-foreground">Показы</p>
                                    <p className="mt-1 font-serif text-2xl font-medium">{gsc.totals?.impressions ?? 0}</p>
                                </div>
                                <div>
                                    <p className="text-[11.5px] uppercase tracking-wide text-muted-foreground">CTR</p>
                                    <p className="mt-1 font-serif text-2xl font-medium">{gsc.totals?.ctr ?? 0}%</p>
                                </div>
                                <div>
                                    <p className="text-[11.5px] uppercase tracking-wide text-muted-foreground">Ср. позиция</p>
                                    <p className="mt-1 font-serif text-2xl font-medium">{gsc.totals?.position ?? 0}</p>
                                </div>
                            </div>
                        </div>

                        <GscTable
                            title="Топ запросов"
                            rows={gsc.queries}
                            keyName="query"
                            keyLabel="Запрос"
                            empty="Нет данных по запросам за период."
                        />
                        <GscTable
                            title="Топ страниц"
                            rows={gsc.pages}
                            keyName="page"
                            keyLabel="Страница"
                            empty="Нет данных по страницам за период."
                        />
                        <div className="grid gap-4 md:grid-cols-2">
                            <GscTable
                                title="Страны"
                                rows={gsc.countries}
                                keyName="country"
                                keyLabel="Страна"
                                empty="Нет данных по странам."
                                compact
                            />
                            <GscTable
                                title="Устройства"
                                rows={gsc.devices}
                                keyName="device"
                                keyLabel="Устройство"
                                empty="Нет данных по устройствам."
                                compact
                            />
                        </div>
                        <GscTable
                            title="Тип выдачи (Search Appearance)"
                            rows={gsc.search_appearance}
                            keyName="search_appearance"
                            keyLabel="Тип"
                            empty="Нет данных по типам выдачи."
                        />
                        <GscTable
                            title="Динамика по дням"
                            rows={gsc.daily}
                            keyName="date"
                            keyLabel="Дата"
                            empty="Нет дневной статистики."
                        />

                        <div className="rounded-xl border border-border p-4">
                            <p className="mb-2 text-[13px] font-semibold">Sitemaps</p>
                            {(gsc.sitemaps || []).length === 0 ? (
                                <p className="text-[13px] text-muted-foreground">Sitemap в Search Console не найдены или ещё не добавлены.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[560px] text-left text-[13px]">
                                        <thead className="text-[11.5px] uppercase tracking-wide text-muted-foreground">
                                            <tr>
                                                <th className="py-2 pr-3 font-semibold">Path</th>
                                                <th className="py-2 pr-3 font-semibold">Отправлен</th>
                                                <th className="py-2 pr-3 font-semibold">Ошибки</th>
                                                <th className="py-2 font-semibold">Предупреждения</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {gsc.sitemaps.map((s) => (
                                                <tr key={s.path} className="border-t border-border/60">
                                                    <td className="py-2 pr-3 font-mono text-[12.5px]">{s.path}</td>
                                                    <td className="py-2 pr-3">{s.last_submitted || "—"}</td>
                                                    <td className="py-2 pr-3">{s.errors}</td>
                                                    <td className="py-2">{s.warnings}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        <div className="rounded-xl border border-border p-4">
                            <p className="mb-2 text-[13px] font-semibold">URL Inspection (главная + топ страниц)</p>
                            {(gsc.inspected_urls || []).length === 0 ? (
                                <p className="text-[13px] text-muted-foreground">Нет результатов проверки URL.</p>
                            ) : (
                                <div className="space-y-3">
                                    {gsc.inspected_urls.map((u) => (
                                        <div key={u.url} className="rounded-lg border border-border/70 p-3 text-[13px]">
                                            <p className="font-mono text-[12.5px] font-semibold break-all">{u.url}</p>
                                            {u.error ? (
                                                <p className="mt-1 text-red-600">{u.error}</p>
                                            ) : (
                                                <div className="mt-2 grid gap-1 sm:grid-cols-2">
                                                    <p><span className="text-muted-foreground">Coverage:</span> {u.coverage_state || "—"}</p>
                                                    <p><span className="text-muted-foreground">Indexing:</span> {u.indexing_state || "—"}</p>
                                                    <p><span className="text-muted-foreground">Robots:</span> {u.robots_txt_state || "—"}</p>
                                                    <p><span className="text-muted-foreground">Last crawl:</span> {u.last_crawl_time || "—"}</p>
                                                    <p><span className="text-muted-foreground">Canonical (Google):</span> <span className="break-all">{u.google_canonical || "—"}</span></p>
                                                    <p><span className="text-muted-foreground">Mobile:</span> {u.mobile_verdict || "—"}</p>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                ) : null}
            </div>

            <div className="admin-card p-5">
                <p className="text-[15px] font-semibold">Ключевые слова</p>
                <p className="mt-1 text-[13px] text-muted-foreground">
                    Запросы, по которым вы хотите быть в Google. Уже сейчас агент бесплатно показывает, какая ваша страница отвечает на запрос.
                    {gsc?.connected
                        ? " Позиции из Search Console появятся здесь по мере накопления данных."
                        : " Колонка «Позиция» заполнится после подключения сервиса."}
                </p>
                <form onSubmit={add} className="mt-4 flex flex-wrap gap-3">
                    <input value={phrase} onChange={(e) => setPhrase(e.target.value)} placeholder="например, ремонт стиральных машин киев" className={`${inputCls} min-w-[220px] flex-1`} data-testid="agent-keyword-input" />
                    <button type="submit" disabled={phrase.trim().length < 2} className={primaryBtn} data-testid="agent-keyword-add-button">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Добавить
                    </button>
                </form>
                {keywords.length === 0 ? (
                    <p className="mt-5 text-center text-[13.5px] text-muted-foreground" data-testid="agent-keywords-empty">Список пуст — добавьте первые запросы.</p>
                ) : (
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[620px] text-left text-[13px]" data-testid="agent-keywords-table">
                            <thead className="text-[11.5px] uppercase tracking-wide text-muted-foreground">
                                <tr>
                                    <th className="py-2 pr-3 font-semibold">Запрос</th>
                                    <th className="py-2 pr-3 font-semibold">Ваша страница</th>
                                    <th className="py-2 pr-3 font-semibold">В заголовке</th>
                                    <th className="py-2 pr-3 font-semibold">В тексте</th>
                                    <th className="py-2 pr-3 font-semibold">Позиция</th>
                                    <th className="py-2" />
                                </tr>
                            </thead>
                            <tbody>
                                {keywords.map((k) => (
                                    <tr key={k.id} className="border-t border-border/60" data-testid="agent-keyword-row">
                                        <td className="py-2.5 pr-3 font-semibold">{k.phrase}</td>
                                        <td className="py-2.5 pr-3 font-mono text-[12.5px]">{k.best_page || <span className="font-sans font-semibold text-red-600">нет подходящей страницы</span>}</td>
                                        <td className="py-2.5 pr-3"><YesNo ok={k.in_title} /></td>
                                        <td className="py-2.5 pr-3"><YesNo ok={k.in_text} /></td>
                                        <td className="py-2.5 pr-3 text-muted-foreground">{k.position ?? "—"}</td>
                                        <td className="py-2.5 text-right">
                                            <button type="button" onClick={() => remove(k.id)} className="text-muted-foreground transition-colors hover:text-red-600" aria-label={`Убрать ${k.phrase}`} data-testid="agent-keyword-remove-button">
                                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

// ---------------------------------------------------------------- Calls

function Stat({ label, value, testid }) {
    return (
        <div className="admin-card p-5" data-testid={testid}>
            <p className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
            <p className="mt-2 font-serif text-3xl font-medium">{value}</p>
        </div>
    );
}

export function CallsPanel() {
    const { data } = useQuery({ queryKey: ["agent-calls"], queryFn: () => agentApi("get", "/calls"), refetchInterval: 30000 });
    if (!data) return null;
    return (
        <div className="space-y-5" data-testid="agent-calls-panel">
            <p className="text-[13px] text-muted-foreground">{data.note} Для учёта самих разговоров нужен платный сервис колл-трекинга — подключается только с вашего согласия.</p>
            <div className="grid grid-cols-3 gap-4">
                <Stat label="Сегодня" value={data.today} testid="agent-calls-today" />
                <Stat label="За 7 дней" value={data.week} testid="agent-calls-week" />
                <Stat label="За 30 дней" value={data.month} testid="agent-calls-month" />
            </div>

            <div className="admin-card p-5" data-testid="agent-calls-by-page">
                <p className="text-[15px] font-semibold">Страницы, которые приводят клиентов (30 дней)</p>
                {data.by_page.length === 0 ? (
                    <p className="mt-3 text-[13.5px] text-muted-foreground" data-testid="agent-calls-empty">Нажатий на телефон пока нет. Они появятся здесь, как только посетитель нажмёт на номер на сайте.</p>
                ) : (
                    <table className="mt-3 w-full text-left text-[13px]">
                        <thead className="text-[11.5px] uppercase tracking-wide text-muted-foreground">
                            <tr>
                                <th className="py-2 font-semibold">Страница</th>
                                <th className="py-2 text-right font-semibold">Нажатий</th>
                                <th className="py-2 text-right font-semibold">Просмотров</th>
                                <th className="py-2 text-right font-semibold">Доля</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.by_page.map((p) => (
                                <tr key={p.path} className="border-t border-border/60" data-testid="agent-calls-page-row">
                                    <td className="py-2.5 font-mono text-[12.5px]">{p.path}</td>
                                    <td className="py-2.5 text-right font-semibold">{p.clicks}</td>
                                    <td className="py-2.5 text-right">{p.views}</td>
                                    <td className="py-2.5 text-right">{p.rate == null ? "—" : `${p.rate}%`}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {data.pages_without_clicks.length ? (
                <div className="admin-card p-5" data-testid="agent-calls-silent">
                    <p className="text-[15px] font-semibold">Смотрят, но не звонят</p>
                    <p className="mt-1 text-[13px] text-muted-foreground">Страницы с просмотрами и без единого нажатия на телефон — кандидаты на доработку.</p>
                    <div className="mt-3 space-y-1.5">
                        {data.pages_without_clicks.map((p) => (
                            <div key={p.path} className="flex justify-between gap-3 text-[13px]">
                                <span className="font-mono text-[12.5px]">{p.path}</span>
                                <span className="text-muted-foreground">{p.views} просм.</span>
                            </div>
                        ))}
                    </div>
                </div>
            ) : null}

            {data.recent.length ? (
                <div className="admin-card overflow-hidden" data-testid="agent-calls-recent">
                    <p className="px-5 pt-4 text-[15px] font-semibold">Последние нажатия</p>
                    <div className="mt-2">
                        {data.recent.map((c) => (
                            <div key={c.id} className="flex flex-wrap items-center gap-3 border-t border-border/60 px-5 py-2.5 text-[13px]">
                                <Phone className="h-4 w-4 text-accent" aria-hidden="true" />
                                <span className="w-28 text-muted-foreground">{fmtDateTime(c.at)}</span>
                                <span className="font-semibold">{c.phone}</span>
                                <span className="min-w-0 flex-1 truncate font-mono text-[12.5px]">{c.path}</span>
                                <span className="text-muted-foreground">{c.device?.type} · {c.device?.os}</span>
                            </div>
                        ))}
                    </div>
                </div>
            ) : null}
        </div>
    );
}

// ---------------------------------------------------------------- Robot view

const STATUS = {
    ok: { icon: Check, cls: "text-emerald-600", bg: "bg-emerald-100 text-emerald-800", text: "Всё в порядке" },
    warn: { icon: TriangleAlert, cls: "text-amber-600", bg: "bg-amber-100 text-amber-800", text: "Есть замечания" },
    fail: { icon: CircleAlert, cls: "text-red-600", bg: "bg-red-100 text-red-700", text: "Есть проблемы" },
};

function RobotResult({ result }) {
    const verdict = STATUS[result.verdict];
    const emptyShell = result.checks.some((c) => c.key.startsWith("content-") && c.status !== "ok");
    return (
        <div className="admin-card p-5" data-testid="agent-robot-result">
            <div className="flex flex-wrap items-center gap-2.5">
                <span className={`rounded-full px-3 py-1 text-[12px] font-bold ${verdict.bg}`} data-testid="agent-robot-verdict">{verdict.text}</span>
                <span className="break-all text-[13.5px] font-semibold">{result.url}</span>
                <span className="text-[12.5px] text-muted-foreground">{fmtDateTime(result.checked_at)}</span>
            </div>
            <ul className="mt-4 space-y-2.5">
                {result.checks.map((c) => {
                    const st = STATUS[c.status];
                    return (
                        <li key={c.key} className="flex items-start gap-3" data-testid={`agent-robot-check-${c.status}`}>
                            <st.icon className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${st.cls}`} aria-hidden="true" />
                            <div className="min-w-0">
                                <p className="text-[13.5px] font-semibold">{c.label}</p>
                                <p className="break-words text-[13px] text-muted-foreground">{c.detail}</p>
                            </div>
                        </li>
                    );
                })}
            </ul>
            {emptyShell ? (
                <div className="mt-4 rounded-xl bg-amber-500/10 p-4 text-[13px]" data-testid="agent-robot-advice">
                    <p className="font-semibold">Почему роботы видят пустую страницу и как это исправить</p>
                    <p className="mt-1.5">Сайт собирается в браузере посетителя. Робот, который не запускает JavaScript, получает только «каркас» без текста.</p>
                    <ol className="mt-2 list-decimal space-y-1 pl-5">
                        <li>При публикации сайта включите в панели Deploy переключатель «Enable Search Engine Crawling and Optimisation» — тогда роботы получают готовую страницу с текстом.</li>
                        <li>Опубликуйте сайт заново (Deploy) и повторите эту проверку на адресе живого сайта.</li>
                        <li>Добавьте сайт в Google Search Console, отправьте карту сайта и запросите индексацию главной страницы.</li>
                    </ol>
                </div>
            ) : null}
        </div>
    );
}

export function RobotPanel() {
    const qc = useQueryClient();
    const { data: settings } = useQuery({ queryKey: ["agent-settings"], queryFn: () => agentApi("get", "/settings") });
    const { data: history = [] } = useQuery({ queryKey: ["agent-robot-checks"], queryFn: () => agentApi("get", "/robot-checks") });
    const [url, setUrl] = useState("");
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (settings?.site_url) setUrl((prev) => prev || settings.site_url);
    }, [settings?.site_url]);

    const run = async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
            if (url.trim() !== (settings?.site_url || "")) {
                await agentApi("put", "/settings", { ...settings, site_url: url.trim() });
                qc.invalidateQueries({ queryKey: ["agent-settings"] });
            }
            await agentApi("post", "/robot-check", { url: url.trim() });
            qc.invalidateQueries({ queryKey: ["agent-robot-checks"] });
        } catch (err) {
            toast.error(apiErrorText(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-5" data-testid="agent-robot-panel">
            <form onSubmit={run} className="admin-card flex flex-wrap items-end gap-3 p-5">
                <label className="min-w-[240px] flex-1 text-[12.5px] font-semibold text-muted-foreground">
                    Адрес живого сайта или страницы
                    <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="например, elite-master.com.ua" className={`${inputCls} mt-1.5 font-normal`} data-testid="agent-robot-url-input" />
                </label>
                <button type="submit" disabled={busy || !url.trim()} className={primaryBtn} data-testid="agent-robot-run-button">
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                    Проверить глазами робота
                </button>
                <p className="w-full text-[12.5px] text-muted-foreground">
                    Агент запрашивает страницу так, как это делают Googlebot, ChatGPT и Perplexity, и показывает, что они получают. Проверка только читает сайт и занимает около 15 секунд. Адрес сохраняется и используется в еженедельном отчёте.
                </p>
            </form>
            {history.length === 0 ? (
                <p className="admin-card p-10 text-center text-[14px] text-muted-foreground" data-testid="agent-robot-empty">Проверок ещё не было. Укажите адрес живого сайта и запустите первую.</p>
            ) : (
                history.slice(0, 5).map((r) => <RobotResult key={r.id} result={r} />)
            )}
        </div>
    );
}

// ---------------------------------------------------------------- Telegram

const TOGGLES = [
    { key: "tg_report", label: "Еженедельный SEO-отчёт", hint: "краткая выжимка каждый понедельник" },
    { key: "tg_plan", label: "План ждёт разрешения", hint: "когда агент подготовил список действий" },
    { key: "tg_changes", label: "Изменения на сайте", hint: "когда действия выполнены или откачены" },
    { key: "tg_calls", label: "Нажатия на телефон", hint: "сообщение при каждом нажатии на номер на сайте" },
];

export function NotifyPanel() {
    const qc = useQueryClient();
    const { data: settings } = useQuery({ queryKey: ["agent-settings"], queryFn: () => agentApi("get", "/settings") });
    const [sending, setSending] = useState(false);
    if (!settings) return null;

    const toggle = async (key) => {
        try {
            const next = await agentApi("put", "/settings", { ...settings, [key]: !settings[key] });
            qc.setQueryData(["agent-settings"], next);
        } catch (err) {
            toast.error(apiErrorText(err));
        }
    };

    const test = async () => {
        setSending(true);
        try {
            await agentApi("post", "/telegram-test");
            toast.success("Тестовое сообщение отправлено в Telegram");
        } catch (err) {
            toast.error(apiErrorText(err));
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="space-y-5" data-testid="agent-notify-panel">
            <div className="admin-card p-5">
                <div className="flex flex-wrap items-center gap-2.5">
                    <p className="text-[15px] font-semibold">Telegram</p>
                    <span
                        className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${settings.telegram_configured ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}
                        data-testid="agent-telegram-status"
                    >
                        {settings.telegram_configured ? "бот подключён" : "бот не настроен"}
                    </span>
                </div>
                {settings.telegram_configured ? (
                    <button type="button" onClick={test} disabled={sending} className={`${primaryBtn} mt-4`} data-testid="agent-telegram-test-button">
                        {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                        Отправить тестовое сообщение
                    </button>
                ) : (
                    <div className="mt-2 text-[13px] text-muted-foreground" data-testid="agent-telegram-howto">
                        <p>Пока бот не настроен, уведомления в Telegram не отправляются (отчёты по-прежнему приходят на почту). Это бесплатно и занимает 3 минуты:</p>
                        <ol className="mt-2 list-decimal space-y-1 pl-5">
                            <li>В Telegram откройте @BotFather, отправьте /newbot и получите токен бота.</li>
                            <li>Напишите своему новому боту любое сообщение, затем узнайте свой chat ID у бота @userinfobot.</li>
                            <li>
                                Вставьте токен и chat ID в разделе{" "}
                                <Link to="/admin/settings" className="font-semibold text-accent underline" data-testid="agent-telegram-settings-link">Налаштування</Link> и сохраните.
                            </li>
                        </ol>
                    </div>
                )}
            </div>

            <div className="admin-card p-5">
                <p className="text-[15px] font-semibold">О чём писать в Telegram</p>
                <div className="mt-3 divide-y divide-border/60">
                    {TOGGLES.map((t) => (
                        <label key={t.key} className="flex cursor-pointer items-center justify-between gap-4 py-3">
                            <span>
                                <span className="block text-[14px] font-semibold">{t.label}</span>
                                <span className="block text-[12.5px] text-muted-foreground">{t.hint}</span>
                            </span>
                            <input type="checkbox" checked={Boolean(settings[t.key])} onChange={() => toggle(t.key)} className="h-5 w-5 accent-[rgb(var(--accent-rgb))]" data-testid={`agent-notify-toggle-${t.key}`} />
                        </label>
                    ))}
                </div>
            </div>
        </div>
    );
}
