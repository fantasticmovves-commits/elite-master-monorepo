import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCheck, CheckCircle2, FileWarning, RefreshCw, ShieldAlert, ShieldCheck, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";

const SEVERITY = {
    high: { label: "Висока", cls: "bg-red-100 text-red-700" },
    medium: { label: "Середня", cls: "bg-amber-100 text-amber-700" },
};

const KIND_ICONS = {
    blocked_upload: UploadCloud,
    malware_pattern: ShieldAlert,
};

export default function SecurityAdmin() {
    const qc = useQueryClient();
    const { data: status } = useQuery({
        queryKey: ["security-status"],
        queryFn: async () => (await api.get("/admin/security/status")).data,
        refetchInterval: 60000,
    });
    const { data: events = [] } = useQuery({
        queryKey: ["security-events"],
        queryFn: async () => (await api.get("/admin/security/events")).data,
    });

    const refresh = () => {
        qc.invalidateQueries({ queryKey: ["security-status"] });
        qc.invalidateQueries({ queryKey: ["security-events"] });
    };

    const scan = useMutation({
        mutationFn: () => api.post("/admin/security/scan"),
        onSuccess: ({ data }) => {
            const n = Object.values(data.new_events || {}).reduce((a, b) => a + b, 0);
            toast.success(data.first_run ? `Створено базовий знімок ${data.files_count} файлів` : `Сканування завершено: ${data.files_count} файлів, нових подій: ${n}`);
            refresh();
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const approve = useMutation({
        mutationFn: () => api.post("/admin/security/approve"),
        onSuccess: ({ data }) => {
            toast.success(`Цілісність підтверджено: новий знімок ${data.baseline_files} файлів`);
            refresh();
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const resolve = useMutation({
        mutationFn: (id) => api.post(`/admin/security/events/${id}/resolve`),
        onSuccess: () => {
            toast.success("Подію позначено як перевірену");
            refresh();
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const open = status?.open_events ?? 0;
    const high = status?.high_open ?? 0;
    const openEvents = events.filter((e) => !e.resolved);
    const resolvedEvents = events.filter((e) => e.resolved);

    return (
        <div data-testid="admin-security-page">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <div className="admin-accent-bar mb-2.5" aria-hidden="true" />
                    <h1 className="font-serif text-3xl font-medium tracking-tight">Безпека сайту</h1>
                    <p className="mt-1 text-[13.5px] text-muted-foreground">Цілісність файлів, блокування шкідливих завантажень, сигнали втручання</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => scan.mutate()}
                        disabled={scan.isPending}
                        className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-5 py-2.5 text-[14px] font-semibold transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
                        data-testid="security-scan-button"
                    >
                        <RefreshCw className={`h-4 w-4 ${scan.isPending ? "animate-spin" : ""}`} aria-hidden="true" />
                        {scan.isPending ? "Скануємо…" : "Сканувати зараз"}
                    </button>
                    {open > 0 ? (
                        <button
                            onClick={() => approve.mutate()}
                            disabled={approve.isPending}
                            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
                            data-testid="security-approve-button"
                        >
                            <CheckCheck className="h-4 w-4" aria-hidden="true" />
                            Підтвердити цілісність
                        </button>
                    ) : null}
                </div>
            </div>

            <div
                className={`mt-6 flex items-start gap-4 rounded-2xl border p-5 ${
                    high > 0
                        ? "border-red-300 bg-red-50"
                        : open > 0
                          ? "border-amber-300 bg-amber-50"
                          : "border-emerald-300 bg-emerald-50"
                }`}
                data-testid="security-status-banner"
            >
                {high > 0 || open > 0 ? (
                    <AlertTriangle className={`mt-0.5 h-7 w-7 shrink-0 ${high > 0 ? "text-red-600" : "text-amber-600"}`} aria-hidden="true" />
                ) : (
                    <ShieldCheck className="mt-0.5 h-7 w-7 shrink-0 text-emerald-600" aria-hidden="true" />
                )}
                <div>
                    <p className="text-[16px] font-semibold" data-testid="security-status-text">
                        {high > 0
                            ? "Сигнал втручання: виявлено небезпечні файли або код!"
                            : open > 0
                              ? "Є зміни файлів, які потребують вашої перевірки"
                              : "Загроз не виявлено — файли сайту відповідають затвердженому знімку"}
                    </p>
                    <p className="mt-1 text-[13px] text-foreground/70">
                        {status?.last_scan
                            ? `Останнє сканування: ${new Date(status.last_scan).toLocaleString("uk-UA")} · файлів під наглядом: ${status.files_count}`
                            : "Сканування ще не виконувалося — натисніть «Сканувати зараз»"}
                        {open > 0 ? ` · невирішених подій: ${open}` : ""}
                    </p>
                </div>
            </div>

            <div className="mt-6 overflow-hidden admin-card" data-testid="security-events-table">
                {events.length === 0 ? (
                    <p className="p-12 text-center text-[14px] text-muted-foreground">Подій безпеки немає. Система стежить за файлами сайту та завантаженнями.</p>
                ) : (
                    <>
                        {openEvents.map((ev) => (
                            <EventRow key={ev.id} ev={ev} onResolve={() => resolve.mutate(ev.id)} />
                        ))}
                        {resolvedEvents.length > 0 ? (
                            <p className="border-t border-border/60 bg-[#F9F8F6] px-5 py-2.5 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
                                Перевірені події
                            </p>
                        ) : null}
                        {resolvedEvents.slice(0, 20).map((ev) => (
                            <EventRow key={ev.id} ev={ev} resolved />
                        ))}
                    </>
                )}
            </div>

            <div className="mt-6 admin-card p-5">
                <p className="text-[14px] font-semibold">Що перевіряє система захисту</p>
                <ul className="mt-2 space-y-1.5 text-[13px] text-foreground/70">
                    <li>· Файли, що завантажуються в медіабібліотеку: справжність формату (контент, а не лише розширення), виконуваний код, скрипти в SVG, маскування шкідливих файлів під зображення — такі файли блокуються одразу.</li>
                    <li>· Цілісність коду сайту: кожен файл програми має цифровий відбиток; будь-яка зміна, поява нового або зникнення файлу фіксується тут як подія.</li>
                    <li>· Пошук ознак вірусів і бекдорів у коді: eval/exec, приховані base64-payload, запуск системних команд, PHP-код, криптомайнери, крадіжка cookies, приховані iframe.</li>
                    <li>· Автоматичне сканування при кожному запуску сервера; про небезпечні події високого рівня надходить лист на пошту для сповіщень.</li>
                </ul>
                <p className="mt-3 text-[13px] text-foreground/70">
                    Якщо зміни файлів зробили ви або розробник — перегляньте події та натисніть «Підтвердити цілісність», щоб прийняти поточний стан як новий еталон.
                </p>
            </div>
        </div>
    );
}

function EventRow({ ev, onResolve, resolved = false }) {
    const sev = SEVERITY[ev.severity] || SEVERITY.medium;
    const KindIcon = KIND_ICONS[ev.kind] || (ev.kind === "malware_pattern" ? ShieldAlert : FileWarning);
    return (
        <div
            className={`flex flex-wrap items-center gap-3 border-b border-border/60 px-5 py-4 last:border-0 ${resolved ? "opacity-55" : ""}`}
            data-testid={`security-event-${ev.id}`}
        >
            <KindIcon className={`h-5 w-5 shrink-0 ${ev.severity === "high" ? "text-red-500" : "text-amber-500"}`} aria-hidden="true" />
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[14px] font-semibold">{ev.kind_label || ev.kind}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${sev.cls}`}>{sev.label}</span>
                </div>
                <p className="mt-0.5 break-all font-mono text-[12px] text-foreground/80" data-testid="security-event-path">{ev.path}</p>
                <p className="mt-0.5 text-[13px] text-muted-foreground">{ev.detail}</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">{new Date(ev.created_at).toLocaleString("uk-UA")}</p>
            </div>
            {resolved ? (
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-emerald-600">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    перевірено
                </span>
            ) : (
                <button
                    onClick={onResolve}
                    className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-[13px] font-semibold transition-colors hover:border-emerald-500 hover:text-emerald-600"
                    data-testid={`security-resolve-${ev.id}`}
                >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Безпечно
                </button>
            )}
        </div>
    );
}
