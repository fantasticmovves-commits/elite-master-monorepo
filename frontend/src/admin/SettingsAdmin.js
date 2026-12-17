import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Feather, Layers, Palette, Save, Send, Sparkles, Wallpaper } from "lucide-react";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LangField, StringListField } from "@/admin/fields";
import { applyAdminEditorTheme } from "@/context/ThemeManager";

const EMPTY = {
    brand: {},
    tagline: {},
    phones: [],
    email: "",
    support_email: "",
    notify_email: "",
    telegram_bot_token: "",
    telegram_chat_id: "",
    theme_mode: "summer",
    admin_editor_theme: "default",
    admin_bg: "light",
    admin_sidebar_bg: "classic",
    admin_nav_glass: false,
    admin_nav_style: "classic",
    admin_nav_bento: false,
    address: {},
    hours: {},
    viber: "",
    telegram: "",
    page_categories: [],
    footer_category_ids: [],
    footer_categories_title: {},
    custom_code: { css: "", js: "" },
};

const EDITOR_THEME_OPTIONS = [
    {
        key: "default",
        badge: "Класика",
        label: "Класична студія",
        hint: "Базовий світлий інтерфейс без стилізації редакторів",
        icon: Palette,
        previewBg: "linear-gradient(135deg,#F4F5F7 0%,#FFFFFF 100%)",
        previewAccent: "#0A44CA",
        previewPaper: "#FFFFFF",
        previewInk: "#14161A",
    },
    {
        key: "ghost",
        badge: "Editorial",
        label: "Ghost Editor",
        hint: "Теплий папір (#F8F6F1), видавнича тиша, тонкі роздільники та фокус на тексті",
        icon: Feather,
        previewBg: "linear-gradient(135deg,#F8F6F1 0%,#EFECE4 100%)",
        previewAccent: "#0F766E",
        previewPaper: "#FFFDF9",
        previewInk: "#1E1B18",
    },
    {
        key: "notion",
        badge: "Workspace",
        label: "Notion",
        hint: "Модульні блоки (#F7F6F3), чіткі межі та організований робочий стіл",
        icon: Layers,
        previewBg: "linear-gradient(135deg,#F7F6F3 0%,#ECEBE6 100%)",
        previewAccent: "#2563EB",
        previewPaper: "#FFFFFF",
        previewInk: "#191918",
    },
    {
        key: "tiptap",
        badge: "Precision",
        label: "Tiptap",
        hint: "Інженерний стиль (#F3F5FA), фіолетовий акцент та тактильні інструменти",
        icon: Sparkles,
        previewBg: "linear-gradient(135deg,#F3F5FA 0%,#E6EAF5 100%)",
        previewAccent: "#6D28D9",
        previewPaper: "#FFFFFF",
        previewInk: "#111827",
    },
];

const THEME_OPTIONS = [
    {
        key: "auto",
        label: "Авто (за сезоном)",
        hint: "Сам перемикається: весна / літо / осінь / зима",
        color: "linear-gradient(135deg,#15803D 0%,#0A44CA 35%,#C2410C 70%,#1D4ED8 100%)",
    },
    { key: "spring", label: "Весна", hint: "Свіжий зелений акцент", color: "#15803D" },
    { key: "summer", label: "Літо", hint: "Фірмовий синій", color: "#0A44CA" },
    { key: "autumn", label: "Осінь", hint: "Терракота", color: "#C2410C" },
    { key: "winter", label: "Зима", hint: "Сталевий синій", color: "#1D4ED8" },
];

const ADMIN_BG_OPTIONS = [
    { key: "light", label: "Світлий", hint: "Класичний чистий", color: "linear-gradient(135deg,#F4F5F7 0%,#FFFFFF 100%)" },
    { key: "sand", label: "Пісок", hint: "Теплий пастельний", color: "linear-gradient(135deg,#F6F0E4 0%,#E4CFA9 100%)" },
    { key: "mint", label: "М'ята", hint: "Свіжий спокійний", color: "linear-gradient(135deg,#EEF6F1 0%,#B9DCC9 100%)" },
    { key: "sky", label: "Небо", hint: "Легкий блакитний", color: "linear-gradient(135deg,#EEF3FB 0%,#B9CDEF 100%)" },
    { key: "graphite", label: "Графіт", hint: "Темний нейтральний", color: "linear-gradient(135deg,#1B1F27 0%,#2E3440 100%)" },
    { key: "neon-violet", label: "Неон Фіолет", hint: "Фіолетово-ціанове сяйво", color: "linear-gradient(135deg,#150F24 0%,#8B5CF6 60%,#22D3EE 100%)" },
    { key: "neon-cyber", label: "Неон Кібер", hint: "Електрична блакить", color: "linear-gradient(135deg,#0A121E 0%,#22D3EE 60%,#3B82F6 100%)" },
    { key: "neon-lime", label: "Неон Лайм", hint: "Кислотне зелене сяйво", color: "linear-gradient(135deg,#0C1308 0%,#84CC16 60%,#22D3EE 100%)" },
];

