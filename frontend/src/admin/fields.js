import { createContext, useContext, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FolderOpen, Upload, X } from "lucide-react";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";
import RichTextEditor from "@/admin/RichTextEditor";

/** Глобальна мова редактора: коли задана — LangField без локальних UA/RU */
export const EditorLangContext = createContext(null);

export const REPAIR_ICONS = [
    // Холодильники
    { id: "snowflake", ua: "[Холодильник] Сніжинка / Холод", ru: "[Холодильник] Снежинка / Холод" },
    { id: "thermometer", ua: "[Холодильник] Температурний датчик / Мороз", ru: "[Холодильник] Датчик температуры / Мороз" },
    { id: "droplets", ua: "[Холодильник] Фреон / Витік / Контур", ru: "[Холодильник] Фреон / Утечка / Контур" },
    { id: "gauge", ua: "[Холодильник] Компресор / Тиск", ru: "[Холодильник] Компрессор / Давление" },
    { id: "fan", ua: "[Холодильник] Вентилятор No Frost", ru: "[Холодильник] Вентилятор No Frost" },
    { id: "cpu", ua: "[Холодильник] Плата / Інвертор / Електроніка", ru: "[Холодильник] Плата / Инвертор / Электроника" },

    // Пральні машини
    { id: "washing", ua: "[Пральна] Барабан / Цикл прання", ru: "[Стиральная] Барабан / Цикл стирки" },
    { id: "disc", ua: "[Пральна] Шків / Підшипники / Оберти", ru: "[Стиральная] Шкив / Подшипники / Обороты" },
    { id: "waves", ua: "[Пральна] Злив / Помпа / Вода", ru: "[Стиральная] Слив / Помпа / Вода" },
    { id: "flame", ua: "[Пральна] ТЕН / Нагрів води", ru: "[Стиральная] ТЭН / Нагрев воды" },
    { id: "activity", ua: "[Пральна] Амортизатори / Вібрація / Баланс", ru: "[Стиральная] Амортизаторы / Вибрация / Баланс" },

    // Посудомийні машини
    { id: "dishwasher", ua: "[Посудомийна] Розбризкувач / Миття", ru: "[Посудомоечная] Разбрызгиватель / Мойка" },
    { id: "sparkles", ua: "[Посудомийна] Блиск / Ополіскування / Гігієна", ru: "[Посудомоечная] Блеск / Ополаскивание / Гигиена" },
    { id: "filter", ua: "[Посудомийна] Фільтр / Циркуляція", ru: "[Посудомоечная] Фильтр / Циркуляция" },

    // Кондиціонери
    { id: "wind", ua: "[Кондиціонер] Повітряний потік / Жалюзі", ru: "[Кондиционер] Поток воздуха / Жалюзи" },
    { id: "airvent", ua: "[Кондиціонер] Турбіна / Охолодження", ru: "[Кондиционер] Турбина / Охлаждение" },
    { id: "cloudSnow", ua: "[Кондиціонер] Клімат-контроль / Осушення", ru: "[Кондиционер] Климат-контроль / Осушение" },

    // Нейтральні
    { id: "wrench", ua: "[Нейтральна] Діагностика / Інструмент майстра", ru: "[Нейтральная] Диагностика / Инструмент мастера" },
    { id: "shield", ua: "[Нейтральна] Гарантія / Захист", ru: "[Нейтральная] Гарантия / Защита" },
    { id: "zap", ua: "[Нейтральна] Терміновий виїзд / Живлення", ru: "[Нейтральная] Срочный выезд / Питание" },
    { id: "clock", ua: "[Нейтральна] Швидкий ремонт / Час", ru: "[Нейтральная] Быстрый ремонт / Время" },
    { id: "checkCircle", ua: "[Нейтральна] Перевірка якості / Готово", ru: "[Нейтральная] Проверка качества / Готово" },
];

export const CUSTOM_ICON_ANIMATIONS = [
    { id: "static", label: "Статична (без руху)" },
    { id: "pulse", label: "Пульсація" },
    { id: "float", label: "Плавне ширяння" },
    { id: "spin", label: "Обертання" },
    { id: "wiggle", label: "Живе коливання" },
];

export const TILE_BG_FIT_OPTIONS = [
    { id: "cover", label: "Заповнити всю плитку (cover)" },
    { id: "contain", label: "Вмістити повністю (contain)" },
    { id: "tile", label: "Повторювати як патерн (tile)" },
];

export const REPAIR_CATEGORIES = [
    { id: "fridge", ua: "Холодильники", ru: "Холодильники" },
    { id: "washer", ua: "Пральні машини", ru: "Стиральные машины" },
    { id: "dishwasher", ua: "Посудомийні", ru: "Посудомоечные" },
    { id: "ac", ua: "Кондиціонери", ru: "Кондиционеры" },
    { id: "diagnostic", ua: "Діагностика", ru: "Диагностика" },
];

