import { useContext, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowLeft, ArrowUp, BookmarkPlus, CheckCircle2, Copy, Eye, GripVertical, Layers, LayoutGrid, Plus, Save, Settings2, SlidersHorizontal, Sparkles, Trash2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";
import { useSettings } from "@/hooks/useSiteData";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
    EditorLangContext,
    ACCENT_COLOR_PRESETS,
    CARD_STYLE_OVERRIDES,
    CUSTOM_ICON_ANIMATIONS,
    ImageField,
    LangField,
    PRICE_BLOCK_STYLES,
    ServiceCategoryPicker,
    ServiceIconPicker,
    SHADOW_STYLE_OPTIONS,
    TILE_BG_FIT_OPTIONS,
    TILE_SIZE_OPTIONS,
} from "@/admin/fields";
import FaqBlockEditor from "@/admin/FaqBlockEditor";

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
    faq_interactive: "FAQ (сортування по техніці + SEO JSON-LD)",
    form: "Форма заявки",
    contacts: "Контактні дані",
    warrantyCard: "Картка гарантії (окрема, з переливом)",
    warranty: "Блок гарантії (повний)",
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
        customIconUrl: "",
        customIconAnim: "pulse",
        bgImageUrl: "",
        bgImageFit: "cover",
        bgImageOpacity: 28,
        cardStyle: "auto",
        featured: false,
        isPromo: false,
        bgHue: -1,
        bgSaturation: 65,
        bgLightness: 95,
        link: "#zayavka",
        cardScale: 100,
        stretchX: 100,
        stretchY: 100,
        deformTopLeft: 24,
        deformTopRight: 24,
        deformBottomRight: 24,
        deformBottomLeft: 24,
        tiltDeg: 0,
        shadowStyle: "auto",
        shadowColor: "",
        shadowBlur: 32,
        shadowOffsetX: 0,
        shadowOffsetY: 14,
        shadowOpacity: 12,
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
            customIconUrl: "",
            customIconAnim: "pulse",
            bgImageUrl: "",
            bgImageFit: "cover",
            bgImageOpacity: 28,
            cardStyle: "glass",
            featured: true,
            isPromo: true,
            bgHue: 205,
            bgSaturation: 78,
            bgLightness: 94,
            link: "#zayavka",
            cardScale: 100,
            stretchX: 100,
            stretchY: 100,
            deformTopLeft: 28,
            deformTopRight: 20,
            deformBottomRight: 30,
            deformBottomLeft: 20,
            tiltDeg: 0,
            shadowStyle: "colored",
            shadowColor: "",
            shadowBlur: 36,
            shadowOffsetX: 0,
            shadowOffsetY: 16,
            shadowOpacity: 18,
        },
    },
    {
        label: "Заміна підшипників пральної",
        item: {
            title: { ua: "Заміна підшипників та сальника", ru: "Замена подшипников и сальника" },
            price: { ua: "від 1 100 грн", ru: "от 1 100 грн" },
            badge: { ua: "Барабан / Тиша", ru: "Барабан / Тишина" },
            text: {
                ua: "Усунення гулу та вібрації при віджимі, відновлення герметичності вузла.",
                ru: "Устранение гула и вибрации при отжиме, восстановление герметичности узла.",
            },
            category: "washer",
            icon: "washing",
            customIconUrl: "",
            customIconAnim: "wiggle",
            bgImageUrl: "",
            bgImageFit: "cover",
            bgImageOpacity: 28,
            cardStyle: "bento",
            featured: false,
            isPromo: false,
            bgHue: -1,
            bgSaturation: 65,
            bgLightness: 95,
            link: "#zayavka",
            cardScale: 100,
            stretchX: 100,
            stretchY: 100,
            deformTopLeft: 24,
            deformTopRight: 24,
            deformBottomRight: 24,
            deformBottomLeft: 24,
            tiltDeg: 0,
            shadowStyle: "soft",
            shadowColor: "",
            shadowBlur: 30,
            shadowOffsetX: 0,
            shadowOffsetY: 12,
            shadowOpacity: 12,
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
            customIconUrl: "",
            customIconAnim: "float",
            bgImageUrl: "",
            bgImageFit: "cover",
            bgImageOpacity: 28,
            cardStyle: "nordic",
            featured: false,
            isPromo: false,
            bgHue: -1,
            bgSaturation: 65,
            bgLightness: 95,
            link: "#zayavka",
            cardScale: 100,
            stretchX: 100,
            stretchY: 100,
            deformTopLeft: 18,
            deformTopRight: 18,
            deformBottomRight: 18,
            deformBottomLeft: 18,
            tiltDeg: 0,
            shadowStyle: "soft",
            shadowColor: "",
            shadowBlur: 24,
            shadowOffsetX: 0,
            shadowOffsetY: 8,
            shadowOpacity: 8,
        },
    },
];

