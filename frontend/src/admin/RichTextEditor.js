import { useEffect, useRef, useState } from "react";
import { EditorContent, mergeAttributes, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Color, FontFamily, FontSize, TextStyle } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import ImageExt from "@tiptap/extension-image";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import { TableKit } from "@tiptap/extension-table";
import { useQuery } from "@tanstack/react-query";
import {
    AlignCenter,
    AlignJustify,
    AlignLeft,
    AlignRight,
    Bold,
    Highlighter,
    ImagePlus,
    Italic,
    Link2,
    List,
    ListOrdered,
    Minus,
    Redo2,
    RemoveFormatting,
    Strikethrough,
    Subscript as SubIcon,
    Superscript as SupIcon,
    Table as TableIcon,
    Trash2,
    Underline,
    Undo2,
    X,
} from "lucide-react";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const CustomImage = ImageExt.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            align: { default: "center" },
            width: { default: "100" },
        };
    },
    renderHTML({ HTMLAttributes }) {
        const { align, width, ...rest } = HTMLAttributes;
        return [
            "img",
            mergeAttributes(rest, {
                class: `rt-img rt-img-${align || "center"}`,
                style: `width:${width || 100}%`,
            }),
        ];
    },
});

function ToolBtn({ active, onClick, title, testid, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            title={title}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                active ? "bg-accent text-white" : "text-foreground/70 hover:bg-[#ECEEF1]"
            }`}
            data-testid={testid}
        >
            {children}
        </button>
    );
}

function Divider() {
    return <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />;
}

function ToolSelect({ value, onChange, options, title, testid, width = "w-auto" }) {
    return (
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            title={title}
            className={`h-8 rounded-lg border border-border bg-white px-2 text-[12.5px] font-medium text-foreground/80 ${width}`}
            data-testid={testid}
        >
            {options.map((o) => (
                <option key={o.value} value={o.value}>
                    {o.label}
                </option>
            ))}
        </select>
    );
}

const TEXT_COLORS = [
    { value: "#14161A", label: "Текст" },
    { value: "#0A44CA", label: "Синій" },
    { value: "#C2410C", label: "Помаранчевий" },
    { value: "#15803D", label: "Зелений" },
    { value: "#B91C1C", label: "Червоний" },
];

const HIGHLIGHTS = [
    { value: "#FEF08A", label: "Жовтий" },
    { value: "#BBF7D0", label: "Зелений" },
    { value: "#BFDBFE", label: "Блакитний" },
    { value: "#FECACA", label: "Рожевий" },
];

function ColorControl({ title, colors, current, onPick, onClear, testidPrefix, icon: Icon }) {
    return (
        <div className="flex items-center gap-0.5" title={title}>
            <Icon className="mx-0.5 h-4 w-4 text-foreground/50" aria-hidden="true" />
            {colors.map((c) => (
                <button
                    key={c.value}
                    type="button"
                    title={c.label}
                    onClick={() => onPick(c.value)}
                    className={`h-5 w-5 rounded-md border transition-transform hover:scale-110 ${
                        current === c.value ? "border-foreground ring-1 ring-foreground" : "border-border"
                    }`}
                    style={{ backgroundColor: c.value }}
                    data-testid={`${testidPrefix}-${c.value.replace("#", "")}`}
                />
            ))}
            <button
                type="button"
                title="Без кольору"
                onClick={onClear}
                className="flex h-5 w-5 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-foreground"
                data-testid={`${testidPrefix}-clear`}
            >
                <X className="h-3 w-3" aria-hidden="true" />
            </button>
        </div>
    );
}

function ImageInsertDialog({ editor }) {
    const [open, setOpen] = useState(false);
    const [url, setUrl] = useState("");
    const [busy, setBusy] = useState(false);
    const fileRef = useRef(null);
    const { data: media = [] } = useQuery({
        queryKey: ["admin-media"],
        queryFn: async () => (await api.get("/admin/media")).data,
        enabled: open,
    });

    const insert = (src) => {
        if (!src) return;
        editor.chain().focus().setImage({ src }).run();
        setOpen(false);
        setUrl("");
    };

    const upload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setBusy(true);
        try {
            const fd = new FormData();
            fd.append("file", file);
            const { data } = await api.post("/admin/upload", fd);
            insert(data.url);
        } catch (err) {
            toast.error(apiErrorText(err));
        } finally {
            setBusy(false);
            e.target.value = "";
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <span>
                    <ToolBtn title="Вставити зображення" testid="rte-image-button" onClick={() => {}}>
                        <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    </ToolBtn>
                </span>
            </DialogTrigger>
            <DialogContent className="max-w-2xl rounded-2xl" data-testid="rte-image-dialog" aria-describedby={undefined}>
                <DialogHeader>
                    <DialogTitle className="font-serif text-2xl">Вставити зображення</DialogTitle>
                </DialogHeader>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        disabled={busy}
                        className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
                        data-testid="rte-image-upload-button"
                    >
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        {busy ? "Завантажуємо…" : "Завантажити файл"}
                    </button>
                    <div className="flex flex-1 min-w-[220px] gap-2">
                        <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="або вставте URL зображення" data-testid="rte-image-url-input" />
                        <button
                            type="button"
                            onClick={() => insert(url.trim())}
                            disabled={!url.trim()}
                            className="rounded-full border border-border px-4 text-[13px] font-semibold transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
                            data-testid="rte-image-url-apply"
                        >
                            OK
                        </button>
                    </div>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={upload} data-testid="rte-image-file-input" />
                </div>
                {media.length === 0 ? (
                    <p className="py-6 text-center text-[14px] text-muted-foreground">Медіабібліотека порожня.</p>
                ) : (
                    <div className="grid max-h-[320px] grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4">
                        {media.map((m) => (
                            <button
                                key={m.id}
                                type="button"
                                onClick={() => insert(`/api/media/file/${m.id}`)}
                                className="group overflow-hidden rounded-xl border border-border transition-colors hover:border-accent"
                                data-testid={`rte-image-lib-${m.id}`}
                            >
                                <img
                                    src={`${process.env.REACT_APP_BACKEND_URL}/api/media/file/${m.id}`}
                                    alt={m.original_filename}
                                    className="aspect-square w-full object-cover"
                                />
                                <span className="block truncate px-2 py-1.5 text-[11px] text-muted-foreground">{m.original_filename}</span>
                            </button>
                        ))}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

export default function RichTextEditor({ value, onChange }) {
    const editor = useEditor({
        shouldRerenderOnTransaction: true,
        extensions: [
            StarterKit.configure({ link: { openOnClick: false } }),
            TextStyle,
            Color,
            FontFamily,
            FontSize,
            Highlight.configure({ multicolor: true }),
            TextAlign.configure({ types: ["heading", "paragraph"] }),
            CustomImage,
            Subscript,
            Superscript,
            TableKit.configure({ table: { resizable: false } }),
        ],
        content: value || "",
        onUpdate: ({ editor }) => onChange(editor.getHTML()),
    });

    useEffect(() => {
        if (editor && (value || "") !== editor.getHTML()) {
            editor.commands.setContent(value || "", false);
        }
    }, [value, editor]);

    if (!editor) return null;

    const setLink = () => {
        const url = window.prompt("URL посилання (порожньо — прибрати)", "https://");
        if (url === null) return;
        if (!url) editor.chain().focus().unsetLink().run();
        else editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    };

    const textStyleAttrs = editor.getAttributes("textStyle");
    const currentColor = textStyleAttrs.color || "";
    const currentHighlight = editor.getAttributes("highlight").color || "";
    const currentFont = textStyleAttrs.fontFamily || "";
    const currentSize = textStyleAttrs.fontSize || "";
    const styleValue = editor.isActive("heading", { level: 2 })
        ? "h2"
        : editor.isActive("heading", { level: 3 })
          ? "h3"
          : editor.isActive("heading", { level: 4 })
            ? "h4"
            : "p";
    const imageActive = editor.isActive("image");
    const tableActive = editor.isActive("table");

    const applyStyle = (v) => {
        const chain = editor.chain().focus();
        if (v === "p") chain.setParagraph().run();
        else chain.toggleHeading({ level: Number(v.slice(1)) }).run();
    };
    const applyFont = (v) => {
        if (!v) editor.chain().focus().unsetFontFamily().run();
        else editor.chain().focus().setFontFamily(v).run();
    };
    const applySize = (v) => {
        if (!v) editor.chain().focus().unsetFontSize().run();
        else editor.chain().focus().setFontSize(v).run();
    };

    return (
        <div className="overflow-hidden rounded-2xl border border-border/80 bg-white shadow-sm ring-1 ring-black/[0.03]" data-testid="rich-text-editor">
            <div className="sticky top-0 z-[1] flex flex-wrap items-center gap-0.5 border-b border-border/70 bg-gradient-to-b from-slate-50 to-[#F4F5F7] p-2">
                <ToolBtn onClick={() => editor.chain().focus().undo().run()} title="Скасувати" testid="rte-undo">
                    <Undo2 className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().redo().run()} title="Повторити" testid="rte-redo">
                    <Redo2 className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <Divider />
                <ToolSelect
                    value={styleValue}
                    onChange={applyStyle}
                    title="Стиль абзацу"
                    testid="rte-style-select"
                    options={[
                        { value: "p", label: "Звичайний текст" },
                        { value: "h2", label: "Заголовок 2" },
                        { value: "h3", label: "Заголовок 3" },
                        { value: "h4", label: "Заголовок 4" },
                    ]}
                />
                <ToolSelect
                    value={currentFont}
                    onChange={applyFont}
                    title="Шрифт"
                    testid="rte-font-select"
                    options={[
                        { value: "", label: "Шрифт: основний" },
                        { value: "'Cormorant Garamond', Georgia, serif", label: "Шрифт: серифний" },
                    ]}
                />
                <ToolSelect
                    value={currentSize}
                    onChange={applySize}
                    title="Розмір шрифту"
                    testid="rte-size-select"
                    options={[
                        { value: "", label: "Розмір" },
                        { value: "13px", label: "13" },
                        { value: "14px", label: "14" },
                        { value: "16px", label: "16" },
                        { value: "18px", label: "18" },
                        { value: "20px", label: "20" },
                        { value: "24px", label: "24" },
                        { value: "28px", label: "28" },
                    ]}
                />
                <Divider />
                <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} title="Жирний" testid="rte-bold">
                    <Bold className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} title="Курсив" testid="rte-italic">
                    <Italic className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} title="Підкреслений" testid="rte-underline">
                    <Underline className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")} title="Закреслений" testid="rte-strike">
                    <Strikethrough className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().toggleSubscript().run()} active={editor.isActive("subscript")} title="Нижній індекс" testid="rte-subscript">
                    <SubIcon className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().toggleSuperscript().run()} active={editor.isActive("superscript")} title="Верхній індекс" testid="rte-superscript">
                    <SupIcon className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <Divider />
                <ColorControl
                    title="Колір тексту"
                    colors={TEXT_COLORS}
                    current={currentColor}
                    onPick={(c) => editor.chain().focus().setColor(c).run()}
                    onClear={() => editor.chain().focus().unsetColor().run()}
                    testidPrefix="rte-color"
                    icon={BaselineIcon}
                />
                <ColorControl
                    title="Колір виділення"
                    colors={HIGHLIGHTS}
                    current={currentHighlight}
                    onPick={(c) => editor.chain().focus().setHighlight({ color: c }).run()}
                    onClear={() => editor.chain().focus().unsetHighlight().run()}
                    testidPrefix="rte-highlight"
                    icon={Highlighter}
                />
                <Divider />
                <ToolBtn onClick={() => editor.chain().focus().setTextAlign("left").run()} active={editor.isActive({ textAlign: "left" })} title="По лівому краю" testid="rte-align-left">
                    <AlignLeft className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().setTextAlign("center").run()} active={editor.isActive({ textAlign: "center" })} title="По центру" testid="rte-align-center">
                    <AlignCenter className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().setTextAlign("right").run()} active={editor.isActive({ textAlign: "right" })} title="По правому краю" testid="rte-align-right">
                    <AlignRight className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().setTextAlign("justify").run()} active={editor.isActive({ textAlign: "justify" })} title="По ширині" testid="rte-align-justify">
                    <AlignJustify className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <Divider />
                <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")} title="Маркований список" testid="rte-bullet-list">
                    <List className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} title="Нумерований список" testid="rte-ordered-list">
                    <ListOrdered className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <Divider />
                <ToolBtn onClick={setLink} active={editor.isActive("link")} title="Посилання" testid="rte-link">
                    <Link2 className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <ImageInsertDialog editor={editor} />
                <ToolBtn onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} title="Вставити таблицю 3×3" testid="rte-table-insert">
                    <TableIcon className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Горизонтальна лінія" testid="rte-hr">
                    <Minus className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
                <ToolBtn
                    onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
                    title="Очистити форматування"
                    testid="rte-clear-format"
                >
                    <RemoveFormatting className="h-4 w-4" aria-hidden="true" />
                </ToolBtn>
            </div>

            {imageActive ? (
                <div className="flex flex-wrap items-center gap-1.5 border-b border-border bg-accent-soft px-3 py-2" data-testid="rte-image-tools">
                    <span className="text-[12px] font-semibold text-foreground/60">Зображення:</span>
                    {[
                        ["left", "Ліворуч"],
                        ["center", "По центру"],
                        ["right", "Праворуч"],
                    ].map(([a, label]) => (
                        <button
                            key={a}
                            type="button"
                            onClick={() => editor.chain().focus().updateAttributes("image", { align: a }).run()}
                            className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors ${
                                editor.getAttributes("image").align === a ? "bg-accent text-white" : "border border-border text-foreground/70 hover:border-accent"
                            }`}
                            data-testid={`rte-img-align-${a}`}
                        >
                            {label}
                        </button>
                    ))}
                    <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />
                    {["50", "75", "100"].map((w) => (
                        <button
                            key={w}
                            type="button"
                            onClick={() => editor.chain().focus().updateAttributes("image", { width: w }).run()}
                            className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors ${
                                String(editor.getAttributes("image").width) === w ? "bg-accent text-white" : "border border-border text-foreground/70 hover:border-accent"
                            }`}
                            data-testid={`rte-img-width-${w}`}
                        >
                            {w}%
                        </button>
                    ))}
                    <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />
                    <button
                        type="button"
                        onClick={() => editor.chain().focus().deleteSelection().run()}
                        className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-[12px] font-semibold text-red-500 transition-colors hover:border-red-300"
                        data-testid="rte-img-delete"
                    >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        Видалити
                    </button>
                </div>
            ) : null}

            {tableActive ? (
                <div className="flex flex-wrap items-center gap-1.5 border-b border-border bg-accent-soft px-3 py-2" data-testid="rte-table-tools">
                    <span className="text-[12px] font-semibold text-foreground/60">Таблиця:</span>
                    <button type="button" onClick={() => editor.chain().focus().addRowAfter().run()} className="rounded-full border border-border px-3 py-1 text-[12px] font-semibold hover:border-accent" data-testid="rte-table-add-row">
                        + Рядок
                    </button>
                    <button type="button" onClick={() => editor.chain().focus().addColumnAfter().run()} className="rounded-full border border-border px-3 py-1 text-[12px] font-semibold hover:border-accent" data-testid="rte-table-add-col">
                        + Стовпець
                    </button>
                    <button type="button" onClick={() => editor.chain().focus().deleteRow().run()} className="rounded-full border border-border px-3 py-1 text-[12px] font-semibold hover:border-accent" data-testid="rte-table-del-row">
                        − Рядок
                    </button>
                    <button type="button" onClick={() => editor.chain().focus().deleteColumn().run()} className="rounded-full border border-border px-3 py-1 text-[12px] font-semibold hover:border-accent" data-testid="rte-table-del-col">
                        − Стовпець
                    </button>
                    <button type="button" onClick={() => editor.chain().focus().deleteTable().run()} className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-[12px] font-semibold text-red-500 hover:border-red-300" data-testid="rte-table-delete">
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        Видалити
                    </button>
                </div>
            ) : null}

            <div className="max-h-[min(52vh,420px)] min-h-[180px] overflow-y-auto overscroll-contain bg-[linear-gradient(180deg,#fff_0%,#fafafa_100%)]">
                <EditorContent editor={editor} className="rich-text min-h-[180px] px-5 py-4 text-[15px] leading-[1.75] text-slate-800 [&_.ProseMirror]:min-h-[160px] [&_.ProseMirror]:outline-none [&_.ProseMirror_p]:mb-3" />
            </div>
        </div>
    );
}

function BaselineIcon(props) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M4 20h16" />
            <path d="m6 16 6-12 6 12" />
            <path d="M8 12h8" />
        </svg>
    );
}