export const PRICE_BLOCK_STYLES = [
    { id: "bento", label: "1. Bento — плитки різного розміру, сучасна сітка" },
    { id: "glass", label: "2. Glass — напівматові скляні плитки різного розміру" },
    { id: "nordic", label: "3. Чисто скандинавський — світлий мінімалізм та простір" },
    { id: "mix", label: "4. Мікс (Bento + Glass + Скандинавський) з кастомізацією" },
];

export const TILE_SIZE_OPTIONS = [
    { id: "auto", label: "Авто (різні розміри у сітці)" },
    { id: "balanced", label: "Рівномірні середні картки" },
    { id: "compact", label: "Компактні плитки" },
    { id: "expanded", label: "Збільшені картки з акцентом" },
];

export const CARD_STYLE_OVERRIDES = [
    { id: "auto", label: "За стилем блоку / авто" },
    { id: "bento", label: "Bento плитка" },
    { id: "glass", label: "Glass скляна картка" },
    { id: "nordic", label: "Скандинавська картка" },
];

export const SHADOW_STYLE_OPTIONS = [
    { id: "soft", label: "М'яка розсіяна тінь" },
    { id: "colored", label: "Кольорова акцентна тінь" },
    { id: "elevated", label: "Глибока студійна тінь" },
    { id: "glow", label: "М'яке підсвічування / ореол" },
    { id: "flat", label: "Без тіні (плоска)" },
];

export const ACCENT_COLOR_PRESETS = [
    { name: "Королівський синій", value: "#0A44CA" },
    { name: "Льодовиковий блакитний", value: "#0284C7" },
    { name: "Скандинавський графіт", value: "#1E293B" },
    { name: "Смарагдовий сервіс", value: "#0D9488" },
    { name: "Індиго", value: "#4338CA" },
];

export function ServiceIconPicker({ value = "snowflake", onChange }) {
    return (
        <div className="space-y-1.5">
            <Label>Тематична іконка послуги (з видовищною анімацією)</Label>
            <select
                value={value || "snowflake"}
                onChange={(e) => onChange(e.target.value)}
                className="w-full rounded-xl border border-input bg-white px-4 py-2.5 text-[14px]"
                data-testid="service-icon-select"
            >
                {REPAIR_ICONS.map((ic) => (
                    <option key={ic.id} value={ic.id}>
                        {ic.ua} ({ic.ru})
                    </option>
                ))}
            </select>
        </div>
    );
}

export function ServiceCategoryPicker({ value = "fridge", onChange }) {
    return (
        <div className="space-y-1.5">
            <Label>Категорія для фільтра</Label>
            <select
                value={value || "fridge"}
                onChange={(e) => onChange(e.target.value)}
                className="w-full rounded-xl border border-input bg-white px-4 py-2.5 text-[14px]"
                data-testid="service-category-select"
            >
                {REPAIR_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                        {cat.ua} ({cat.ru})
                    </option>
                ))}
            </select>
        </div>
    );
}

export function imgSrc(url) {
    if (!url) return "";
    if (url.startsWith("/api/")) return `${process.env.REACT_APP_BACKEND_URL}${url}`;
    return url;
}

export function LangField({ label, value = {}, onChange, textarea = false, big = false, rich = false, placeholder, hideTabs = false }) {
    const ctx = useContext(EditorLangContext);
    const [localTab, setLocalTab] = useState("ua");
    const tab = ctx?.lang || localTab;
    const setTab = ctx?.setLang || setLocalTab;
    const showTabs = !hideTabs && !ctx;

    return (
        <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
                <Label>{label}</Label>
                {showTabs ? (
                    <div className="flex rounded-full border border-border p-0.5 text-[11px] font-semibold">
                        {["ua", "ru"].map((l) => (
                            <button
                                type="button"
                                key={l}
                                onClick={() => setTab(l)}
                                className={`rounded-full px-2.5 py-0.5 transition-colors ${
                                    tab === l ? "bg-accent text-white" : "text-muted-foreground"
                                }`}
                                data-testid={`lang-tab-${l}-${label.replace(/\s/g, "-").toLowerCase()}`}
                            >
                                {l === "ua" ? "UA" : "RU"}
                            </button>
                        ))}
                    </div>
                ) : null}
            </div>
            {rich ? (
                <RichTextEditor value={value?.[tab] || ""} onChange={(v) => onChange({ ...value, [tab]: v })} />
            ) : textarea ? (
                <Textarea
                    value={value?.[tab] || ""}
                    onChange={(e) => onChange({ ...value, [tab]: e.target.value })}
                    placeholder={placeholder}
                    className={big ? "min-h-[280px] max-h-[420px] overflow-y-auto" : "max-h-[240px] overflow-y-auto"}
                    data-testid={`lang-field-${label.replace(/\s/g, "-").toLowerCase()}`}
                />
            ) : (
                <Input
                    value={value?.[tab] || ""}
                    onChange={(e) => onChange({ ...value, [tab]: e.target.value })}
                    placeholder={placeholder}
                    data-testid={`lang-field-${label.replace(/\s/g, "-").toLowerCase()}`}
                />
            )}
        </div>
    );
}

