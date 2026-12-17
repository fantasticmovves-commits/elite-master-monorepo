# Фікс збірки Railway + синхронізація AI Agent у симуляції

## Що виправлено
1. `useVoiceLevel.js` — додано `export default useVoiceLevel` (раніше білд падав з помилкою `Attempted import error: './useVoiceLevel' does not contain a default export (imported as 'useVoiceLevel')`).
2. `SimulationMode.jsx` — синхронізовано з `@/admin/agent/agentApi` (`runChat`, `agentApi`, `fmtDateTime`) та `PlanCard`, додано перемикач режиму мікрофона `Free` / `Push`.

## Як залити на GitHub
1. Заміни `useVoiceLevel.js` та `SimulationMode.jsx` файлами з архіву.
2. Видали старий `SimulationMode.js` (якщо він залишився), щоб не було конфлікту імен.
3. Зроби commit та push — збірка на Railway пройде.
