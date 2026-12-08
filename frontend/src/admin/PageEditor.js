import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowLeft, ArrowUp, Copy, Plus, Save, SlidersHorizontal, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
    ACCENT_COLOR_PRESETS,
    CARD_STYLE_OVERRIDES,
    ImageField,
    LangField,
    PRICE_BLOCK_STYLES,
    ServiceCategoryPicker,
    ServiceIconPicker,
    TILE_SIZE_OPTIONS,
} from "@/admin/fields";

const BLOCK_TYPES = {
    hero: "Головний екран (hero)",
    marquee: "Біжучий рядок (бренди)",
    services: "Послуги (бенто-сітка)",
    priceBento: "Ціни — Bento / Glass / Скандинавський / Мікс",
    stats: "Цифри",
    steps: "Кроки",
    text: "Текст",
    imageText: "Текст + фото",
    list: "Список (ціни)",
    links: "Картки-посилання",
    reviews: "Відгуки клієнтів",
    reviewForm: "Форма відгуку",
    discount: "Гра «Твоя знижка» (анімація)",
    map: "Карта районів",
    faq: "Питання та відповіді",
    form: "Форма заявки",
    contacts: "Контактні дані",
};

const EMPTY_ITEM = {
    services: { title: {}, text: {}, link: "", image: "" },
    priceBento: {
        title: {},
        price: {},
        text: {},
        badge: {},
        category: "fridge",
        icon: "snowflake",
        cardStyle: "auto",
        featured: false,
        link: "#zayavka",
    },
    stats: { value: "", label: {} },
    steps: { title: {}, text: {} },
    list: { label: {}, value: {} },
    links: { label: {}, link: "" },
    reviews: { name: "", meta: "", text: {}, rating: 5 },
    map: { label: {}, link: "", lat: "", lng: "" },
    faq: { q: {}, a: {} },
};

const PRICE_BENTO_PRESETS = [
    {
        label: "Заправка фреоном",
        item: {
            title: { ua: "Заправка фреоном та усунення витоку", ru: "Заправка фреоном и устранение утечки" },
            price: { ua: "від 850 грн", ru: "от 850 грн" },
            badge: { ua: "Хіт", ru: "Хит" },
            text: {
                ua: "Пошук витоку, вакуумування контуру та заправка холодоагентом на місці.",
                ru: "Поиск утечки, вакуумирование контура и заправка хладагентом на месте.",
            },
            category: "fridge",
            icon: "droplets",
            cardStyle: "glass",
            featured: true,
            link: "#zayavka",
        },
    },
    {
        label: "Ремонт плати керування",
        item: {
            title: { ua: "Ремонт модуля / плати керування", ru: "Ремонт модуля / платы управления" },
            price: { ua: "від 900 грн", ru: "от 900 грн" },
            badge: { ua: "Гарантія", ru: "Гарантия" },
            text: {
                ua: "Діагностика ланцюгів живлення, заміна реле, датчиків та відновлення роботи.",
                ru: "Диагностика цепей питания, замена реле, датчиков и восстановление работы.",
            },
            category: "fridge",
            icon: "cpu",
            cardStyle: "bento",
            featured: false,
            link: "#zayavka",
        },
    },
    {
        label: "Діагностика на дому",
        item: {
            title: { ua: "Комплексна діагностика несправності", ru: "Комплексная диагностика неисправности" },
            price: { ua: "від 300 грн", ru: "от 300 грн" },
            badge: { ua: "Скандинавський стандарт", ru: "Скандинавский стандарт" },
            text: {
                ua: "Точне визначення причини поломки та прозора оцінка вартості до ремонту.",
                ru: "Точное определение причины поломки и прозрачная оценка стоимости до ремонта.",
            },
            category: "diagnostic",
            icon: "wrench",
            cardStyle: "nordic",
            featured: false,
            link: "#zayavka",
        },
    },
];