export default function SettingsAdmin() {
    const qc = useQueryClient();
    const [form, setForm] = useState(EMPTY);
    const [dirty, setDirty] = useState(false);
    const { data } = useQuery({
        queryKey: ["admin-settings"],
        queryFn: async () => (await api.get("/admin/settings")).data,
    });

    useEffect(() => {
        if (data && !dirty) {
            setForm({
                ...EMPTY,
                ...data,
                custom_code: {
                    css: data.custom_code?.css ?? EMPTY.custom_code?.css ?? "",
                    js: data.custom_code?.js ?? EMPTY.custom_code?.js ?? "",
                },
                phones: Array.isArray(data.phones) ? data.phones : [],
                page_categories: Array.isArray(data.page_categories) ? data.page_categories : [],
                footer_category_ids: Array.isArray(data.footer_category_ids) ? data.footer_category_ids : [],
                footer_categories_title: data.footer_categories_title || {},
            });
        }
    }, [data, dirty]);

    const save = useMutation({
        mutationFn: () => api.put("/admin/settings", form),
        onSuccess: () => {
            toast.success("Налаштування збережено");
            setDirty(false);
            qc.setQueryData(["admin-settings"], form);
            qc.setQueryData(["settings"], form);
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const testTelegram = useMutation({
        mutationFn: async () => {
            await api.put("/admin/settings", form);
            return api.post("/admin/telegram-test");
        },
        onSuccess: () => toast.success("Тестове повідомлення надіслано в Telegram"),
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const set = (patch) => {
        setDirty(true);
        setForm((f) => ({ ...f, ...patch }));
    };

    const handleSelectEditorTheme = (key) => {
        applyAdminEditorTheme(key);
        set({ admin_editor_theme: key });
    };

    return (
        <div className="relative space-y-6" data-testid="admin-settings-page">
            <style>{`
                @keyframes emSetIn {
                    from { opacity: 0; transform: translateY(12px) scale(.98); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                .em-set-tile { animation: emSetIn .55s cubic-bezier(.22,1,.36,1) both; }
                @keyframes emSetSoft {
                    0%,100% { transform: translate(0,0); }
                    50% { transform: translate(10px,-8px); }
                }
                .em-set-blob { animation: emSetSoft 11s ease-in-out infinite; }
            `}</style>
            <div className="pointer-events-none absolute -left-16 -top-8 h-56 w-56 rounded-full bg-sky-200/40 blur-3xl em-set-blob" />
            <div className="pointer-events-none absolute right-0 top-20 h-64 w-64 rounded-full bg-violet-200/30 blur-3xl em-set-blob" style={{ animationDelay: "1.5s" }} />

            <div className="relative flex flex-wrap items-end justify-between gap-4">
                <div>
                    <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-sky-100 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-sky-600 shadow-sm">
                        <Sparkles className="h-3.5 w-3.5" />
                        Control center
                    </div>
                    <h1 className="font-serif text-4xl font-medium tracking-tight text-slate-900 md:text-[2.75rem]">Налаштування</h1>
                    <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-slate-500">Контакти, теми, фон адмінки, custom CSS/JS і сповіщення</p>
                </div>
                <button
                    onClick={() => save.mutate()}
                    disabled={save.isPending}
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
                    data-testid="settings-save-button"
                >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    {save.isPending ? "Зберігаємо…" : "Зберегти"}
                    {dirty && !save.isPending ? <span className="h-2 w-2 rounded-full bg-amber-300" title="Є незбережені зміни" data-testid="settings-dirty-dot" aria-hidden="true" /> : null}
                </button>
            </div>

            <div className="relative mt-2 space-y-4">
                <div className="em-set-tile relative space-y-4 rounded-[22px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur" data-testid="admin-editor-theme-card">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wide text-slate-500">
                            <Sparkles className="h-4 w-4" aria-hidden="true" />
                            Тема адмінки в стилі редакторів (Ghost / Notion / Tiptap)
                        </p>
                        <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                            Миттєвий перегляд
                        </span>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        {EDITOR_THEME_OPTIONS.map((opt) => {
                            const Icon = opt.icon;
                            const active = (form.admin_editor_theme || "default") === opt.key;
                            return (
                                <button
                                    type="button"
                                    key={opt.key}
                                    onClick={() => handleSelectEditorTheme(opt.key)}
                                    className={`group overflow-hidden rounded-2xl border text-left transition-all ${
                                        active
                                            ? "border-accent bg-accent/[0.04] ring-2 ring-accent/25 shadow-sm"
                                            : "border-border bg-background/60 hover:border-accent/45"
                                    }`}
                                    data-testid={`admin-editor-theme-${opt.key}`}
                                >
                                    <div className="p-2.5" style={{ background: opt.previewBg }}>
                                        <div
                                            className="rounded-xl border p-2.5 shadow-2xs"
                                            style={{
                                                backgroundColor: opt.previewPaper,
                                                borderColor: "rgba(0,0,0,0.08)",
                                                color: opt.previewInk,
                                            }}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold">
                                                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: opt.previewAccent }} />
                                                    {opt.badge}
                                                </span>
                                                <span
                                                    className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-white"
                                                    style={{ backgroundColor: opt.previewAccent }}
                                                >
                                                    Aa
                                                </span>
                                            </div>
                                            <div className="mt-2 space-y-1">
                                                <div className="h-1.5 w-3/4 rounded-full bg-current opacity-20" />
                                                <div className="h-1.5 w-1/2 rounded-full bg-current opacity-12" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-3.5">
                                        <span className="flex items-center justify-between gap-2 text-[14px] font-semibold">
                                            <span className="inline-flex items-center gap-2">
                                                <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
                                                {opt.label}
                                            </span>
                                            {active ? <Check className="h-4 w-4 text-accent" aria-hidden="true" /> : null}
                                        </span>
                                        <span className="mt-1 block text-[12px] leading-snug text-slate-500">{opt.hint}</span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                    <p className="text-[12.5px] text-slate-500">
                        Перемикає характер робочої області адмінки, карток, топбару та полів введення — натисніть «Зберегти», щоб закріпити вибір у базі.
                    </p>
                </div>

                <div className="em-set-tile relative space-y-4 rounded-[22px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">Бренд</p>
                    <LangField label="Назва компанії" value={form.brand} onChange={(v) => set({ brand: v })} />
                    <LangField label="Слоган" value={form.tagline} onChange={(v) => set({ tagline: v })} />
                </div>

                <div className="em-set-tile relative space-y-4 rounded-[22px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur" data-testid="theme-card">
                    <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wide text-slate-500">
                        <Palette className="h-4 w-4" aria-hidden="true" />
                        Стиль сайту (сезонна тема)
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {THEME_OPTIONS.map((opt) => {
                            const active = (form.theme_mode || "summer") === opt.key;
                            return (
                                <button
                                    type="button"
                                    key={opt.key}
                                    onClick={() => set({ theme_mode: opt.key })}
                                    className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                                        active ? "border-accent bg-accent/5" : "border-border hover:border-accent/40"
                                    }`}
                                    data-testid={`theme-option-${opt.key}`}
                                >
                                    <span className="h-9 w-9 shrink-0 rounded-full shadow-inner" style={{ background: opt.color }} />
                                    <span className="flex-1">
                                        <span className="flex items-center gap-2 text-[14px] font-semibold">
                                            {opt.label}
                                            {active ? <Check className="h-4 w-4 text-accent" aria-hidden="true" /> : null}
                                        </span>
                                        <span className="block text-[12px] text-slate-500">{opt.hint}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    <p className="text-[12.5px] text-slate-500">
                        Змінюється акцентний колір сайту: кнопки, посилання, іконки. «Авто» сам перемикає тему за календарем — весна: березень–травень, літо: червень–серпень, осінь: вересень–листопад, зима: грудень–лютий.
                    </p>
                </div>

                <div className="em-set-tile relative space-y-4 rounded-[22px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur" data-testid="admin-bg-card">
                    <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wide text-slate-500">
                        <Wallpaper className="h-4 w-4" aria-hidden="true" />
                        Фон адмін-панелі
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {ADMIN_BG_OPTIONS.map((opt) => {
                            const active = (form.admin_bg || "light") === opt.key;
                            return (
                                <button
                                    type="button"
                                    key={opt.key}
                                    onClick={() => set({ admin_bg: opt.key })}
                                    className={`overflow-hidden rounded-xl border text-left transition-all ${
                                        active ? "border-sky-400 ring-2 ring-sky-200 shadow-md" : "border-border hover:border-accent/40"
                                    }`}
                                    data-testid={`admin-bg-option-${opt.key}`}
                                >
                                    <span className="block h-16 w-full" style={{ background: opt.color }} />
                                    <span className="block p-3">
                                        <span className="flex items-center gap-2 text-[13.5px] font-semibold">
                                            {opt.label}
                                            {active ? <Check className="h-4 w-4 text-accent" aria-hidden="true" /> : null}
                                        </span>
                                        <span className="block text-[11.5px] text-slate-500">{opt.hint}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    <p className="text-[12.5px] text-slate-500">
                        Змінюється лише фон вашої адмін-панелі — відвідувачі сайту цього не бачать. Темні й неонові варіанти автоматично адаптують картки та текст для читабельності.
                    </p>
                </div>

                <div className="em-set-tile relative space-y-4 rounded-[22px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur" data-testid="admin-sidebar-bg-card">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">Фон лівої панелі (меню)</p>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {[
                            { key: "classic", label: "Classic", hint: "Темний metro з кольоровими плямами", color: "linear-gradient(160deg,#0D1015 0%,#152038 100%)", anim: false },
                            { key: "abyss", label: "Abyss", hint: "Глибокий космос, мінімалізм", color: "linear-gradient(160deg,#05060c 0%,#0a0d18 100%)", anim: false },
                            { key: "indigo", label: "Indigo night", hint: "Індиго / фіолетові світіння", color: "linear-gradient(160deg,#0a0e22 0%,#12183a 55%,#312e81 100%)", anim: false },
                            { key: "ember", label: "Ember", hint: "Теплий вугільний жар", color: "linear-gradient(160deg,#0c0908 0%,#1a100e 50%,#7c2d12 100%)", anim: false },
                            { key: "snow", label: "Snow city", hint: "Щільний сніг + далекі вогні", color: "linear-gradient(160deg,#05070e 0%,#0b101c 40%,#1e293b 100%)", anim: true },
                            { key: "firefly", label: "Fireflies", hint: "Нічні світлячки в лісі", color: "linear-gradient(160deg,#070a08 0%,#10160f 50%,#365314 100%)", anim: true },
                        ].map((opt) => {
                            const active = (form.admin_sidebar_bg || "classic") === opt.key;
                            return (
                                <button
                                    key={opt.key}
                                    type="button"
                                    onClick={() => set({ admin_sidebar_bg: opt.key })}
                                    className={`overflow-hidden rounded-xl border text-left transition-all ${
                                        active ? "border-sky-400 ring-2 ring-sky-200 shadow-md" : "border-border hover:border-accent/40"
                                    }`}
                                    data-testid={`admin-sidebar-bg-${opt.key}`}
                                >
                                    <span className="relative block h-16 w-full" style={{ background: opt.color }}>
                                        {opt.anim ? (
                                            <span className="absolute right-2 top-2 rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur">
                                                live
                                            </span>
                                        ) : null}
                                    </span>
                                    <span className="block p-3">
                                        <span className="flex items-center gap-2 text-[13.5px] font-semibold">
                                            {opt.label}
                                            {active ? <Check className="h-4 w-4 text-accent" aria-hidden="true" /> : null}
                                        </span>
                                        <span className="block text-[11.5px] text-slate-500">{opt.hint}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    <p className="text-[12.5px] text-slate-500">
                        Тільки ліва колонка з плитками меню. Snow city і Fireflies — з анімацією (поважає reduced-motion системи).
                    </p>
                </div>

                <div className="em-set-tile relative space-y-4 rounded-[22px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur" data-testid="admin-nav-style-card">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">Стиль плиток меню</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                        {[
                            { key: "classic", label: "Classic", hint: "Кольорові metro-плитки" },
                            { key: "glass", label: "Glass", hint: "Нейтральне скло без кольору" },
                            { key: "aurora", label: "Aurora mesh", hint: "Живий градієнт + м’яке сяйво" },
                            { key: "conic", label: "Conic shine", hint: "Анімована обводка-блік" },
                            { key: "status", label: "Status glow", hint: "Підсвітка, коли є цифри" },
                            { key: "noise", label: "Noise + depth", hint: "Зерно і м’який об’єм" },
                            { key: "edge", label: "Edge", hint: "Темна matte + shine edge" },
                        ].map((opt) => {
                            const active = (form.admin_nav_style || "classic") === opt.key;
                            return (
                                <button
                                    key={opt.key}
                                    type="button"
                                    onClick={() => set({ admin_nav_style: opt.key, admin_nav_glass: opt.key === "glass" })}
                                    className={`rounded-xl border p-3 text-left transition-all ${
                                        active ? "border-sky-400 ring-2 ring-sky-200 shadow-md" : "border-border hover:border-accent/40"
                                    }`}
                                    data-testid={`admin-nav-style-${opt.key}`}
                                >
                                    <span className="block text-[13.5px] font-semibold">{opt.label}</span>
                                    <span className="block text-[11.5px] text-slate-500">{opt.hint}</span>
                                </button>
                            );
                        })}
                    </div>
                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 transition-colors hover:border-accent/40">
                        <input
                            type="checkbox"
                            className="mt-1 h-4 w-4 accent-[rgb(var(--accent-rgb))]"
                            checked={Boolean(form.admin_nav_bento)}
                            onChange={(e) => set({ admin_nav_bento: e.target.checked })}
                            data-testid="admin-nav-bento-toggle"
                        />
                        <span>
                            <span className="block text-[14px] font-semibold">Bento sizes</span>
                            <span className="mt-1 block text-[12.5px] text-slate-500">
                                Різні розміри плиток (ширші/вищі), як у bento-grid. Форма скруглення лишається.
                            </span>
                        </span>
                    </label>
                </div>

                <div className="em-set-tile relative space-y-4 rounded-[22px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">Контакти</p>
                    <StringListField label="Телефони" items={form.phones} onChange={(v) => set({ phones: v })} placeholder="(044) 466 66 32" />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label>Email</Label>
                            <Input value={form.email} onChange={(e) => set({ email: e.target.value })} data-testid="settings-email-input" />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Email підтримки</Label>
                            <Input value={form.support_email} onChange={(e) => set({ support_email: e.target.value })} data-testid="settings-support-email-input" />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Viber</Label>
                            <Input value={form.viber} onChange={(e) => set({ viber: e.target.value })} data-testid="settings-viber-input" />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Telegram</Label>
                            <Input value={form.telegram} onChange={(e) => set({ telegram: e.target.value })} data-testid="settings-telegram-input" />
                        </div>
                    </div>
                    <LangField label="Адреса" value={form.address} onChange={(v) => set({ address: v })} />
                    <LangField label="Години роботи" value={form.hours} onChange={(v) => set({ hours: v })} />
                </div>

                                <div className="em-set-tile relative space-y-4 rounded-[22px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur" data-testid="footer-categories-settings-card">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                            Футер сайту — категорії матеріалів та прив’язка до техніки
                        </p>
                        <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
                            Авто-кластери + SEO
                        </span>
                    </div>
                    <LangField
                        label="Заголовок блоку категорій у футері"
                        value={form.footer_categories_title}
                        onChange={(v) => set({ footer_categories_title: v })}
                    />
                    {(() => {
                        let cachedCats = [];
                        try {
                            const raw = window.localStorage.getItem("em_page_categories_v1");
                            if (raw) cachedCats = JSON.parse(raw);
                        } catch {
                            cachedCats = [];
                        }
                        const cats =
                            Array.isArray(form.page_categories) && form.page_categories.length > 0
                                ? form.page_categories
                                : Array.isArray(cachedCats)
                                  ? cachedCats
                                  : [];
                        const selected = Array.isArray(form.footer_category_ids) ? form.footer_category_ids : [];
                        if (!cats.length) {
                            return (
                                <p className="text-[12.5px] text-slate-500">
                                    Категорії створюються у розділі «Сторінки» → кнопка «Категорії». Після створення вони автоматично з’являться у футері.
                                </p>
                            );
                        }
                        const toggleCat = (id) => {
                            const next = selected.includes(id)
                                ? selected.filter((x) => x !== id)
                                : [...selected, id];
                            set({ footer_category_ids: next });
                        };
                        const setCatCluster = (cid, nextCluster) => {
                            const updated = cats.map((c) => {
                                const curId = typeof c === "string" ? c : c.id || c.slug || c.name;
                                if (curId !== cid) return c;
                                if (typeof c === "string") {
                                    return { id: curId, name: c, description: "", cluster: nextCluster };
                                }
                                return { ...c, cluster: nextCluster };
                            });
                            try {
                                window.localStorage.setItem("em_page_categories_v1", JSON.stringify(updated));
                            } catch {
                                // ignore
                            }
                            set({ page_categories: updated });
                        };
                        const confirmAddFooterCat = () => {
                            const name = String(window.__emFooterNewCatName || "").trim();
                            const desc = String(window.__emFooterNewCatDesc || "").trim();
                            const cluster = String(window.__emFooterNewCatCluster || "auto").trim() || "auto";
                            if (!name) return;
                            const slug =
                                name
                                    .toLowerCase()
                                    .replace(/[^a-z0-9а-яіїєґ]+/gi, "-")
                                    .replace(/^-+|-+$/g, "") || `cat-${Date.now().toString(36)}`;
                            const existing = cats.find(
                                (x) => (typeof x === "string" ? x : x.id || x.slug) === slug
                            );
                            const nextCats = existing
                                ? cats
                                : [...cats, { id: slug, name, description: desc, cluster }];
                            const nextSelected = selected.includes(slug) ? selected : [...selected, slug];
                            try {
                                window.localStorage.setItem("em_page_categories_v1", JSON.stringify(nextCats));
                            } catch {
                                // ignore
                            }
                            window.__emFooterNewCatName = "";
                            window.__emFooterNewCatDesc = "";
                            set({ page_categories: nextCats, footer_category_ids: nextSelected });
                        };
                        return (
                            <div className="space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <Label>Категорії у футері (автоматично підбираються під сторінку холодильників, пралок тощо або за вибором)</Label>
                                </div>
                                <div className="grid gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 sm:grid-cols-[1fr_1.3fr_165px_auto]">
                                    <Input
                                        placeholder="Назва (напр. Холодильники — райони)"
                                        defaultValue=""
                                        onChange={(e) => {
                                            window.__emFooterNewCatName = e.target.value;
                                        }}
                                        className="bg-white text-[13px]"
                                        data-testid="settings-footer-cat-name-input"
                                    />
                                    <Input
                                        placeholder="Короткий опис категорії (для футера і SEO)"
                                        defaultValue=""
                                        onChange={(e) => {
                                            window.__emFooterNewCatDesc = e.target.value;
                                        }}
                                        className="bg-white text-[13px]"
                                        data-testid="settings-footer-cat-desc-input"
                                    />
                                    <select
                                        defaultValue="auto"
                                        onChange={(e) => {
                                            window.__emFooterNewCatCluster = e.target.value;
                                        }}
                                        className="h-10 rounded-md border border-input bg-white px-2.5 text-[12.5px] text-slate-700"
                                        data-testid="settings-footer-cat-cluster-select"
                                    >
                                        <option value="auto">Авто-підбір</option>
                                        <option value="refrigerator">Холодильники</option>
                                        <option value="washing">Пральні машини</option>
                                        <option value="dishwasher">Посудомийки</option>
                                        <option value="conditioner">Кондиціонери</option>
                                        <option value="all">Усі сторінки</option>
                                    </select>
                                    <button
                                        type="button"
                                        onClick={confirmAddFooterCat}
                                        className="inline-flex items-center justify-center gap-1 rounded-xl bg-accent px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-accent-hover transition-colors"
                                        data-testid="settings-add-footer-category"
                                    >
                                        + Додати
                                    </button>
                                </div>
                                <div className="space-y-2 pt-1">
                                    {cats.map((c) => {
                                        const cid = typeof c === "string" ? c : c.id || c.slug || c.name;
                                        const cname = typeof c === "string" ? c : c.name || c.label || cid;
                                        const ccluster = typeof c === "string" ? "auto" : c.cluster || "auto";
                                        const isOn = selected.includes(cid);
                                        return (
                                            <div
                                                key={cid}
                                                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2"
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => toggleCat(cid)}
                                                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[12.5px] font-semibold transition-all ${
                                                        isOn
                                                            ? "border-accent bg-accent text-white shadow-xs"
                                                            : "border-slate-200 bg-slate-50 text-slate-700 hover:border-accent/45"
                                                    }`}
                                                >
                                                    {isOn ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                                                    {cname}
                                                </button>
                                                <select
                                                    value={ccluster}
                                                    onChange={(e) => setCatCluster(cid, e.target.value)}
                                                    className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-[12px] text-slate-700"
                                                >
                                                    <option value="auto">Авто-підбір</option>
                                                    <option value="refrigerator">Тільки холодильники</option>
                                                    <option value="washing">Тільки пральні машини</option>
                                                    <option value="dishwasher">Тільки посудомийки</option>
                                                    <option value="conditioner">Тільки кондиціонери</option>
                                                    <option value="all">Усі сторінки</option>
                                                </select>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })()}
                </div>

                <div className="em-set-tile relative space-y-4 rounded-[22px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur" data-testid="custom-code-card">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">Власний код (CSS / JS)</p>
                    <p className="text-[12.5px] text-slate-500">
                        Ці стилі й скрипти підвантажуються тільки на публічних сторінках сайту. В адмінці вони не виконуються.
                    </p>
                    <div className="space-y-1.5">
                        <Label>Custom CSS</Label>
                        <textarea
                            value={form.custom_code?.css || ""}
                            onChange={(e) => set({ custom_code: { ...(form.custom_code || {}), css: e.target.value } })}
                            rows={8}
                            className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-[12.5px]"
                            placeholder=".em-ph { ... }"
                            data-testid="settings-custom-css"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Custom JS</Label>
                        <textarea
                            value={form.custom_code?.js || ""}
                            onChange={(e) => set({ custom_code: { ...(form.custom_code || {}), js: e.target.value } })}
                            rows={8}
                            className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-[12.5px]"
                            placeholder="document.addEventListener('DOMContentLoaded', () => { ... });"
                            data-testid="settings-custom-js"
                        />
                    </div>
                </div>

                <div className="em-set-tile relative space-y-4 rounded-[22px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">Заявки — email</p>
                    <div className="space-y-1.5">
                        <Label>Email для листів про нові заявки та відгуки</Label>
                        <Input value={form.notify_email} onChange={(e) => set({ notify_email: e.target.value })} placeholder="elite.mastergp@gmail.com" data-testid="settings-notify-email-input" />
                        <p className="text-[12.5px] text-slate-500">На цю адресу приходитиме лист щоразу, коли клієнт залишає заявку чи відгук на сайті. Усе також зберігається в розділі «Заявки».</p>
                    </div>
                </div>

                <div className="em-set-tile relative space-y-4 rounded-[22px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">Заявки — Telegram</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label>Токен бота</Label>
                            <Input value={form.telegram_bot_token} onChange={(e) => set({ telegram_bot_token: e.target.value })} placeholder="123456:ABC-DEF…" data-testid="settings-telegram-token-input" />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Chat ID</Label>
                            <Input value={form.telegram_chat_id} onChange={(e) => set({ telegram_chat_id: e.target.value })} placeholder="123456789" data-testid="settings-telegram-chatid-input" />
                        </div>
                    </div>
                    <p className="text-[12.5px] text-slate-500">
                        Створіть бота через @BotFather у Telegram і вставте токен. Щоб дізнатись chat ID — напишіть боту будь-яке повідомлення і запитайте @userinfobot, або використайте ID групи, куди додано бота. Порожні поля — сповіщення в Telegram вимкнені.
                    </p>
                    <button
                        onClick={() => testTelegram.mutate()}
                        disabled={testTelegram.isPending}
                        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-[14px] font-semibold text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-sky-300 hover:text-sky-700 disabled:opacity-50"
                        data-testid="settings-telegram-test-button"
                    >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        {testTelegram.isPending ? "Надсилаємо…" : "Надіслати тестове повідомлення"}
                    </button>
                </div>
            </div>
        </div>
    );
}
