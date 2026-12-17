# Фінальна синхронізація AI Agent у симуляції (під ключ)

## Що всередині архіву
1. `SimulationMode.jsx` — повністю синхронізований із `AgentChat_2.js` та `agentApi.js`.
   - Прямі імпорти: `import { agentApi, fmtDateTime, runChat } from "@/admin/agent/agentApi";` та `import { PlanCard } from "@/admin/agent/PlanCard";`.
   - **Жодних додаткових пропсів `agentApi={...}` у батьківському файлі передавати не потрібно.**
   - Використовує спільний ключ сесії `em_agent_session` — тож діалоги в адмінці й у симуляції автоматично синхронізуються.
   - Підтримує події `delta`, `status`, `plan`, `error`, рендер Markdown (`react-markdown` + `remark-gfm`) і картки планів (`PlanCard`).
   - Містить перемикач режиму мікрофона `Free` / `Push`.

## Як залити на GitHub
1. Заміни `SimulationMode.jsx` у папці симуляції файлом із цього архіву.
2. Видали старий `SimulationMode.js` (або перейменуй на `SimulationMode.backup.js`), щоб бандлер не підхоплював старий демо-файл.
3. Зроби commit + push — усе запрацює одразу.