function PriceBentoCustomizer({ block, update }) {
    const styleVariant = block.styleVariant || "bento";
    const tileSize = block.tileSize || "auto";
    const glassOpacity = block.glassOpacity ?? 72;
    const matteLevel = block.matteLevel ?? 55;
    const blurPx = block.blurPx ?? 16;
    const accentColor = block.accentColor || "#0A44CA";

    return (
        <div className="space-y-4 rounded-2xl border border-border/80 bg-[#F9F8F6] p-4" data-testid="pricebento-customizer">
            <div className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wide text-foreground">
                <SlidersHorizontal className="h-4 w-4 text-accent" aria-hidden="true" />
                Стиль блоку та кастомізація
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <Label>Стиль оформлення блоку</Label>
                    <select
                        value={styleVariant}
                        onChange={(e) => update({ styleVariant: e.target.value })}
                        className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-[14px]"
                        data-testid="pricebento-style-select"
                    >
                        {PRICE_BLOCK_STYLES.map((st) => (
                            <option key={st.id} value={st.id}>
                                {st.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="space-y-1.5">
                    <Label>Розмір плиток у сітці</Label>
                    <select
                        value={tileSize}
                        onChange={(e) => update({ tileSize: e.target.value })}
                        className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-[14px]"
                        data-testid="pricebento-tilesize-select"
                    >
                        {TILE_SIZE_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                    <div className="flex justify-between text-[12px]">
                        <Label>Прозорість карток</Label>
                        <span className="font-semibold text-muted-foreground">{glassOpacity}%</span>
                    </div>
                    <input
                        type="range"
                        min={15}
                        max={100}
                        value={glassOpacity}
                        onChange={(e) => update({ glassOpacity: Number(e.target.value) })}
                        className="w-full accent-[var(--accent)]"
                        data-testid="pricebento-opacity-range"
                    />
                </div>

                <div className="space-y-1.5">
                    <div className="flex justify-between text-[12px]">
                        <Label>Матовість поверхні</Label>
                        <span className="font-semibold text-muted-foreground">{matteLevel}%</span>
                    </div>
                    <input
                        type="range"
                        min={0}
                        max={100}
                        value={matteLevel}
                        onChange={(e) => update({ matteLevel: Number(e.target.value) })}
                        className="w-full accent-[var(--accent)]"
                        data-testid="pricebento-matte-range"
                    />
                </div>

                <div className="space-y-1.5">
                    <div className="flex justify-between text-[12px]">
                        <Label>Розмиття фону (blur)</Label>
                        <span className="font-semibold text-muted-foreground">{blurPx}px</span>
                    </div>
                    <input
                        type="range"
                        min={0}
                        max={32}
                        value={blurPx}
                        onChange={(e) => update({ blurPx: Number(e.target.value) })}
                        className="w-full accent-[var(--accent)]"
                        data-testid="pricebento-blur-range"
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label>Акцентний колір блоку та іконок</Label>
                <div className="flex flex-wrap items-center gap-2">
                    {ACCENT_COLOR_PRESETS.map((preset) => (
                        <button
                            key={preset.value}
                            type="button"
                            onClick={() => update({ accentColor: preset.value })}
                            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[12px] font-medium transition-all ${
                                accentColor.toLowerCase() === preset.value.toLowerCase()
                                    ? "border-foreground bg-white font-semibold shadow-xs"
                                    : "border-border bg-white/80 text-muted-foreground hover:text-foreground"
                            }`}
                            data-testid={`pricebento-color-${preset.value.replace("#", "")}`}
                        >
                            <span className="h-3.5 w-3.5 rounded-full border border-black/10" style={{ backgroundColor: preset.value }} />
                            {preset.name}
                        </button>
                    ))}
                    <div className="flex items-center gap-2">
                        <input
                            type="color"
                            value={accentColor}
                            onChange={(e) => update({ accentColor: e.target.value })}
                            className="h-8 w-10 cursor-pointer rounded-lg border border-border bg-white p-0.5"
                            aria-label="Обрати свій колір"
                            data-testid="pricebento-color-picker"
                        />
                        <Input
                            value={accentColor}
                            onChange={(e) => update({ accentColor: e.target.value })}
                            className="h-8 w-28 bg-white text-[12px]"
                            placeholder="#0A44CA"
                            data-testid="pricebento-color-input"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

export function SeoEditor({ seo = {}, onChange }) {
    const [tab, setTab] = useState("ua");
    const value = seo[tab] || {};
    const set = (k, v) => onChange({ ...seo, [tab]: { ...value, [k]: v } });
    return (
        <div className="space-y-3 admin-card p-5">
            <div className="flex items-center justify-between">
                <Label className="text-[15px] font-semibold">SEO — title та description</Label>
                <div className="flex rounded-full border border-border p-0.5 text-[11px] font-semibold">
                    {["ua", "ru"].map((l) => (
                        <button
                            type="button"
                            key={l}
                            onClick={() => setTab(l)}
                            className={`rounded-full px-2.5 py-0.5 ${tab === l ? "bg-accent text-white" : "text-muted-foreground"}`}
                            data-testid={`seo-lang-tab-${l}`}
                        >
                            {l.toUpperCase()}
                        </button>
                    ))}
                </div>
            </div>
            <div className="space-y-1.5">
                <Label>Title (до ~60 символів)</Label>
                <Input value={value.title || ""} onChange={(e) => set("title", e.target.value)} data-testid="seo-title-input" />
            </div>
            <div className="space-y-1.5">
                <Label>Description (до ~160 символів)</Label>
                <Input value={value.description || ""} onChange={(e) => set("description", e.target.value)} data-testid="seo-description-input" />
            </div>
        </div>
    );
}

function ItemList({ label, items = [], onChange, fields, addDefault = {}, allowDuplicate = false, presets = [] }) {
    const move = (i, d) => {
        const next = [...items];
        [next[i], next[i + d]] = [next[i + d], next[i]];
        onChange(next);
    };
    const duplicate = (i) => {
        const copy = JSON.parse(JSON.stringify(items[i]));
        const next = [...items];
        next.splice(i + 1, 0, copy);
        onChange(next);
    };
    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <Label className="text-[13px] uppercase tracking-wide text-muted-foreground">{label}</Label>
                <div className="flex flex-wrap items-center gap-3">
                    {presets.map((p, idx) => (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => onChange([...items, JSON.parse(JSON.stringify(p.item))])}
                            className="inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/5 px-3 py-1 text-[12px] font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
                            data-testid={`preset-add-${idx}`}
                        >
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            + {p.label}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={() => onChange([...items, JSON.parse(JSON.stringify(addDefault))])}
                        className="text-[13px] font-semibold text-accent hover:underline"
                        data-testid={`items-add-${label.replace(/\s/g, "-").toLowerCase()}`}
                    >
                        + Додати
                    </button>
                </div>
            </div>
            {items.map((item, i) => (
                <div key={i} className="space-y-3 rounded-xl border border-border/60 bg-[#F9F8F6] p-4" data-testid={`item-row-${i}`}>
                    <div className="flex items-center justify-between">
                        <span className="text-[12px] font-semibold text-muted-foreground">
                            #{i + 1} {item.featured ? "• Виділена плитка" : ""}{" "}
                            {item.cardStyle && item.cardStyle !== "auto" ? `• ${item.cardStyle}` : ""}
                        </span>
                        <div className="flex gap-1">
                            {allowDuplicate ? (
                                <button
                                    type="button"
                                    onClick={() => duplicate(i)}
                                    className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-accent hover:text-accent"
                                    aria-label="Дублювати"
                                    title="Дублювати"
                                    data-testid={`item-duplicate-${i}`}
                                >
                                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                            ) : null}
                            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="flex h-7 w-7 items-center justify-center rounded-full border border-border disabled:opacity-30" aria-label="Вгору" data-testid={`item-up-${i}`}>
                                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="flex h-7 w-7 items-center justify-center rounded-full border border-border disabled:opacity-30" aria-label="Вниз" data-testid={`item-down-${i}`}>
                                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-red-500" aria-label="Видалити" data-testid={`item-remove-${i}`}>
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                    {fields.map((f) =>
                        f.lang ? (
                            <LangField
                                key={f.key}
                                label={f.label}
                                value={item[f.key] || {}}
                                onChange={(v) => onChange(items.map((it, j) => (j === i ? { ...it, [f.key]: v } : it)))}
                                textarea={f.textarea}
                                rich={f.rich}
                            />
                        ) : f.image ? (
                            <ImageField
                                key={f.key}
                                value={item[f.key] || ""}
                                onChange={(v) => onChange(items.map((it, j) => (j === i ? { ...it, [f.key]: v } : it)))}
                            />
                        ) : f.iconPicker ? (
                            <ServiceIconPicker
                                key={f.key}
                                value={item[f.key] || "snowflake"}
                                onChange={(v) => onChange(items.map((it, j) => (j === i ? { ...it, [f.key]: v } : it)))}
                            />
                        ) : f.categoryPicker ? (
                            <ServiceCategoryPicker
                                key={f.key}
                                value={item[f.key] || "fridge"}
                                onChange={(v) => onChange(items.map((it, j) => (j === i ? { ...it, [f.key]: v } : it)))}
                            />
                        ) : f.cardStylePicker ? (
                            <div key={f.key} className="space-y-1.5">
                                <Label>{f.label}</Label>
                                <select
                                    value={item[f.key] || "auto"}
                                    onChange={(e) => onChange(items.map((it, j) => (j === i ? { ...it, [f.key]: e.target.value } : it)))}
                                    className="w-full rounded-xl border border-input bg-white px-4 py-2.5 text-[14px]"
                                    data-testid={`card-style-select-${i}`}
                                >
                                    {CARD_STYLE_OVERRIDES.map((cs) => (
                                        <option key={cs.id} value={cs.id}>
                                            {cs.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        ) : f.toggle ? (
                            <label key={f.key} className="flex items-center gap-2.5 pt-1 text-[14px] font-medium">
                                <Switch
                                    checked={Boolean(item[f.key])}
                                    onCheckedChange={(v) => onChange(items.map((it, j) => (j === i ? { ...it, [f.key]: v } : it)))}
                                    data-testid={`item-toggle-${f.key}-${i}`}
                                />
                                {f.label}
                            </label>
                        ) : (
                            <div key={f.key} className="space-y-1.5">
                                <Label>{f.label}</Label>
                                <Input
                                    value={item[f.key] ?? ""}
                                    type={f.number ? "number" : "text"}
                                    onChange={(e) => onChange(items.map((it, j) => (j === i ? { ...it, [f.key]: f.number ? Number(e.target.value) : e.target.value } : it)))}
                                    data-testid={`item-input-${f.key}-${i}`}
                                />
                            </div>
                        )
                    )}
                </div>
            ))}
        </div>
    );
}

function BlockBody({ block, update }) {
    const u = (patch) => update(patch);
    switch (block.type) {
        case "hero":
            return (
                <div className="space-y-4">
                    <LangField label="Надзаголовок" value={block.eyebrow || {}} onChange={(v) => u({ eyebrow: v })} />
                    <LangField label="Заголовок ( Enter — новий рядок )" value={block.title || {}} onChange={(v) => u({ title: v })} textarea />
                    <LangField label="Опис" value={block.subtitle || {}} onChange={(v) => u({ subtitle: v })} textarea />
                    <ImageField value={block.image || ""} onChange={(v) => u({ image: v })} />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <LangField label="Напис на кнопці" value={block.ctaLabel || {}} onChange={(v) => u({ ctaLabel: v })} />
                        <div className="space-y-1.5">
                            <Label>Посилання кнопки</Label>
                            <Input value={block.ctaLink || ""} onChange={(e) => u({ ctaLink: e.target.value })} placeholder="/contacts або #zayavka" data-testid="block-ctalink-input" />
                        </div>
                    </div>
                </div>
            );
        case "marquee":
            return (
                <div className="space-y-2">
                    <Label>Бренди (через кому)</Label>
                    <Input
                        value={(block.items || []).join(", ")}
                        onChange={(e) => u({ items: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
                        data-testid="block-marquee-input"
                    />
                </div>
            );
        case "services":
            return (
                <div className="space-y-4">
                    <LangField label="Заголовок" value={block.title || {}} onChange={(v) => u({ title: v })} />
                    <ItemList
                        label="Послуги"
                        items={block.items || []}
                        onChange={(items) => u({ items })}
                        addDefault={EMPTY_ITEM.services}
                        fields={[{ key: "title", label: "Назва", lang: true }, { key: "text", label: "Опис", lang: true, textarea: true }, { key: "link", label: "Посилання" }, { key: "image", label: "", image: true }]}
                    />
                </div>
            );
        case "priceBento":
            return (
                <div className="space-y-4">
                    <PriceBentoCustomizer block={block} update={u} />
                    <LangField label="Заголовок блоку" value={block.title || {}} onChange={(v) => u({ title: v })} />
                    <LangField label="Короткий підзаголовок" value={block.subtitle || {}} onChange={(v) => u({ subtitle: v })} textarea />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <LangField label="Текст кнопки на картках" value={block.ctaLabel || {}} onChange={(v) => u({ ctaLabel: v })} />
                        <div className="space-y-1.5">
                            <Label>Посилання кнопки (наприклад #zayavka)</Label>
                            <Input value={block.ctaLink || "#zayavka"} onChange={(e) => u({ ctaLink: e.target.value })} placeholder="#zayavka" data-testid="pricebento-ctalink-input" />
                        </div>
                    </div>
                    <ItemList
                        label="Позиції цін"
                        items={block.items || []}
                        onChange={(items) => u({ items })}
                        addDefault={EMPTY_ITEM.priceBento}
                        allowDuplicate
                        presets={PRICE_BENTO_PRESETS}
                        fields={[
                            { key: "title", label: "Назва послуги / роботи", lang: true },
                            { key: "price", label: "Ціна (наприклад від 650 грн)", lang: true },
                            { key: "badge", label: "Мітка (наприклад Популярно / Гарантія)", lang: true },
                            { key: "text", label: "Що входить у вартість", lang: true, textarea: true },
                            { key: "category", label: "Категорія", categoryPicker: true },
                            { key: "icon", label: "Іконка", iconPicker: true },
                            { key: "cardStyle", label: "Стиль окремої плитки", cardStylePicker: true },
                            { key: "featured", label: "Акцентне виділення картки", toggle: true },
                            { key: "link", label: "Посилання (за замовчуванням #zayavka)" },
                        ]}
                    />
                </div>
            );
        case "stats":
            return (
                <ItemList
                    label="Цифри"
                    items={block.items || []}
                    onChange={(items) => u({ items })}
                    addDefault={EMPTY_ITEM.stats}
                    fields={[{ key: "value", label: "Значення (наприклад 11)" }, { key: "label", label: "Підпис", lang: true }]}
                />
            );
        case "steps":
            return (
                <div className="space-y-4">
                    <LangField label="Заголовок" value={block.title || {}} onChange={(v) => u({ title: v })} />
                    <ItemList
                        label="Кроки"
                        items={block.items || []}
                        onChange={(items) => u({ items })}
                        addDefault={EMPTY_ITEM.steps}
                        fields={[{ key: "title", label: "Назва кроку", lang: true }, { key: "text", label: "Опис", lang: true, textarea: true }]}
                    />
                </div>
            );
        case "text":
            return (
                <div className="space-y-4">
                    <LangField label="Заголовок" value={block.title || {}} onChange={(v) => u({ title: v })} />
                    <LangField label="Текст" value={block.body || {}} onChange={(v) => u({ body: v })} rich />
                </div>
            );
        case "imageText":
            return (
                <div className="space-y-4">
                    <LangField label="Заголовок" value={block.title || {}} onChange={(v) => u({ title: v })} />
                    <LangField label="Текст" value={block.text || {}} onChange={(v) => u({ text: v })} rich />
                    <ImageField value={block.image || ""} onChange={(v) => u({ image: v })} />
                    <div className="space-y-1.5">
                        <Label>Розташування фото</Label>
                        <select
                            value={block.imageSide || "right"}
                            onChange={(e) => u({ imageSide: e.target.value })}
                            className="w-full rounded-xl border border-input bg-white px-4 py-2.5 text-[14px]"
                            data-testid="block-imageside-select"
                        >
                            <option value="right">Праворуч</option>
                            <option value="left">Ліворуч</option>
                        </select>
                    </div>
                </div>
            );
        case "list":
            return (
                <div className="space-y-4">
                    <LangField label="Заголовок" value={block.title || {}} onChange={(v) => u({ title: v })} />
                    <ItemList
                        label="Рядки (послуга — ціна)"
                        items={block.items || []}
                        onChange={(items) => u({ items })}
                        addDefault={EMPTY_ITEM.list}
                        fields={[{ key: "label", label: "Послуга", lang: true }, { key: "value", label: "Вартість", lang: true }]}
                    />
                </div>
            );
        case "links":
            return (
                <div className="space-y-4">
                    <LangField label="Заголовок" value={block.title || {}} onChange={(v) => u({ title: v })} />
                    <ItemList
                        label="Посилання"
                        items={block.items || []}
                        onChange={(items) => u({ items })}
                        addDefault={EMPTY_ITEM.links}
                        fields={[{ key: "label", label: "Назва", lang: true }, { key: "link", label: "Посилання (URL)" }]}
                    />
                </div>
            );
        case "reviews":
            return (
                <div className="space-y-4">
                    <LangField label="Заголовок" value={block.title || {}} onChange={(v) => u({ title: v })} />
                    <ItemList
                        label="Відгуки"
                        items={block.items || []}
                        onChange={(items) => u({ items })}
                        addDefault={EMPTY_ITEM.reviews}
                        fields={[
                            { key: "name", label: "Ім'я клієнта" },
                            { key: "meta", label: "Деталі (район, техніка)" },
                            { key: "text", label: "Текст відгуку", lang: true, textarea: true },
                            { key: "rating", label: "Оцінка (1–5)", number: true },
                        ]}
                    />
                    <p className="text-[13px] text-muted-foreground">Порожній список — блок не показується на сайті. Додайте реальні відгуки клієнтів.</p>
                </div>
            );
        case "map":
            return (
                <div className="space-y-4">
                    <LangField label="Заголовок" value={block.title || {}} onChange={(v) => u({ title: v })} />
                    <ItemList
                        label="Мітки на карті"
                        items={block.markers || []}
                        onChange={(markers) => u({ markers })}
                        addDefault={EMPTY_ITEM.map}
                        fields={[
                            { key: "label", label: "Назва району", lang: true },
                            { key: "link", label: "Посилання на сторінку" },
                            { key: "lat", label: "Широта (lat)", number: true },
                            { key: "lng", label: "Довгота (lng)", number: true },
                        ]}
                    />
                </div>
            );
        case "faq":
            return (
                <div className="space-y-4">
                    <LangField label="Заголовок" value={block.title || {}} onChange={(v) => u({ title: v })} />
                    <ItemList
                        label="Питання"
                        items={block.items || []}
                        onChange={(items) => u({ items })}
                        addDefault={EMPTY_ITEM.faq}
                        fields={[{ key: "q", label: "Питання", lang: true }, { key: "a", label: "Відповідь", lang: true, rich: true }]}
                    />
                </div>
            );
        case "form":
        case "reviewForm":
            return (
                <div className="space-y-4">
                    <LangField label="Заголовок форми" value={block.title || {}} onChange={(v) => u({ title: v })} />
                    <LangField label="Підпис" value={block.text || {}} onChange={(v) => u({ text: v })} textarea />
                </div>
            );
        case "discount":
            return (
                <p className="text-[13px] text-muted-foreground">
                    Інтерактивна кнопка-гра «Твоя знижка»: анімація вибуху, скринька та записка зі знижкою 4–10%. Налаштувань немає — блок можна лише переміщувати або видалити.
                </p>
            );
        case "contacts":
            return (
                <div className="space-y-4">
                    <LangField label="Заголовок" value={block.title || {}} onChange={(v) => u({ title: v })} />
                    <p className="text-[13px] text-muted-foreground">Телефони, адресу та години роботи редагуйте в розділі «Налаштування».</p>
                </div>
            );
        default:
            return null;
    }
}

export default function PageEditor() {
    const { id } = useParams();
    const navigate = useNavigate();
    const qc = useQueryClient();
    const [page, setPage] = useState(null);
    const [addType, setAddType] = useState("text");

    const { data } = useQuery({
        queryKey: ["admin-page", id],
        queryFn: async () => (await api.get(`/admin/pages/${id}`)).data,
    });

    useEffect(() => {
        if (data && page === null) setPage(data);
    }, [data, page]);

    const save = useMutation({
        mutationFn: () => api.put(`/admin/pages/${id}`, page),
        onSuccess: () => {
            toast.success("Зміни збережено");
            qc.invalidateQueries({ queryKey: ["admin-page", id] });
            qc.invalidateQueries({ queryKey: ["admin-pages"] });
            qc.invalidateQueries({ queryKey: ["pages"] });
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const removePage = useMutation({
        mutationFn: () => api.delete(`/admin/pages/${id}`),
        onSuccess: () => {
            toast.success("Сторінку видалено");
            navigate("/admin/pages");
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    if (!page) return <div className="p-8 text-muted-foreground">Завантаження…</div>;

    const set = (patch) => setPage((p) => ({ ...p, ...patch }));
    const updateBlock = (idx, patch) =>
        set({ blocks: page.blocks.map((b, i) => (i === idx ? { ...b, ...patch } : b)) });
    const moveBlock = (idx, d) => {
        const next = [...page.blocks];
        [next[idx], next[idx + d]] = [next[idx + d], next[idx]];
        set({ blocks: next });
    };

    return (
        <div className="mx-auto max-w-3xl" data-testid="page-editor">
            <div className="admin-subbar -mx-5 flex flex-wrap items-center justify-between gap-4 px-5 py-3 md:-mx-8 md:px-8">
                <div>
                    <Link to="/admin/pages" className="inline-flex items-center gap-2 text-[13px] font-semibold text-muted-foreground hover:text-accent" data-testid="editor-back-link">
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        До списку сторінок
                    </Link>
                    <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight">/{page.slug}</h1>
                </div>
                <button
                    onClick={() => save.mutate()}
                    disabled={save.isPending}
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
                    data-testid="editor-save-button"
                >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    {save.isPending ? "Зберігаємо…" : "Зберегти"}
                </button>
            </div>

            <div className="mt-6 space-y-5">
                <div className="space-y-4 admin-card p-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label>URL (slug)</Label>
                            <Input value={page.slug} onChange={(e) => set({ slug: e.target.value })} data-testid="editor-slug-input" />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Порядок у меню</Label>
                            <Input type="number" value={page.order ?? 0} onChange={(e) => set({ order: Number(e.target.value) })} data-testid="editor-order-input" />
                        </div>
                    </div>
                    <LangField label="Заголовок сторінки" value={page.title || {}} onChange={(v) => set({ title: v })} />
                    <LangField label="Назва в меню" value={page.navLabel || {}} onChange={(v) => set({ navLabel: v })} />
                    <div className="flex gap-8">
                        <label className="flex items-center gap-2 text-[14px]">
                            <Switch checked={page.inNav} onCheckedChange={(v) => set({ inNav: v })} data-testid="editor-innav-switch" />
                            Показувати в меню
                        </label>
                        <label className="flex items-center gap-2 text-[14px]">
                            <Switch checked={page.published} onCheckedChange={(v) => set({ published: v })} data-testid="editor-published-switch" />
                            Опубліковано
                        </label>
                    </div>
                </div>

                <SeoEditor seo={page.seo || {}} onChange={(v) => set({ seo: v })} />

                {(page.blocks || []).map((block, idx) => (
                    <div key={block.id || idx} className="admin-card p-5" data-testid={`block-card-${block.type}-${idx}`}>
                        <div className="flex items-center justify-between">
                            <p className="text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
                                {BLOCK_TYPES[block.type] || block.type}
                            </p>
                            <div className="flex gap-1">
                                <button type="button" onClick={() => moveBlock(idx, -1)} disabled={idx === 0} className="flex h-8 w-8 items-center justify-center rounded-full border border-border disabled:opacity-30" aria-label="Вгору" data-testid={`block-up-${idx}`}>
                                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <button type="button" onClick={() => moveBlock(idx, 1)} disabled={idx === page.blocks.length - 1} className="flex h-8 w-8 items-center justify-center rounded-full border border-border disabled:opacity-30" aria-label="Вниз" data-testid={`block-down-${idx}`}>
                                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <button type="button" onClick={() => set({ blocks: page.blocks.filter((_, i) => i !== idx) })} className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-red-500" aria-label="Видалити блок" data-testid={`block-remove-${idx}`}>
                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                            </div>
                        </div>
                        <div className="mt-4">
                            <BlockBody block={block} update={(patch) => updateBlock(idx, patch)} />
                        </div>
                    </div>
                ))}

                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-border bg-white p-5">
                    <Label>Додати блок:</Label>
                    <select
                        value={addType}
                        onChange={(e) => setAddType(e.target.value)}
                        className="rounded-xl border border-input bg-white px-4 py-2.5 text-[14px]"
                        data-testid="add-block-type-select"
                    >
                        {Object.entries(BLOCK_TYPES).map(([k, v]) => (
                            <option key={k} value={k}>
                                {v}
                            </option>
                        ))}
                    </select>
                    <button
                        onClick={() => set({ blocks: [...(page.blocks || []), { id: crypto.randomUUID(), type: addType }] })}
                        className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[14px] font-semibold transition-colors hover:border-accent hover:text-accent"
                        data-testid="add-block-button"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Додати
                    </button>
                </div>

                <button
                    onClick={() => removePage.mutate()}
                    className="text-[13px] font-semibold text-red-500 hover:underline"
                    data-testid="editor-delete-page-button"
                >
                    Видалити сторінку назавжди
                </button>
            </div>
        </div>
    );
}