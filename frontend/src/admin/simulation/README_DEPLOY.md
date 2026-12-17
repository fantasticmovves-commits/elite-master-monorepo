# Фікс збірки Railway (useCommandSpeech + useVoiceLevel) та синхронізація AI Agent

## Що виправлено
1. `useCommandSpeech.js` — додано `export default useCommandSpeech` (виправляє помилку `Attempted import error: './useCommandSpeech' does not contain a default export`).
2. `useVoiceLevel.js` — додано `export default useVoiceLevel`.
3. `SimulationMode.jsx` — синхронізовано з `@/admin/agent/agentApi` (`runChat`, `agentApi`, `fmtDateTime`) та `PlanCard`, додано перемикач режиму мікрофона `Free` / `Push`.

## Як залити на GitHub
1. Заміни `useCommandSpeech.js`, `useVoiceLevel.js` та `SimulationMode.jsx` у папці симуляції файлами з цього архіву.
2. Переконайся, що старий `SimulationMode.js` видалений.
3. Зроби commit + push — Railway перезапустить збірку коміту `a4f116e4`.