function PriceBentoCustomizer({ block, update }) {
    const styleVariant = block.styleVariant || "bento";
    const tileSize = block.tileSize || "auto";
    const blockTileScale = block.blockTileScale ?? 100;
    const glassOpacity = block.glassOpacity ?? 72;
    const matteLevel = block.matteLevel ?? 55;
    const blurPx = block.blurPx ?? 16;
    const accentColor = block.accentColor || "#0A44CA";

    return (
        <div className="space-y-4 rounded-2xl border border-border/80 bg-[#F9F8F6] p-4" data-testid="pricebento-customizer">
            <div className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wide text-foreground">
                <SlidersHorizontal className="h-4 w-4 text-accent" aria-hidden="true" />
                Стиль блоку та загальна кастомізація плиток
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
                    <Label>Розмір плиток у сітці (режим)</Label>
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

            <div className="space-y-1.5">
                <div className="flex justify-between text-[12px]">
                    <Label>Повзунок загального розміру плиток</Label>
                    <span className="font-semibold text-accent">{blockTileScale}%</span>
                </div>
                <input
                    type="range"
                    min={80}
                    max={120}
                    value={blockTileScale}
                    onChange={(e) => update({ blockTileScale: Number(e.target.value) })}
                    className="w-full accent-[var(--accent)]"
                    data-testid="pricebento-block-scale-range"
                />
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

function IndividualTileStudio({ item, index, onPatch }) {
    const [open, setOpen] = useState(false);
    const bgHue = item.bgHue ?? -1;
    const bgSaturation = item.bgSaturation ?? 65;
    const bgLightness = item.bgLightness ?? 95;

    const resetShape = () =>
        onPatch({
            bgImageUrl: "",
            bgImageFit: "cover",
            bgImageOpacity: 28,
            bgHue: -1,
            bgSaturation: 65,
            bgLightness: 95,
            cardScale: 100,
            stretchX: 100,
            stretchY: 100,
            deformTopLeft: 24,
            deformTopRight: 24,
            deformBottomRight: 24,
            deformBottomLeft: 24,
            tiltDeg: 0,
            shadowStyle: "auto",
            shadowColor: "",
            shadowBlur: 32,
            shadowOffsetX: 0,
            shadowOffsetY: 14,
            shadowOpacity: 12,
        });

    return (
        <div className="rounded-xl border border-border/80 bg-white p-3.5" data-testid={`tile-studio-${index}`}>
            <div className="flex items-center justify-between gap-2">
                <button
                    type="button"
                    onClick={() => setOpen((o) => !o)}
                    className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-accent hover:underline"
                    data-testid={`tile-studio-toggle-${index}`}
                >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    {open
                        ? "Сховати бекграунд-картинку, колір, розмір, форму та тінь"
                        : "Бекграунд-картинка/анімація, колір фону, розмір, форма та тінь"}
                </button>
                {open ? (
                    <button
                        type="button"
                        onClick={resetShape}
                        className="text-[11.5px] font-medium text-muted-foreground hover:text-foreground"
                        data-testid={`tile-studio-reset-${index}`}
                    >
                        Скинути
                    </button>
                ) : null}
            </div>

            {open ? (
                <div className="mt-4 space-y-4 border-t border-border/60 pt-4">
                    <div className="space-y-3 rounded-xl bg-[#F9F8F6] p-3">
                        <ImageField
                            label="Картинка або анімація на бекграунд плитки (GIF/WEBP/PNG/JPG)"
                            value={item.bgImageUrl || ""}
                            onChange={(v) => onPatch({ bgImageUrl: v })}
                        />
                        {item.bgImageUrl ? (
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="space-y-1">
                                    <Label className="text-[11.5px]">Режим бекграунд-картинки</Label>
                                    <select
                                        value={item.bgImageFit || "cover"}
                                        onChange={(e) => onPatch({ bgImageFit: e.target.value })}
                                        className="w-full rounded-lg border border-input bg-white px-2.5 py-1.5 text-[12.5px]"
                                        data-testid={`tile-bg-fit-${index}`}
                                    >
                                        {TILE_BG_FIT_OPTIONS.map((ft) => (
                                            <option key={ft.id} value={ft.id}>
                                                {ft.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex justify-between text-[11.5px]">
                                        <Label>Видимість бекграунд-картинки</Label>
                                        <span className="font-semibold">{item.bgImageOpacity ?? 28}%</span>
                                    </div>
                                    <input
                                        type="range"
                                        min={5}
                                        max={100}
                                        value={item.bgImageOpacity ?? 28}
                                        onChange={(e) => onPatch({ bgImageOpacity: Number(e.target.value) })}
                                        className="w-full accent-[var(--accent)]"
                                        data-testid={`tile-bg-opacity-${index}`}
                                    />
                                </div>
                            </div>
                        ) : null}
                    </div>

                    <div className="space-y-2 rounded-xl bg-[#F9F8F6] p-3">
                        <div className="flex items-center justify-between gap-2">
                            <Label className="text-[11.5px] font-semibold">Колір бекграунду плитки (повзунок відтінку)</Label>
                            <div className="flex items-center gap-2">
                                {bgHue >= 0 ? (
                                    <>
                                        <span
                                            className="h-4 w-4 rounded-full border border-black/15"
                                            style={{ backgroundColor: `hsl(${bgHue}, ${bgSaturation}%, ${bgLightness}%)` }}
                                        />
                                        <span className="text-[11px] font-semibold">{bgHue}°</span>
                                        <button
                                            type="button"
                                            onClick={() => onPatch({ bgHue: -1 })}
                                            className="text-[11px] text-accent hover:underline"
                                        >
                                            Авто
                                        </button>
                                    </>
                                ) : (
                                    <span className="text-[11px] text-muted-foreground">Авто (посуньте повзунок)</span>
                                )}
                            </div>
                        </div>
                        <input
                            type="range"
                            min={0}
                            max={360}
                            value={bgHue >= 0 ? bgHue : 210}
                            onChange={(e) => onPatch({ bgHue: Number(e.target.value) })}
                            className="h-2.5 w-full cursor-pointer appearance-none rounded-full"
                            style={{
                                background:
                                    "linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)",
                            }}
                            data-testid={`tile-bg-hue-${index}`}
                        />
                        {bgHue >= 0 ? (
                            <div className="grid gap-3 pt-1 sm:grid-cols-2">
                                <div className="space-y-1">
                                    <span className="flex justify-between text-[11px] text-muted-foreground">
                                        <span>Насиченість фону</span>
                                        <span>{bgSaturation}%</span>
                                    </span>
                                    <input
                                        type="range"
                                        min={10}
                                        max={100}
                                        value={bgSaturation}
                                        onChange={(e) => onPatch({ bgSaturation: Number(e.target.value) })}
                                        className="w-full accent-[var(--accent)]"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <span className="flex justify-between text-[11px] text-muted-foreground">
                                        <span>Світлість фону</span>
                                        <span>{bgLightness}%</span>
                                    </span>
                                    <input
                                        type="range"
                                        min={45}
                                        max={98}
                                        value={bgLightness}
                                        onChange={(e) => onPatch({ bgLightness: Number(e.target.value) })}
                                        className="w-full accent-[var(--accent)]"
                                    />
                                </div>
                            </div>
                        ) : null}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                        <div className="space-y-1">
                            <div className="flex justify-between text-[11.5px]">
                                <Label>Розмір плитки</Label>
                                <span className="font-semibold">{item.cardScale ?? 100}%</span>
                            </div>
                            <input
                                type="range"
                                min={75}
                                max={130}
                                value={item.cardScale ?? 100}
                                onChange={(e) => onPatch({ cardScale: Number(e.target.value) })}
                                className="w-full accent-[var(--accent)]"
                                data-testid={`tile-scale-range-${index}`}
                            />
                        </div>

                        <div className="space-y-1">
                            <div className="flex justify-between text-[11.5px]">
                                <Label>Розтяг по ширині (X)</Label>
                                <span className="font-semibold">{item.stretchX ?? 100}%</span>
                            </div>
                            <input
                                type="range"
                                min={85}
                                max={115}
                                value={item.stretchX ?? 100}
                                onChange={(e) => onPatch({ stretchX: Number(e.target.value) })}
                                className="w-full accent-[var(--accent)]"
                                data-testid={`tile-stretch-x-${index}`}
                            />
                        </div>

                        <div className="space-y-1">
                            <div className="flex justify-between text-[11.5px]">
                                <Label>Розтяг по висоті (Y)</Label>
                                <span className="font-semibold">{item.stretchY ?? 100}%</span>
                            </div>
                            <input
                                type="range"
                                min={85}
                                max={125}
                                value={item.stretchY ?? 100}
                                onChange={(e) => onPatch({ stretchY: Number(e.target.value) })}
                                className="w-full accent-[var(--accent)]"
                                data-testid={`tile-stretch-y-${index}`}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-[11.5px]">Деформація кутів та нахил (органічна або геометрія)</Label>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                            <div className="space-y-1">
                                <span className="flex justify-between text-[11px] text-muted-foreground">
                                    <span>Верх-Л</span>
                                    <span>{item.deformTopLeft ?? 24}</span>
                                </span>
                                <input
                                    type="range"
                                    min={4}
                                    max={72}
                                    value={item.deformTopLeft ?? 24}
                                    onChange={(e) => onPatch({ deformTopLeft: Number(e.target.value) })}
                                    className="w-full accent-[var(--accent)]"
                                />
                            </div>
                            <div className="space-y-1">
                                <span className="flex justify-between text-[11px] text-muted-foreground">
                                    <span>Верх-П</span>
                                    <span>{item.deformTopRight ?? 24}</span>
                                </span>
                                <input
                                    type="range"
                                    min={4}
                                    max={72}
                                    value={item.deformTopRight ?? 24}
                                    onChange={(e) => onPatch({ deformTopRight: Number(e.target.value) })}
                                    className="w-full accent-[var(--accent)]"
                                />
                            </div>
                            <div className="space-y-1">
                                <span className="flex justify-between text-[11px] text-muted-foreground">
                                    <span>Низ-П</span>
                                    <span>{item.deformBottomRight ?? 24}</span>
                                </span>
                                <input
                                    type="range"
                                    min={4}
                                    max={72}
                                    value={item.deformBottomRight ?? 24}
                                    onChange={(e) => onPatch({ deformBottomRight: Number(e.target.value) })}
                                    className="w-full accent-[var(--accent)]"
                                />
                            </div>
                            <div className="space-y-1">
                                <span className="flex justify-between text-[11px] text-muted-foreground">
                                    <span>Низ-Л</span>
                                    <span>{item.deformBottomLeft ?? 24}</span>
                                </span>
                                <input
                                    type="range"
                                    min={4}
                                    max={72}
                                    value={item.deformBottomLeft ?? 24}
                                    onChange={(e) => onPatch({ deformBottomLeft: Number(e.target.value) })}
                                    className="w-full accent-[var(--accent)]"
                                />
                            </div>
                            <div className="space-y-1">
                                <span className="flex justify-between text-[11px] text-muted-foreground">
                                    <span>Нахил</span>
                                    <span>{item.tiltDeg ?? 0}°</span>
                                </span>
                                <input
                                    type="range"
                                    min={-6}
                                    max={6}
                                    value={item.tiltDeg ?? 0}
                                    onChange={(e) => onPatch({ tiltDeg: Number(e.target.value) })}
                                    className="w-full accent-[var(--accent)]"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2 border-t border-border/60 pt-3">
                        <Label className="text-[11.5px]">Налаштування тіні картки</Label>
                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1">
                                <Label className="text-[11px] text-muted-foreground">Тип тіні</Label>
                                <select
                                    value={item.shadowStyle || "auto"}
                                    onChange={(e) => onPatch({ shadowStyle: e.target.value })}
                                    className="w-full rounded-lg border border-input bg-white px-2.5 py-1.5 text-[12.5px]"
                                >
                                    <option value="auto">Авто (за стилем)</option>
                                    {SHADOW_STYLE_OPTIONS.map((sh) => (
                                        <option key={sh.id} value={sh.id}>
                                            {sh.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[11px] text-muted-foreground">Колір тіні (пусто = авто/акцент)</Label>
                                <div className="flex items-center gap-1.5">
                                    <input
                                        type="color"
                                        value={item.shadowColor || "#0A44CA"}
                                        onChange={(e) => onPatch({ shadowColor: e.target.value })}
                                        className="h-8 w-9 cursor-pointer rounded border border-border bg-white p-0.5"
                                    />
                                    <Input
                                        value={item.shadowColor || ""}
                                        onChange={(e) => onPatch({ shadowColor: e.target.value })}
                                        placeholder="Авто"
                                        className="h-8 text-[12px]"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <div className="flex justify-between text-[11px] text-muted-foreground">
                                    <span>Насиченість тіні</span>
                                    <span>{item.shadowOpacity ?? 12}%</span>
                                </div>
                                <input
                                    type="range"
                                    min={0}
                                    max={45}
                                    value={item.shadowOpacity ?? 12}
                                    onChange={(e) => onPatch({ shadowOpacity: Number(e.target.value) })}
                                    className="w-full accent-[var(--accent)]"
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1">
                                <div className="flex justify-between text-[11px] text-muted-foreground">
                                    <span>Розмиття тіні</span>
                                    <span>{item.shadowBlur ?? 32}px</span>
                                </div>
                                <input
                                    type="range"
                                    min={0}
                                    max={70}
                                    value={item.shadowBlur ?? 32}
                                    onChange={(e) => onPatch({ shadowBlur: Number(e.target.value) })}
                                    className="w-full accent-[var(--accent)]"
                                />
                            </div>

                            <div className="space-y-1">
                                <div className="flex justify-between text-[11px] text-muted-foreground">
                                    <span>Зсув по X</span>
                                    <span>{item.shadowOffsetX ?? 0}px</span>
                                </div>
                                <input
                                    type="range"
                                    min={-28}
                                    max={28}
                                    value={item.shadowOffsetX ?? 0}
                                    onChange={(e) => onPatch({ shadowOffsetX: Number(e.target.value) })}
                                    className="w-full accent-[var(--accent)]"
                                />
                            </div>

                            <div className="space-y-1">
                                <div className="flex justify-between text-[11px] text-muted-foreground">
                                    <span>Зсув по Y</span>
                                    <span>{item.shadowOffsetY ?? 14}px</span>
                                </div>
                                <input
                                    type="range"
                                    min={-20}
                                    max={36}
                                    value={item.shadowOffsetY ?? 14}
                                    onChange={(e) => onPatch({ shadowOffsetY: Number(e.target.value) })}
                                    className="w-full accent-[var(--accent)]"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
}

export function SeoEditor({ seo = {}, onChange }) {
    const langCtx = useContext(EditorLangContext);
    const [localTab, setLocalTab] = useState("ua");
    const tab = langCtx?.lang || localTab;
    const value = seo[tab] || {};
    const set = (k, v) => onChange({ ...seo, [tab]: { ...value, [k]: v } });
    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <Label className="text-[15px] font-semibold">SEO — title та description</Label>
                {!langCtx ? (
                    <div className="flex rounded-full border border-border p-0.5 text-[11px] font-semibold">
                        {["ua", "ru"].map((l) => (
                            <button
                                type="button"
                                key={l}
                                onClick={() => setLocalTab(l)}
                                className={`rounded-full px-2.5 py-0.5 ${tab === l ? "bg-accent text-white" : "text-muted-foreground"}`}
                                data-testid={`seo-lang-tab-${l}`}
                            >
                                {l.toUpperCase()}
                            </button>
                        ))}
                    </div>
                ) : (
                    <span className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{tab}</span>
                )}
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

function ItemList({ label, items = [], onChange, fields, addDefault = {}, allowDuplicate = false, presets = [], tileStudio = false }) {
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
                            #{i + 1} {item.isPromo ? "• АКЦІЯ (пульс)" : ""} {item.featured ? "• Виділена плитка" : ""}{" "}
                            {item.cardStyle && item.cardStyle !== "auto" ? `• ${item.cardStyle}` : ""}
                            {item.cardScale && item.cardScale !== 100 ? ` • ${item.cardScale}%` : ""}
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
                                label={f.label || "Зображення"}
                                value={item[f.key] || ""}
                                onChange={(v) => onChange(items.map((it, j) => (j === i ? { ...it, [f.key]: v } : it)))}
                            />
                        ) : f.iconPicker ? (
                            <ServiceIconPicker
                                key={f.key}
                                value={item[f.key] || "snowflake"}
                                onChange={(v) => onChange(items.map((it, j) => (j === i ? { ...it, [f.key]: v } : it)))}
                            />
                        ) : f.customIconAnimPicker ? (
                            <div key={f.key} className="space-y-1.5">
                                <Label>{f.label}</Label>
                                <select
                                    value={item[f.key] || "pulse"}
                                    onChange={(e) => onChange(items.map((it, j) => (j === i ? { ...it, [f.key]: e.target.value } : it)))}
                                    className="w-full rounded-xl border border-input bg-white px-4 py-2.5 text-[14px]"
                                    data-testid={`custom-icon-anim-${i}`}
                                >
                                    {CUSTOM_ICON_ANIMATIONS.map((an) => (
                                        <option key={an.id} value={an.id}>
                                            {an.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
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
                    {tileStudio ? (
                        <IndividualTileStudio
                            item={item}
                            index={i}
                            onPatch={(patch) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)))}
                        />
                    ) : null}
                </div>
            ))}
        </div>
    );
}

function HeroVideoField({ value, poster, onChange }) {
    const [uploading, setUploading] = useState(false);
    const [libraryOpen, setLibraryOpen] = useState(false);

    const { data: mediaList = [], refetch: refetchMedia } = useQuery({
        queryKey: ["admin-media"],
        queryFn: async () => (await api.get("/admin/media")).data,
        enabled: libraryOpen,
    });

    const videoItems = Array.isArray(mediaList)
        ? mediaList.filter((m) => {
              const name = (m?.original_filename || "").toLowerCase();
              const ct = (m?.content_type || "").toLowerCase();
              return name.endsWith(".mp4") || name.endsWith(".webm") || ct.startsWith("video/");
          })
        : [];

    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const fd = new FormData();
            fd.append("file", file);
            const { data } = await api.post("/admin/upload", fd);
            if (data?.url) {
                onChange(data.url);
                toast.success("Відео завантажено");
                if (libraryOpen) refetchMedia();
            }
        } catch (err) {
            toast.error(apiErrorText(err));
        } finally {
            setUploading(false);
            e.target.value = "";
        }
    };

    return (
        <div className="space-y-2 rounded-2xl border border-indigo-200/70 bg-indigo-500/[0.03] p-3.5 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <Label className="text-[13px] font-semibold">Відео для Hero-блоку (MP4 / WebM, до 35 МБ)</Label>
                <span className="text-[11px] text-muted-foreground">
                    Для високого PageSpeed вкажіть також обкладинку (poster) вище
                </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <Input
                    value={value || ""}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="URL відео (/api/media/file/... або https://...mp4)"
                    className="min-w-[220px] flex-1 bg-background"
                    data-testid="hero-video-url-input"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-input bg-background px-3.5 py-2 text-[12.5px] font-semibold hover:border-indigo-400 hover:text-indigo-600">
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uploading ? "Завантаження…" : "Завантажити відео"}</span>
                    <input
                        type="file"
                        accept="video/mp4,video/webm,.mp4,.webm"
                        className="hidden"
                        disabled={uploading}
                        onChange={handleFileUpload}
                        data-testid="hero-video-file-input"
                    />
                </label>
                <button
                    type="button"
                    onClick={() => setLibraryOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-input bg-background px-3.5 py-2 text-[12.5px] font-semibold hover:border-indigo-400 hover:text-indigo-600"
                    data-testid="hero-video-library-toggle"
                >
                    З бібліотеки
                </button>
                {value ? (
                    <button
                        type="button"
                        onClick={() => onChange("")}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-2 text-[12px] font-semibold text-rose-600 hover:bg-rose-50"
                        data-testid="hero-video-clear-button"
                    >
                        Очистити
                    </button>
                ) : null}
            </div>

            {libraryOpen ? (
                <div className="rounded-xl border border-border bg-background p-3 space-y-2">
                    <p className="text-[12px] font-semibold text-muted-foreground">
                        Завантажені відео у медіабібліотеці ({videoItems.length})
                    </p>
                    {videoItems.length === 0 ? (
                        <p className="text-[12px] text-muted-foreground">Відеофайлів поки немає — завантажте MP4 або WebM кнопкою вище.</p>
                    ) : (
                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {videoItems.map((item) => {
                                const url = `/api/media/file/${item.id}`;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => {
                                            onChange(url);
                                            setLibraryOpen(false);
                                        }}
                                        className="flex flex-col items-start gap-1 rounded-xl border border-border p-2.5 text-left text-[12px] hover:border-indigo-500 hover:bg-indigo-500/5"
                                    >
                                        <span className="line-clamp-1 font-semibold">{item.original_filename || item.id}</span>
                                        <span className="text-[11px] text-muted-foreground">
                                            {item.size ? `${(item.size / (1024 * 1024)).toFixed(1)} МБ` : "Відео"}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            ) : null}

            {value ? (
                <div className="overflow-hidden rounded-xl border border-border bg-black/90">
                    <video
                        src={value}
                        poster={poster || undefined}
                        controls
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        className="max-h-56 w-full object-cover"
                    />
                </div>
            ) : null}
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
                    <ImageField label="Зображення / обкладинка відео (poster)" value={block.image || ""} onChange={(v) => u({ image: v })} />
                    <LangField
                        label="Alt-текст зображення (SEO)"
                        value={block.imageAlt || {}}
                        onChange={(v) => u({ imageAlt: v })}
                    />
                    <HeroVideoField
                        value={block.video || ""}
                        poster={block.image || ""}
                        onChange={(v) => u({ video: v })}
                    />
                    <LangField
                        label="Alt / опис відео (SEO та доступність)"
                        value={block.videoAlt || {}}
                        onChange={(v) => u({ videoAlt: v })}
                    />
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
                        tileStudio
                        presets={PRICE_BENTO_PRESETS}
                        fields={[
                            { key: "title", label: "Назва послуги / роботи", lang: true },
                            { key: "price", label: "Ціна (наприклад від 650 грн)", lang: true },
                            { key: "badge", label: "Мітка (наприклад Популярно / Гарантія)", lang: true },
                            { key: "text", label: "Що входить у вартість", lang: true, textarea: true },
                            { key: "category", label: "Категорія", categoryPicker: true },
                            { key: "icon", label: "Іконка", iconPicker: true },
                            { key: "customIconUrl", label: "Власна іконка плитки (статична або GIF/WEBP анімація)", image: true },
                            { key: "customIconAnim", label: "Анімація власної іконки", customIconAnimPicker: true },
                            { key: "cardStyle", label: "Стиль окремої плитки", cardStylePicker: true },
                            { key: "isPromo", label: "Акція (плитка пульсуючи змінює колір)", toggle: true },
                            { key: "featured", label: "Акцентне виділення картки", toggle: true },
                            { key: "link", label: "Посилання кнопки (за замовчуванням #zayavka)" },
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
        case "faq_interactive":
            return (
                <FaqBlockEditor
                    block={block}
                    onChange={(nextBlock) => u(nextBlock)}
                />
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
        case "warrantyCard":
            return (
                <div className="space-y-4">
                    <LangField label="Бейдж (напр. Офіційний сертифікат)" value={block.badge || {}} onChange={(v) => u({ badge: v })} />
                    <LangField label="Заголовок картки" value={block.title || {}} onChange={(v) => u({ title: v })} />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <LangField label="Термін гарантії (напр. до 12 міс.)" value={block.term || {}} onChange={(v) => u({ term: v })} />
                        <div className="space-y-1.5">
                            <Label>Код сертифіката</Label>
                            <Input value={block.code || "EM-WARRANTY-2026"} onChange={(e) => u({ code: e.target.value })} placeholder="EM-FR-2026" />
                        </div>
                    </div>
                    <LangField label="Що покриває гарантія" value={block.parts || {}} onChange={(v) => u({ parts: v })} textarea />
                    <LangField label="Примітка знизу" value={block.note || {}} onChange={(v) => u({ note: v })} />
                </div>
            );
        case "warranty":
            return (
                <div className="space-y-4">
                    <LangField label="Заголовок блоку" value={block.title || {}} onChange={(v) => u({ title: v })} />
                    <LangField label="Підзаголовок" value={block.subtitle || {}} onChange={(v) => u({ subtitle: v })} textarea />
                    <p className="text-[13px] text-muted-foreground">
                        Повний блок гарантії з перемикачем техніки (Холодильники, Пральні, Кондиціонери, Посудомийні) та 3D-карткою.
                    </p>
                </div>
            );
        default:
            return null;
    }
}

const BLOCK_TEMPLATES_STORAGE_KEY = "em_block_templates_v1";

function readBlockTemplates() {
    try {
        const raw = window.localStorage.getItem(BLOCK_TEMPLATES_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeBlockTemplates(list) {
    try {
        window.localStorage.setItem(BLOCK_TEMPLATES_STORAGE_KEY, JSON.stringify(list));
    } catch {
        // ignore storage errors
    }
}

function cloneBlocksWithFreshIds(blocks = []) {
    if (!Array.isArray(blocks)) return [];
    return blocks.map((b) => {
        const cloned =
            typeof structuredClone === "function"
                ? structuredClone(b)
                : JSON.parse(JSON.stringify(b || {}));
        return {
            ...cloned,
            id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `blk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        };
    });
}


export default function PageEditor() {
    const { id } = useParams();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const qc = useQueryClient();
    const originCategory = location.state?.fromCategory || searchParams.get("cat") || "";
    const [page, setPage] = useState(null);
    const [addType, setAddType] = useState("text");
    const [editorLang, setEditorLang] = useState("ua");
    const [activeBlock, setActiveBlock] = useState(0);
    const [paramsOpen, setParamsOpen] = useState(false);
    const [seoOpen, setSeoOpen] = useState(false);
    const [dragIdx, setDragIdx] = useState(null);
    const [dragOverIdx, setDragOverIdx] = useState(null);
    const [blockTemplates, setBlockTemplates] = useState(() => readBlockTemplates());
    const [selectedTemplateId, setSelectedTemplateId] = useState("");
    const [newTemplateName, setNewTemplateName] = useState("");
    const [templateApplyMode, setTemplateApplyMode] = useState("replace");
    const [activePreviewUrl, setActivePreviewUrl] = useState("");

    const { data } = useQuery({
        queryKey: ["admin-page", id],
        queryFn: async () => (await api.get(`/admin/pages/${id}`)).data,
    });

    const { data: adminSettingsForCats } = useQuery({
        queryKey: ["admin-settings"],
        queryFn: async () => (await api.get("/admin/settings")).data,
        staleTime: 30_000,
        retry: false,
    });

    useEffect(() => {
        if (data && page === null) {
            let fallbackCat = "";
            try {
                const raw = window.localStorage.getItem("em_page_cat_assignments_v1");
                const map = raw ? JSON.parse(raw) : {};
                fallbackCat = map[data.id] || map[data.slug] || map[id] || "";
            } catch {
                fallbackCat = "";
            }
            setPage({ ...data, category: data.category || fallbackCat || "" });
        }
    }, [data, page, id]);

    const save = useMutation({
        mutationFn: async (opts = {}) => {
            const nextCat = page?.category || "";
            const payload = { ...page, category: nextCat };
            try {
                const raw = window.localStorage.getItem("em_page_cat_assignments_v1");
                const map = raw ? JSON.parse(raw) : {};
                const keys = [payload.id, payload.slug, id].filter(Boolean);
                for (const k of keys) {
                    if (nextCat) map[k] = nextCat;
                    else delete map[k];
                }
                window.localStorage.setItem("em_page_cat_assignments_v1", JSON.stringify(map));
            } catch {
                // ignore storage errors
            }
            const res = await api.put(`/admin/pages/${id}`, payload);
            const serverPage =
                res?.data && typeof res.data === "object" && (Array.isArray(res.data.blocks) || res.data.slug)
                    ? res.data
                    : {};
            return {
                ...payload,
                ...serverPage,
                id: serverPage.id || payload.id || id,
                blocks: Array.isArray(serverPage.blocks) ? serverPage.blocks : Array.isArray(payload.blocks) ? payload.blocks : [],
                category: serverPage.category || nextCat,
            };
        },
        onSuccess: (savedPage, opts) => {
            setPage(savedPage);
            toast.success("Зміни збережено");
            qc.setQueryData(["admin-page", id], savedPage);
            qc.setQueryData(["admin-pages"], (prev) =>
                Array.isArray(prev)
                    ? prev.map((item) =>
                          item.id === savedPage.id || item.slug === savedPage.slug || item.id === id
                              ? { ...item, ...savedPage }
                              : item
                      )
                    : prev
            );
            if (savedPage.published) {
                setActivePreviewUrl("");
                toast.info("Тестову сторінку прев’ю автоматично видалено після публікації");
            }
            qc.invalidateQueries({ queryKey: ["admin-page", id] });
            qc.invalidateQueries({ queryKey: ["admin-pages"] });
            qc.invalidateQueries({ queryKey: ["pages"] });
            if (opts?.closeAfter) {
                const targetCat = originCategory || savedPage.category || "";
                const backHref =
                    targetCat && targetCat !== "all"
                        ? `/admin/pages?cat=${encodeURIComponent(targetCat)}`
                        : "/admin/pages";
                navigate(backHref);
            }
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const openTestPreview = useMutation({
        mutationFn: async ({ previewWin }) => {
            const payload = { ...page, category: page?.category || "" };
            const res = await api.post(`/admin/pages/${id}/preview`, payload);
            return { data: res.data, previewWin };
        },
        onSuccess: ({ data: prevData, previewWin }) => {
            const basePreviewUrl = prevData?.preview_url || (prevData?.preview_slug ? `/${prevData.preview_slug}` : "");
            const targetUrl =
                editorLang === "ru" && basePreviewUrl
                    ? `/ru${basePreviewUrl}`
                    : basePreviewUrl;
            setActivePreviewUrl(targetUrl);
            if (targetUrl) {
                if (previewWin && !previewWin.closed) {
                    previewWin.location.href = targetUrl;
                } else {
                    window.open(targetUrl, "_blank", "noopener,noreferrer");
                }
            } else if (previewWin && !previewWin.closed) {
                previewWin.close();
            }
            toast.success("Тестову сторінку прев’ю створено (видалиться після публікації матеріалу)");
        },
        onError: (e, vars) => {
            if (vars?.previewWin && !vars.previewWin.closed) {
                vars.previewWin.close();
            }
            toast.error(apiErrorText(e));
        },
    });

    const handleOpenTestPreview = () => {
        const previewWin = window.open("", "_blank");
        if (previewWin && previewWin.document) {
            previewWin.document.title = "Створення прев’ю…";
            previewWin.document.body.innerHTML =
                "<div style='font-family:system-ui,sans-serif;padding:40px;text-align:center;color:#334155'><h2>Створюємо тестову сторінку прев’ю…</h2><p>Зачекайте 1–2 секунди</p></div>";
        }
        openTestPreview.mutate({ previewWin });
    };

    const removePage = useMutation({
        mutationFn: () => api.delete(`/admin/pages/${id}`),
        onSuccess: () => {
            toast.success("Сторінку видалено");
            navigate("/admin/pages");
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const settings = useSettings();
    const pageCategories = (() => {
        const fromAdmin = adminSettingsForCats?.page_categories;
        if (Array.isArray(fromAdmin) && fromAdmin.length) return fromAdmin;
        if (Array.isArray(settings?.page_categories) && settings.page_categories.length) return settings.page_categories;
        try {
            const raw = window.localStorage.getItem("em_page_categories_v1");
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    })();

    if (!page) return <div className="p-8 text-muted-foreground">Завантаження…</div>;

    const set = (patch) => setPage((p) => ({ ...p, ...patch }));
    const updateBlock = (idx, patch) =>
        set({ blocks: page.blocks.map((b, i) => (i === idx ? { ...b, ...patch } : b)) });
    const moveBlock = (idx, d) => {
        const next = [...page.blocks];
        [next[idx], next[idx + d]] = [next[idx + d], next[idx]];
        set({ blocks: next });
    };

    const reorderBlocks = (fromIndex, toIndex) => {
        const list = page?.blocks || [];
        if (
            fromIndex === null ||
            toIndex === null ||
            fromIndex === toIndex ||
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= list.length ||
            toIndex >= list.length
        ) {
            return;
        }
        const next = [...list];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        set({ blocks: next });
        setActiveBlock(toIndex);
    };

    const handleSaveSequenceTemplate = () => {
        const currentBlocks = page?.blocks || [];
        if (!currentBlocks.length) {
            toast.error("Додайте хоча б один блок перед збереженням шаблону");
            return;
        }
        const defaultTitle =
            newTemplateName.trim() ||
            `Шаблон: ${page?.title?.ua || page?.title?.ru || page?.slug || "Сторінка"} (${currentBlocks.length} бл.)`;
        const newTpl = {
            id: `tpl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
            name: defaultTitle,
            blockTypes: currentBlocks.map((b) => b.type),
            blocks: cloneBlocksWithFreshIds(currentBlocks),
            updatedAt: new Date().toISOString(),
        };
        const updated = [newTpl, ...blockTemplates];
        setBlockTemplates(updated);
        writeBlockTemplates(updated);
        setSelectedTemplateId(newTpl.id);
        setNewTemplateName("");
        toast.success(`Шаблон «${newTpl.name}» збережено`);
    };

    const handleApplySequenceTemplate = () => {
        const tpl = blockTemplates.find((t) => t.id === selectedTemplateId);
        if (!tpl || !Array.isArray(tpl.blocks) || !tpl.blocks.length) {
            toast.error("Оберіть шаблон послідовності блоків");
            return;
        }
        const cloned = cloneBlocksWithFreshIds(tpl.blocks);
        if (templateApplyMode === "append") {
            const existingBlocks = page?.blocks || [];
            const next = [...existingBlocks, ...cloned];
            set({ blocks: next });
            setActiveBlock(existingBlocks.length);
            toast.success(`Додано ${cloned.length} блоків із шаблону «${tpl.name}»`);
        } else {
            set({ blocks: cloned });
            setActiveBlock(0);
            toast.success(`Застосовано послідовність (${cloned.length} блоків) із шаблону «${tpl.name}»`);
        }
    };

    const handleDeleteSequenceTemplate = (tplId) => {
        const updated = blockTemplates.filter((t) => t.id !== tplId);
        setBlockTemplates(updated);
        writeBlockTemplates(updated);
        if (selectedTemplateId === tplId) {
            setSelectedTemplateId("");
        }
        toast.success("Шаблон видалено");
    };

    const blocks = page.blocks || [];
    const published = !!page.published;
    const inNav = !!page.inNav;
    const safeActive = Math.min(activeBlock, Math.max(0, blocks.length - 1));
    const current = blocks[safeActive];

    const blockPreview = (block) => {
        const t = block?.title?.ua || block?.title?.ru || block?.subtitle?.ua || block?.body?.ua || "";
        const plain = String(t).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        return plain.slice(0, 90) || BLOCK_TYPES[block?.type] || block?.type || "Блок";
    };

    return (
        <EditorLangContext.Provider value={{ lang: editorLang, setLang: setEditorLang }}>
        <div className="pb-16" data-testid="page-editor">
            {/* Sticky command bar */}
            <div className="admin-subbar sticky top-0 z-30 -mx-5 mb-5 border-b border-border/60 px-5 py-3 backdrop-blur-xl md:-mx-8 md:px-8">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                        <Link
                            to={
                                originCategory && originCategory !== "all"
                                    ? `/admin/pages?cat=${encodeURIComponent(originCategory)}`
                                    : "/admin/pages"
                            }
                            className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-muted-foreground transition-colors hover:text-accent"
                            data-testid="editor-back-link"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            {originCategory && originCategory !== "all"
                                ? `Назад до категорії${pageCategories.find((c) => c.id === originCategory)?.name ? ` «${pageCategories.find((c) => c.id === originCategory).name}»` : ""}`
                                : "Матеріали"}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                            <h1 className="truncate font-serif text-2xl font-medium tracking-tight md:text-3xl">
                                {page.title?.ua || page.title?.ru || page.slug}
                            </h1>
                            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                                /{page.slug === "home" ? "" : page.slug}
                            </span>
                            <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                    published
                                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                                        : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                                }`}
                            >
                                {published ? "live" : "draft"}
                            </span>
                            {activePreviewUrl && !published ? (
                                <a
                                    href={activePreviewUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="rounded-full border border-amber-300 bg-amber-500/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-800 hover:bg-amber-500/20 dark:text-amber-300"
                                    data-testid="editor-active-preview-badge"
                                >
                                    Тест-прев’ю активне ↗
                                </a>
                            ) : null}
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        {/* ONE global language switch */}
                        <div className="flex items-center rounded-full border border-border bg-white/80 p-1 shadow-sm dark:bg-white/5" data-testid="editor-lang-global">
                            {["ua", "ru"].map((l) => (
                                <button
                                    key={l}
                                    type="button"
                                    onClick={() => setEditorLang(l)}
                                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-wide transition-all ${
                                        editorLang === l
                                            ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    {l === "ua" ? "UA" : "RU"}
                                </button>
                            ))}
                        </div>
                        <button
                            type="button"
                            onClick={handleOpenTestPreview}
                            disabled={openTestPreview.isPending}
                            title="Створити тимчасову тестову сторінку для перегляду (автоматично видалиться після публікації)"
                            className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-500/10 px-3.5 py-2 text-[12.5px] font-semibold text-amber-800 transition-colors hover:border-amber-400 hover:bg-amber-500/20 disabled:opacity-60 dark:border-amber-400/30 dark:text-amber-300"
                            data-testid="editor-test-preview-button"
                        >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{openTestPreview.isPending ? "Прев’ю…" : "Прев’ю"}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => save.mutate({ closeAfter: false })}
                            disabled={save.isPending}
                            className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-4 py-2.5 text-[13px] font-bold text-indigo-700 shadow-sm transition-all hover:border-indigo-400 hover:bg-indigo-50 disabled:opacity-60 dark:border-white/15 dark:bg-white/10 dark:text-indigo-300"
                            data-testid="editor-save-button"
                        >
                            <Save className="h-4 w-4" aria-hidden="true" />
                            <span>{save.isPending ? "Збереження…" : "Зберегти"}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => save.mutate({ closeAfter: true })}
                            disabled={save.isPending}
                            className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full px-5 py-2.5 text-[13.5px] font-bold text-white shadow-lg shadow-indigo-500/25 transition-transform hover:scale-[1.02] disabled:opacity-60"
                            style={{ background: "linear-gradient(135deg,#4f46e5,#7c3aed 50%,#db2777)" }}
                            data-testid="editor-save-close-button"
                        >
                            <CheckCircle2 className="relative h-4 w-4" aria-hidden="true" />
                            <span className="relative">{save.isPending ? "Збереження…" : "Зберегти та закрити"}</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-6xl space-y-4">
                {/* Compact params + SEO as collapsible tiles */}
                <div className="grid gap-3 md:grid-cols-2">
                    <button
                        type="button"
                        onClick={() => setParamsOpen((v) => !v)}
                        className="admin-card flex items-center justify-between gap-3 p-4 text-left transition-shadow hover:shadow-md"
                    >
                        <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600">
                                <Settings2 className="h-4 w-4" />
                            </span>
                            <div>
                                <p className="text-[13px] font-bold">Параметри сторінки</p>
                                <p className="text-[12px] text-muted-foreground">slug, меню, публікація, заголовки</p>
                            </div>
                        </div>
                        <span className="text-[12px] font-semibold text-accent">{paramsOpen ? "Згорнути" : "Відкрити"}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setSeoOpen((v) => !v)}
                        className="admin-card flex items-center justify-between gap-3 p-4 text-left transition-shadow hover:shadow-md"
                    >
                        <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                                <Sparkles className="h-4 w-4" />
                            </span>
                            <div>
                                <p className="text-[13px] font-bold">SEO</p>
                                <p className="text-[12px] text-muted-foreground">title і description</p>
                            </div>
                        </div>
                        <span className="text-[12px] font-semibold text-accent">{seoOpen ? "Згорнути" : "Відкрити"}</span>
                    </button>
                </div>

                {paramsOpen ? (
                    <section className="admin-card space-y-4 p-5">
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <Label>URL (slug)</Label>
                                <Input value={page.slug || ""} onChange={(e) => set({ slug: e.target.value })} data-testid="editor-slug-input" />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Категорія матеріалу</Label>
                                <select
                                    value={page.category || ""}
                                    onChange={(e) => set({ category: e.target.value })}
                                    className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-[14px]"
                                    data-testid="editor-category-select"
                                >
                                    <option value="">Без категорії</option>
                                    {pageCategories.map((c) => {
                                        const cid = typeof c === "string" ? c : c.id || c.slug || c.name;
                                        const cname = typeof c === "string" ? c : c.name || c.label || cid;
                                        return (
                                            <option key={cid} value={cid}>
                                                {cname}
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>
                            <div className="flex flex-wrap items-end gap-6 pb-1">
                                <label className="flex items-center gap-2 text-[13px]">
                                    <Switch checked={inNav} onCheckedChange={() => set({ inNav: !inNav })} data-testid="editor-innav-switch" />
                                    У меню
                                </label>
                                <label className="flex items-center gap-2 text-[13px]">
                                    <Switch checked={published} onCheckedChange={() => set({ published: !published })} data-testid="editor-published-switch" />
                                    Опубліковано
                                </label>
                            </div>
                        </div>
                        <LangField label="Заголовок сторінки" value={page.title || {}} onChange={(v) => set({ title: v })} />
                        <LangField label="Назва в меню" value={page.navLabel || {}} onChange={(v) => set({ navLabel: v })} />
                    </section>
                ) : null}

                {seoOpen ? (
                    <section className="admin-card p-5">
                        <SeoEditor seo={page.seo} onChange={(v) => set({ seo: v })} />
                    </section>
                ) : null}

                {/* Bento blocks overview */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-2">
                    <div className="flex items-center gap-2">
                        <LayoutGrid className="h-4 w-4 text-violet-500" />
                        <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                            Контент · {blocks.length} блоків
                        </h2>
                        <span className="text-[12px] text-muted-foreground">· мова: <strong className="text-foreground">{editorLang.toUpperCase()}</strong></span>
                    </div>
                    <span className="text-[11.5px] text-muted-foreground">
                        Перетягуйте картки мишкою або застосуйте готовий шаблон послідовності
                    </span>
                </div>

                {/* Шаблони послідовності блоків */}
                <section className="admin-card p-4 space-y-3" data-testid="block-sequence-templates-panel">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <Layers className="h-4 w-4 text-indigo-600" />
                            <h3 className="text-[13px] font-bold">Шаблони послідовності блоків</h3>
                            <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                                {blockTemplates.length} збережено
                            </span>
                        </div>
                        <span className="text-[11.5px] text-muted-foreground">
                            Зберігає точний порядок і тип блоків для швидкого застосування на інших матеріалах
                        </span>
                    </div>

                    <div className="grid gap-3 lg:grid-cols-2">
                        {/* Застосувати шаблон */}
                        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border/70 bg-muted/30 p-3">
                            <select
                                value={selectedTemplateId}
                                onChange={(e) => setSelectedTemplateId(e.target.value)}
                                className="min-w-[190px] flex-1 rounded-xl border border-input bg-background px-3 py-2 text-[12.5px]"
                                data-testid="apply-template-select"
                            >
                                <option value="">Оберіть шаблон послідовності…</option>
                                {blockTemplates.map((tpl) => (
                                    <option key={tpl.id} value={tpl.id}>
                                        {tpl.name} ({(tpl.blocks || []).length} блоків)
                                    </option>
                                ))}
                            </select>
                            <select
                                value={templateApplyMode}
                                onChange={(e) => setTemplateApplyMode(e.target.value)}
                                className="rounded-xl border border-input bg-background px-2.5 py-2 text-[12px]"
                                aria-label="Режим застосування шаблону"
                                data-testid="apply-template-mode-select"
                            >
                                <option value="replace">Замінити блоки</option>
                                <option value="append">Додати в кінець</option>
                            </select>
                            <button
                                type="button"
                                onClick={handleApplySequenceTemplate}
                                disabled={!selectedTemplateId}
                                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2 text-[12.5px] font-bold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-40"
                                data-testid="apply-template-button"
                            >
                                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Застосувати
                            </button>
                            {selectedTemplateId ? (
                                <button
                                    type="button"
                                    onClick={() => handleDeleteSequenceTemplate(selectedTemplateId)}
                                    title="Видалити обраний шаблон"
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-rose-200 bg-white text-rose-500 hover:bg-rose-50"
                                    data-testid="delete-template-button"
                                >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                            ) : null}
                        </div>

                        {/* Зберегти поточну послідовність як шаблон */}
                        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border/70 bg-muted/30 p-3">
                            <Input
                                value={newTemplateName}
                                onChange={(e) => setNewTemplateName(e.target.value)}
                                placeholder="Назва шаблону (напр. Сторінка району)"
                                className="min-w-[180px] flex-1 bg-background text-[12.5px]"
                                data-testid="save-template-name-input"
                            />
                            <button
                                type="button"
                                onClick={handleSaveSequenceTemplate}
                                className="inline-flex items-center gap-1.5 rounded-full border border-indigo-300 bg-white px-4 py-2 text-[12.5px] font-bold text-indigo-700 shadow-sm transition-colors hover:bg-indigo-50 dark:border-white/15 dark:bg-white/10 dark:text-indigo-200"
                                data-testid="save-template-button"
                            >
                                <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                                Зберегти шаблон
                            </button>
                        </div>
                    </div>
                </section>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" data-testid="blocks-bento-grid">
                    {blocks.map((block, idx) => {
                        const active = idx === safeActive;
                        const isDragging = dragIdx === idx;
                        const isDragOver = dragOverIdx === idx && dragIdx !== idx;
                        const span =
                            idx === 0 || block.type === "hero" || block.type === "priceBento"
                                ? "col-span-2 row-span-1"
                                : block.type === "text" && idx % 5 === 0
                                  ? "col-span-2"
                                  : "";
                        return (
                            <div
                                key={block.id || idx}
                                role="button"
                                tabIndex={0}
                                draggable
                                onDragStart={(e) => {
                                    setDragIdx(idx);
                                    setDragOverIdx(idx);
                                    try {
                                        e.dataTransfer.effectAllowed = "move";
                                        e.dataTransfer.setData("text/plain", String(idx));
                                    } catch {
                                        // ignore dataTransfer issues
                                    }
                                }}
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    try {
                                        e.dataTransfer.dropEffect = "move";
                                    } catch {
                                        // ignore
                                    }
                                    if (dragOverIdx !== idx) {
                                        setDragOverIdx(idx);
                                    }
                                }}
                                onDragEnter={(e) => {
                                    e.preventDefault();
                                    if (dragOverIdx !== idx) {
                                        setDragOverIdx(idx);
                                    }
                                }}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    let sourceIndex = dragIdx;
                                    if (sourceIndex === null) {
                                        try {
                                            const raw = e.dataTransfer.getData("text/plain");
                                            const parsed = Number.parseInt(raw, 10);
                                            if (!Number.isNaN(parsed)) sourceIndex = parsed;
                                        } catch {
                                            // ignore
                                        }
                                    }
                                    reorderBlocks(sourceIndex, idx);
                                    setDragIdx(null);
                                    setDragOverIdx(null);
                                }}
                                onDragEnd={() => {
                                    setDragIdx(null);
                                    setDragOverIdx(null);
                                }}
                                onClick={() => setActiveBlock(idx)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        setActiveBlock(idx);
                                    }
                                }}
                                className={`group relative flex min-h-[104px] cursor-grab flex-col overflow-hidden rounded-2xl border p-3.5 text-left transition-all active:cursor-grabbing ${span} ${
                                    isDragging
                                        ? "scale-[0.98] opacity-55 border-violet-500 shadow-lg"
                                        : isDragOver
                                          ? "border-2 border-dashed border-violet-600 bg-violet-500/10 ring-4 ring-violet-500/20 scale-[1.01]"
                                          : active
                                            ? "border-violet-400 bg-gradient-to-br from-violet-500/10 via-white to-fuchsia-500/5 shadow-md ring-2 ring-violet-400/30"
                                            : "border-border/70 bg-white/90 hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md dark:bg-white/[0.04]"
                                }`}
                                data-testid={`block-card-${block.type}-${idx}`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5">
                                        <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-bold ${active ? "bg-violet-600 text-white" : "bg-muted text-muted-foreground"}`}>
                                            {idx + 1}
                                        </span>
                                        <span
                                            title="Перетягніть блок мишкою, щоб змінити позицію"
                                            className="inline-flex h-7 w-6 items-center justify-center rounded-md text-muted-foreground/70 transition-colors group-hover:bg-violet-500/10 group-hover:text-violet-600"
                                        >
                                            <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
                                        </span>
                                    </div>
                                    <span className="truncate text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                        {block.type}
                                    </span>
                                </div>
                                <p className="mt-2 line-clamp-2 text-[13px] font-semibold leading-snug">
                                    {BLOCK_TYPES[block.type] || block.type}
                                </p>
                                <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
                                    {blockPreview(block)}
                                </p>
                            </div>
                        );
                    })}

                    {/* Add tile */}
                    <div className="col-span-2 flex min-h-[104px] flex-col justify-center gap-2 rounded-2xl border border-dashed border-violet-300/60 bg-violet-500/[0.03] p-3 sm:col-span-1">
                        <select
                            value={addType}
                            onChange={(e) => setAddType(e.target.value)}
                            className="w-full rounded-xl border border-input bg-background px-3 py-2 text-[12.5px]"
                            data-testid="add-block-type-select"
                        >
                            {Object.entries(BLOCK_TYPES).map(([k, v]) => (
                                <option key={k} value={k}>{v}</option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={() => {
                                const next = [...blocks, { id: crypto.randomUUID(), type: addType }];
                                set({ blocks: next });
                                setActiveBlock(next.length - 1);
                            }}
                            className="inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[12.5px] font-bold text-white"
                            style={{ background: "linear-gradient(135deg,#7c3aed,#db2777)" }}
                            data-testid="add-block-button"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            Додати
                        </button>
                    </div>
                </div>

                {/* Active block editor panel */}
                {current ? (
                    <section className="admin-card overflow-hidden" data-testid={`block-editor-panel-${safeActive}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-gradient-to-r from-violet-500/10 via-transparent to-fuchsia-500/5 px-4 py-3">
                            <div className="flex min-w-0 items-center gap-3">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-[12px] font-bold text-white">
                                    {safeActive + 1}
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate text-[14px] font-semibold">{BLOCK_TYPES[current.type] || current.type}</p>
                                    <p className="text-[11px] text-muted-foreground">Редагування блоку · мова {editorLang.toUpperCase()}</p>
                                </div>
                            </div>
                            <div className="flex shrink-0 gap-1">
                                <button type="button" onClick={() => { if (safeActive>0) { moveBlock(safeActive, -1); setActiveBlock(safeActive-1);} }} disabled={safeActive === 0} className="flex h-8 w-8 items-center justify-center rounded-full border border-border disabled:opacity-30" aria-label="Вгору" data-testid={`block-up-${safeActive}`}>
                                    <ArrowUp className="h-4 w-4" />
                                </button>
                                <button type="button" onClick={() => { if (safeActive < blocks.length-1) { moveBlock(safeActive, 1); setActiveBlock(safeActive+1);} }} disabled={safeActive >= blocks.length - 1} className="flex h-8 w-8 items-center justify-center rounded-full border border-border disabled:opacity-30" aria-label="Вниз" data-testid={`block-down-${safeActive}`}>
                                    <ArrowDown className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const next = blocks.filter((_, i) => i !== safeActive);
                                        set({ blocks: next });
                                        setActiveBlock((i) => Math.max(0, Math.min(i, next.length - 1)));
                                    }}
                                    className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-red-500"
                                    aria-label="Видалити блок"
                                    data-testid={`block-remove-${safeActive}`}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                        <div className="max-h-[min(70vh,720px)] overflow-y-auto p-5">
                            <BlockBody block={current} update={(patch) => updateBlock(safeActive, patch)} />
                        </div>
                    </section>
                ) : (
                    <div className="admin-card p-8 text-center text-[14px] text-muted-foreground">Оберіть блок у сітці або додайте новий</div>
                )}

                <button
                    onClick={() => {
                        if (window.confirm("Видалити сторінку назавжди?")) removePage.mutate();
                    }}
                    className="text-[13px] font-semibold text-red-500 hover:underline"
                    data-testid="editor-delete-page-button"
                >
                    Видалити сторінку назавжди
                </button>
            </div>
        </div>
        </EditorLangContext.Provider>
    );
}
