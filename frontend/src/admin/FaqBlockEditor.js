import { useState } from "react";

const EMPTY_ITEM = () => ({
  id: `faq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  category: "fridge",
  featured: false,
  q: { ua: "", ru: "" },
  a: { ua: "", ru: "" },
  priceHint: { ua: "", ru: "" },
  ctaLabel: { ua: "", ru: "" },
  ctaHref: "/remont/refrigerator-kiev",
});

export default function FaqBlockEditor({ block = {}, onChange }) {
  const [tabLang, setTabLang] = useState("ua");
  const items = Array.isArray(block.items) ? block.items : [];

  const updateMeta = (field, value) => {
    onChange({ ...block, [field]: value });
  };

  const updateLangField = (field, value) => {
    const prev = typeof block[field] === "object" && block[field] ? block[field] : { ua: "", ru: "" };
    onChange({ ...block, [field]: { ...prev, [tabLang]: value } });
  };

  const addItem = () => {
    onChange({ ...block, items: [...items, EMPTY_ITEM()] });
  };

  const updateItem = (index, patch) => {
    const next = items.map((item, i) => (i === index ? { ...item, ...patch } : item));
    onChange({ ...block, items: next });
  };

  const updateItemLang = (index, field, value) => {
    const item = items[index] || EMPTY_ITEM();
    const prev = typeof item[field] === "object" && item[field] ? item[field] : { ua: "", ru: "" };
    updateItem(index, { [field]: { ...prev, [tabLang]: value } });
  };

  const removeItem = (index) => {
    onChange({ ...block, items: items.filter((_, i) => i !== index) });
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="text-sm font-semibold text-slate-800">
          FAQ блок (сортування по техніці + SEO JSON-LD)
        </strong>
        <div className="flex gap-1 rounded-lg bg-white p-1 border">
          {["ua", "ru"].map((lng) => (
            <button
              key={lng}
              type="button"
              onClick={() => setTabLang(lng)}
              className={`px-2.5 py-1 text-xs font-semibold rounded ${
                tabLang === lng ? "bg-blue-600 text-white" : "text-slate-600"
              }`}
            >
              {lng.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <input
          type="text"
          value={block.title?.[tabLang] || ""}
          onChange={(e) => updateLangField("title", e.target.value)}
          placeholder="Заголовок FAQ"
          className="rounded-lg border bg-white px-3 py-2 text-sm"
        />
        <input
          type="text"
          value={block.subtitle?.[tabLang] || ""}
          onChange={(e) => updateLangField("subtitle", e.target.value)}
          placeholder="Підзаголовок FAQ"
          className="rounded-lg border bg-white px-3 py-2 text-sm"
        />
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id || idx} className="rounded-xl border bg-white p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <select
                value={item.category || "fridge"}
                onChange={(e) => updateItem(idx, { category: e.target.value })}
                className="rounded-lg border px-2.5 py-1.5 text-xs font-medium"
              >
                <option value="fridge">Холодильники</option>
                <option value="washer">Пральні машини</option>
                <option value="dishwasher">Посудомийні машини</option>
                <option value="ac">Кондиціонери</option>
                <option value="warranty">Гарантія та оплата</option>
              </select>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                className="text-xs font-semibold text-red-600 hover:underline"
              >
                Видалити
              </button>
            </div>

            <input
              type="text"
              value={item.q?.[tabLang] || ""}
              onChange={(e) => updateItemLang(idx, "q", e.target.value)}
              placeholder={`Запитання (${tabLang.toUpperCase()})`}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              value={item.a?.[tabLang] || ""}
              onChange={(e) => updateItemLang(idx, "a", e.target.value)}
              placeholder={`Відповідь (${tabLang.toUpperCase()})`}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
            <div className="grid gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={item.priceHint?.[tabLang] || ""}
                onChange={(e) => updateItemLang(idx, "priceHint", e.target.value)}
                placeholder="Підказка ціни (напр. від 650 грн)"
                className="rounded-lg border px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={item.ctaLabel?.[tabLang] || ""}
                onChange={(e) => updateItemLang(idx, "ctaLabel", e.target.value)}
                placeholder="Текст кнопки"
                className="rounded-lg border px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={item.ctaHref || ""}
                onChange={(e) => updateItem(idx, { ctaHref: e.target.value })}
                placeholder="/remont/refrigerator-kiev"
                className="rounded-lg border px-2.5 py-1.5 text-xs"
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addItem}
        className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
      >
        + Додати запитання в FAQ
      </button>
    </div>
  );
}
