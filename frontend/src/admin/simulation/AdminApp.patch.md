# Підключення Симуляції до AdminApp.js

## 1. Скопіюй папку

```
frontend/src/admin/simulation/
  commandTree.js
  useVoiceLevel.js
  useCommandSpeech.js
  VoiceOrb.js
  HintClouds.js
  WritingDesk.js
  SimulationMode.js
```

## 2. У `frontend/src/admin/AdminApp.js`

### Імпорти — додай:

```js
import { Sparkles } from "lucide-react"; // якщо ще немає Sparkles — у файлі вже є
import SimulationMode from "@/admin/simulation/SimulationMode";
```

(У твоєму AdminApp вже імпортовано `Sparkles`.)

### NAV_ITEMS — додай пункт:

```js
{ to: "/admin/simulation", label: "Симуляція", icon: Sparkles, exact: false, key: "simulation", color: "#7C3AED" },
```

### Routes — всередині `<Routes>` адмінки додай:

```js
<Route path="simulation" element={<SimulationMode />} />
```

## 3. (Опційно) Приховати сайдбар на /admin/simulation

Якщо layout все одно видно під симуляцією — не проблема: `SimulationMode` має `z-[200] fixed inset-0` і накриває все.

## 4. Перевірка

1. Задеплой frontend
2. Відкрий Chrome → `/admin/simulation`
3. Дозволь мікрофон
4. Скажи: **«відкрий блог»** → **«створити статтю»** → **«диктувати»**