export function MediaPickerDialog({ onPick }) {
    const [open, setOpen] = useState(false);
    const { data: media = [] } = useQuery({
        queryKey: ["admin-media"],
        queryFn: async () => (await api.get("/admin/media")).data,
        enabled: open,
    });
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-[13px] font-semibold transition-colors hover:border-accent hover:text-accent"
                    data-testid="image-field-library-button"
                >
                    <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    З бібліотеки
                </button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl rounded-2xl">
                <DialogHeader>
                    <DialogTitle className="font-serif text-2xl">Медіабібліотека</DialogTitle>
                </DialogHeader>
                {media.length === 0 ? (
                    <p className="py-8 text-center text-[14px] text-muted-foreground">
                        Бібліотека порожня — завантажте зображення кнопкою нижче.
                    </p>
                ) : (
                    <div className="grid max-h-[420px] grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4">
                        {media.map((m) => (
                            <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                    onPick(`/api/media/file/${m.id}`);
                                    setOpen(false);
                                }}
                                className="group overflow-hidden rounded-xl border border-border transition-colors hover:border-accent"
                                data-testid={`media-pick-${m.id}`}
                            >
                                <img
                                    src={imgSrc(`/api/media/file/${m.id}`)}
                                    alt={m.original_filename}
                                    className="aspect-square w-full object-cover"
                                />
                                <span className="block truncate px-2 py-1.5 text-[11px] text-muted-foreground">
                                    {m.original_filename}
                                </span>
                            </button>
                        ))}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

export function ImageField({ value, onChange, label = "Зображення" }) {
    const fileRef = useRef(null);
    const [busy, setBusy] = useState(false);

    const upload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setBusy(true);
        try {
            const fd = new FormData();
            fd.append("file", file);
            const { data } = await api.post("/admin/upload", fd);
            onChange(data.url);
            toast.success("Зображення завантажено");
        } catch (err) {
            toast.error(apiErrorText(err));
        } finally {
            setBusy(false);
            e.target.value = "";
        }
    };

    return (
        <div className="space-y-2">
            <Label>{label}</Label>
            <div className="flex items-start gap-4">
                {value ? (
                    <div className="relative">
                        <img
                            src={imgSrc(value)}
                            alt=""
                            className="h-20 w-28 rounded-lg border border-border object-cover"
                            data-testid="image-field-preview"
                        />
                        <button
                            type="button"
                            onClick={() => onChange("")}
                            className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-white text-muted-foreground hover:text-red-500"
                            aria-label="Прибрати зображення"
                            data-testid="image-field-clear-button"
                        >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                    </div>
                ) : null}
                <div className="flex-1 space-y-2">
                    <Input
                        value={value || ""}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder="URL зображення (PNG/JPG/WEBP/GIF/SVG) або завантажте файл"
                        data-testid="image-field-url-input"
                    />
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => fileRef.current?.click()}
                            disabled={busy}
                            className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-[13px] font-semibold transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
                            data-testid="image-field-upload-button"
                        >
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                            {busy ? "Завантажуємо…" : "Завантажити"}
                        </button>
                        <MediaPickerDialog onPick={onChange} />
                    </div>
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={upload}
                        data-testid="image-field-file-input"
                    />
                </div>
            </div>
        </div>
    );
}

export function StringListField({ label, items = [], onChange, placeholder }) {
    return (
        <div className="space-y-2">
            <Label>{label}</Label>
            {items.map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                    <Input
                        value={item}
                        onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
                        placeholder={placeholder}
                        data-testid={`string-list-item-${i}`}
                    />
                    <button
                        type="button"
                        onClick={() => onChange(items.filter((_, j) => j !== i))}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-red-500"
                        aria-label="Видалити"
                        data-testid={`string-list-remove-${i}`}
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>
            ))}
            <button
                type="button"
                onClick={() => onChange([...items, ""])}
                className="rounded-full border border-border px-4 py-1.5 text-[13px] font-semibold text-muted-foreground transition-colors hover:border-accent hover:text-accent"
                data-testid="string-list-add-button"
            >
                + Додати
            </button>
        </div>
    );
}