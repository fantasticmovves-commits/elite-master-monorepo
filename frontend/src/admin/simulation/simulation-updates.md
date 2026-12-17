## Оновлення симуляції

### 1. useCommandSpeech.js
- Додано параметр `mode: "push" | "free"`
- У режимі `free` continuous = true і автоматичний перезапуск

### 2. commandTree.js
- Додано команди для блогу: save_post, publish_post
- Додано пунктуацію: крапка, кома, знак оклику, знак питання, новий абзац

### 3. SimulationMode.js — що треба додати вручну:

У стейт:
```js
const [voiceMode, setVoiceMode] = useState("push"); // "push" | "free"
```

Передати в хук:
```js
const { ... } = useCommandSpeech({ lang, enabled: entered, mode: voiceMode, onFinal: handleFinal });
```

Кнопка перемикання режиму (додай у верхню панель):
```jsx
<button
  type="button"
  onClick={() => setVoiceMode((m) => (m === "push" ? "free" : "push"))}
  className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[12px] text-white"
>
  {voiceMode === "push" ? "Натисканням" : "Вільно"}
</button>
```

### 4. WritingDesk.js — природніший рух пера

Заміни розрахунок позиції руки на щось ближче до тексту:
```js
const lines = text.split("\n");
const lastLine = lines[lines.length - 1] || "";
const charWidth = 11;
const lineHeight = 32;
const handX = 40 + Math.min(lastLine.length * charWidth, 520);
const handY = 80 + (lines.length - 1) * lineHeight + Math.sin(nudge / 3) * 3;
```

І в animate:
```js
animate={{
  left: handX,
  top: handY,
  rotate: busy ? [-6, -10, -4, -8] : -8,
}}
```
