/** Voice command tree for L.U.N.O.S. SPACE — Ukrainian + Russian, flexible matching. */

export const ROOT_HINTS = [
    { id: "blog", label: "Відкрити блог", phrases: ["відкрий блог", "открой блог", "блог", "blog", "відкрити блог", "открыть блог"] },
    { id: "pages", label: "Сторінки", phrases: ["відкрий сторінки", "открой страницы", "сторінки", "страницы", "pages", "сторінка"] },
    { id: "media", label: "Медіа", phrases: ["відкрий медіа", "открой медиа", "медіа", "медиа", "media"] },
    { id: "leads", label: "Заявки", phrases: ["відкрий заявки", "открой заявки", "заявки", "лиды", "leads"] },
    { id: "visitors", label: "Відвідувачі", phrases: ["відкрий відвідувачі", "відвідувачі", "посетители", "аналітика", "аналитика", "статистика", "visitors"] },
    { id: "devtools", label: "DevTools", phrases: ["відкрий devtools", "відкрий dev tools", "devtools", "dev tools", "девтулс", "діагностика", "логи", "ping", "бекап"] },
    { id: "ai_agent", label: "AI Agent", phrases: ["відкрий ai", "ai agent", "ай агент", "агент", "нейромережа", "помічник", "визви агента", "виклич агента", "позови агента", "вызови агента", "визви клода", "виклич клода", "позови клода", "вызови клода", "клод", "claude", "виклик агента"] },
    { id: "settings", label: "Налаштування", phrases: ["налаштування", "настройки", "settings", "відкрий налаштування", "открой настройки"] },
    { id: "exit", label: "Вийти", phrases: ["вийти", "выход", "закрити", "закрыть", "exit", "стоп", "закрий"] },
];

export const SECTIONS = {
    blog: {
        title: "Блог",
        hints: [
            { id: "create_post", label: "Створити статтю", phrases: ["створити статтю", "создать статью", "нова стаття", "новая статья", "статтю", "статью"] },
            {
                id: "search_blog",
                label: "Пошук по блогу",
                phrases: [
                    "шукати",
                    "пошук",
                    "пошук по блогу",
                    "шукати по блогу",
                    "знайти статтю",
                    "искать",
                    "поиск",
                    "поиск по блогу",
                    "найти статью",
                    "search",
                ],
            },
            { id: "open_post", label: "Відкрити статтю", phrases: ["відкрити статтю", "открыть статью"] },
            { id: "list_posts", label: "Список статей", phrases: ["список статей", "усі статті", "все статьи", "статті"] },
            { id: "create_category", label: "Створити категорію", phrases: ["створити категорію", "создать категорию", "категорія", "категория"] },
            { id: "save_post", label: "Зберегти статтю", phrases: ["зберегти статтю", "сохранить статью", "зберегти", "сохранить"] },
            { id: "publish_post", label: "Опублікувати", phrases: ["опублікувати", "опубликовать", "публікувати", "опубликуй"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись", "назад в меню"] },
        ],
    },
    pages: {
        title: "Сторінки",
        hints: [
            { id: "search_pages", label: "Пошук сторінок", phrases: ["пошук сторінок", "знайти сторінку", "поиск страниц", "найти страницу", "сторінки", "страницы"] },
            { id: "create_page", label: "Створити сторінку", phrases: ["створити сторінку", "создать страницу", "нова сторінка", "новая страница"] },
            { id: "edit_page", label: "Редагувати сторінку", phrases: ["редагувати сторінку", "редактировать страницу", "редагувати", "редактировать"] },
            { id: "save_page", label: "Зберегти сторінку", phrases: ["зберегти сторінку", "сохранить страницу", "зберегти", "сохранить"] },
            { id: "publish_page", label: "Опублікувати сторінку", phrases: ["опублікувати сторінку", "опубликовать страницу", "опублікувати", "опубликовать"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
    media: {
        title: "Медіа",
        hints: [
            { id: "media_upload", label: "Завантажити файл", phrases: ["завантажити", "завантажити файл", "загрузить", "загрузить файл", "upload"] },
            { id: "media_gallery", label: "Оновити галерею", phrases: ["галерея", "оновити медіа", "список медіа", "обновить медиа", "gallery"] },
            { id: "media_copy_url", label: "Копіювати посилання", phrases: ["копіювати посилання", "скопіювати", "копировать ссылку", "копировать"] },
            { id: "media_delete", label: "Видалити файл", phrases: ["видалити файл", "видалити медіа", "удалить файл", "удалить медиа"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
    leads: {
        title: "Заявки",
        hints: [
            { id: "leads_refresh", label: "Оновити заявки", phrases: ["оновити", "обновить", "нові заявки", "новые заявки"] },
            { id: "leads_in_progress", label: "В роботу", phrases: ["в роботу", "в работу"] },
            { id: "leads_done", label: "Виконано", phrases: ["виконано", "выполнено"] },
            { id: "leads_export", label: "Експорт CSV", phrases: ["експорт", "экспорт", "csv"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
    visitors: {
        title: "Відвідувачі",
        hints: [
            { id: "visitors_today", label: "За сьогодні", phrases: ["за сьогодні", "сьогодні", "сегодня", "за сегодня"] },
            { id: "visitors_week", label: "За тиждень", phrases: ["за тиждень", "тиждень", "за неделю", "7 днів"] },
            { id: "visitors_refresh", label: "Оновити", phrases: ["оновити", "обновить"] },
            { id: "visitors_open_admin", label: "Відкрити аналітику", phrases: ["відкрити аналітику", "открыть аналитику", "повна аналітика"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
    ai_agent: {
        title: "AI Agent",
        hints: [
            { id: "agent_send_prompt", label: "Відіслати повідомлення", phrases: ["відіслати повідомлення", "надіслати повідомлення", "відправити повідомлення", "отправить сообщение", "відіслати", "надіслати", "відправляй", "запускай", "виконуй"] },
            { id: "agent_confirm_changes", label: "Підтвердити зміни", phrases: ["підтвердити", "підтверджую", "прийняти зміни", "застосувати зміни", "подтвердить", "подтверждаю", "принять изменения", "так роби", "схвалюю"] },
            { id: "agent_reject_changes", label: "Відхилити зміни", phrases: ["відхилити", "скасувати зміни", "не треба", "отклонить", "отменить изменения", "відміна"] },
            { id: "agent_clear_prompt", label: "Очистити запит", phrases: ["очистити запит", "очистити чат", "стерти запит", "очистить запрос", "очистить чат"] },
            { id: "agent_create_post", label: "Написати статтю", phrases: ["написати статтю", "створити статтю", "написать статью"] },
            { id: "agent_create_page", label: "Створити сторінку", phrases: ["створити сторінку", "создать страницу"] },
            { id: "agent_audit_seo", label: "SEO аудит", phrases: ["seo аудит", "перевірити seo", "проверить seo"] },
            { id: "agent_open_admin", label: "Відкрити AI", phrases: ["відкрити ai", "відкрити агента", "открыть ai"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
    settings: {
        title: "Налаштування",
        hints: [
            { id: "settings_save", label: "Зберегти налаштування", phrases: ["зберегти налаштування", "сохранить настройки", "зберегти", "сохранить"] },
            { id: "settings_theme_season", label: "Сезонна тема", phrases: ["сезонна тема", "тема сезону", "сезонная тема"] },
            { id: "settings_editor_theme", label: "Тема редактора", phrases: ["тема редактора"] },
            { id: "settings_bg", label: "Фон адмінки", phrases: ["фон адмінки", "змінити фон"] },
            { id: "settings_telegram_test", label: "Тест Telegram", phrases: ["тест телеграм", "перевірити телеграм", "тест telegram", "тестове повідомлення"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
    devtools: {
        title: "DevTools",
        hints: [
            {
                id: "devtools_ping",
                label: "Ping API",
                phrases: [
                    "ping", "пінг", "пінг api", "ping api", "пінг апі", "ping апі",
                    "затримка", "затримка api", "затримка сервера", "затримка мережі",
                    "перевірити звязок", "перевірити зв'язок", "перевірити связь", "перевірити api",
                    "перевірити сервер", "перевірити з'єднання", "чи працює api", "чи працює сервер",
                    "статус api", "статус сервера", "відгук api", "відгук сервера", "пінганути", "пингануть",
                    "проверить связь", "проверить api", "проверить сервер", "задержка"
                ],
            },
            {
                id: "devtools_backup",
                label: "Бекап налаштувань",
                phrases: [
                    "бекап", "бекап налаштувань", "зберегти бекап", "backup", "резервна копія",
                    "зробити бекап", "створити бекап", "бекап json", "бек ап", "бекап конфігу",
                    "бекап конфігурації", "резервне копіювання", "зберегти конфіг", "зберегти налаштування json",
                    "скачати бекап", "завантажити бекап", "сделать бекап", "сохранить бекап", "резервная копия"
                ],
            },
            {
                id: "devtools_logs_page",
                label: "Логи сторінки",
                phrases: [
                    "логи сторінки", "ця сторінка", "логи вкладки", "лог сторінки", "логи цієї сторінки",
                    "поточна сторінка", "логи симуляції", "логи клієнта", "фронтенд логи", "логи фронтенду",
                    "логи браузера", "консоль сторінки", "події сторінки", "журнал сторінки",
                    "логи страницы", "эта страница", "логи вкладки", "фронтенд логи"
                ],
            },
            {
                id: "devtools_logs_server",
                label: "Логи сервера",
                phrases: [
                    "логи сервера", "логи серверу", "серверні логи", "server logs", "лог сервера",
                    "лог серверу", "логи бекенду", "логи бекенда", "бекенд логи", "логи процесу",
                    "буфер сервера", "буфер серверу", "логи render", "логи рендера", "журнал сервера",
                    "події сервера", "логи хостингу", "логи сервера python",
                    "логи сервера", "серверные логи", "логи бэкенда", "бэкенд логи"
                ],
            },
            {
                id: "devtools_logs_db",
                label: "Логи бази",
                phrases: [
                    "логи бази", "логи бд", "база даних", "database logs", "mongo", "mongodb",
                    "лог бази", "лог бд", "логи бази даних", "події в базі", "події бази",
                    "журнал бази", "журнал бд", "логи монго", "логи mongo", "стан бази", "логи запитів до бази",
                    "логи базы", "логи бд", "база данных", "события в базе", "логи монго"
                ],
            },
            {
                id: "devtools_export_logs",
                label: "Експорт логів",
                phrases: [
                    "експорт логів", "експортувати логи", "зберегти логи", "вивантажити логи",
                    "скачати логи", "завантажити логи", "зберегти логи json", "експорт журналу",
                    "злити логи", "експортувати журнал", "вивантажити журнал", "логі в файл",
                    "экспорт логов", "экспортировать логи", "сохранить логи", "скачать логи"
                ],
            },
            {
                id: "devtools_clear_cache",
                label: "Очистити кеш",
                phrases: [
                    "очистити кеш", "очистити localstorage", "скинути кеш", "очистити локальний кеш",
                    "почистити кеш", "видалити кеш", "стерти кеш", "скинути localstorage",
                    "очистити сховище", "очистити локальне сховище", "кеш сторінки", "очистити кеш браузера",
                    "очистить кэш", "очистить кеш", "очистить localstorage", "сбросить кэш", "почистить кэш"
                ],
            },
            {
                id: "devtools_expand",
                label: "Розгорнути панель",
                phrases: [
                    "розгорнути", "розгорнути devtools", "розгорнути панель", "повна версія",
                    "згорнути", "згорнути панель", "розгорни", "розгорни панель", "розгорни devtools",
                    "згорни", "згорни панель", "згорни devtools", "більше деталей", "детальніше",
                    "розгорнути вікно", "згорнути вікно", "повний вигляд", "компактний вигляд",
                    "на весь екран", "зменшити панель", "збільшити панель",
                    "развернуть", "развернуть панель", "свернуть", "свернуть панель", "полная версия"
                ],
            },
            {
                id: "devtools_refresh",
                label: "Оновити все",
                phrases: [
                    "оновити все", "оновити", "обновить", "оновити дані", "оновити метрики",
                    "оновити статус", "оновити панель", "перезавантажити дані", "оновити логи і пінг",
                    "свіжі дані", "оновити телеметрію", "оновити усе", "обновить все", "обновить данные"
                ],
            },
            {
                id: "devtools_open_admin",
                label: "Відкрити DevTools",
                phrases: [
                    "відкрити devtools", "відкрити dev tools", "повний devtools", "в адмінку devtools",
                    "відкрити повний devtools", "відкрити сторінку devtools", "перейти в devtools",
                    "відкрити девтулс", "відкрити діагностику", "повна сторінка devtools",
                    "открыть devtools", "открыть dev tools", "полный devtools", "в админку devtools"
                ],
            },
            {
                id: "back",
                label: "Назад",
                phrases: [
                    "назад", "повернутись", "вернись", "повернутися", "назад в меню",
                    "вийти з devtools", "закрити devtools", "назад до головного", "назад на головну",
                    "повернутись назад", "вернуться", "назад в меню", "выйти из devtools"
                ],
            },
        ],
    },
    create_post: {
        title: "Нова стаття",
        hints: [
            { id: "write_body", label: "Диктувати статтю", phrases: ["диктувати", "писати", "текст", "диктовка", "пиши", "диктуй"] },
            { id: "search_blog", label: "Пошук по блогу", phrases: ["шукати", "пошук", "пошук по блогу", "шукати по блогу", "искать", "поиск"] },
            { id: "set_category", label: "В категорію", phrases: ["в категорію", "категорія", "в категорию"] },
            { id: "set_section", label: "В розділ", phrases: ["в розділ", "розділ", "в раздел"] },
            { id: "save_post", label: "Зберегти", phrases: ["зберегти", "сохранить", "зберегти статтю"] },
            { id: "publish_post", label: "Опублікувати", phrases: ["опублікувати", "опубликовать"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
};

export const HINT_FOLLOWUPS = {
    find_word: ["delete_selected", "next_match", "prev_match"],
    select_word: ["delete_selected", "next_match", "prev_match"],
    next_match: ["delete_selected", "prev_match", "next_match"],
    prev_match: ["delete_selected", "next_match", "prev_match"],
    delete_selected: ["undo_action", "find_word", "save_post"],
    delete_word: ["undo_action", "delete_word", "delete_sentence"],
    delete_sentence: ["undo_action", "new_paragraph", "save_post"],
    new_paragraph: ["period", "comma", "delete_word"],
    period: ["new_paragraph", "delete_word", "generate_seo"],
    comma: ["period", "delete_word"],
    generate_seo: ["audit_seo", "save_post", "publish_post"],
    audit_seo: ["generate_seo", "save_post", "publish_post"],
    save_post: ["publish_post", "create_new_article", "close_article"],
    publish_post: ["create_new_article", "close_article"],
    close_slug: ["finish_title", "generate_seo"],
    finish_title: ["period", "new_paragraph", "generate_seo"],
    scroll_top: ["scroll_bottom", "find_word"],
    scroll_bottom: ["scroll_top", "new_paragraph", "save_post"],
    undo_action: ["save_post", "find_word"],
};

export const EDITOR_FLOATING_HINTS = [
    {
        id: "close_article",
        label: "Закрити статтю",
        phrases: ["закрити статтю", "закрыть статью", "вийти зі статті", "выйти из статьи", "до пошуку", "к поиску"],
    },
    {
        id: "create_new_article",
        label: "Створити статтю",
        phrases: ["створити статтю", "создать статью", "нова стаття", "новая статья"],
    },
    {
        id: "find_word",
        label: "Пошук слова",
        phrases: ["пошук слова", "пошук слів", "знайти слово", "поиск слова", "найти слово"],
    },
    {
        id: "select_word",
        label: "Виділити слово",
        phrases: ["виділити слово", "выделить слово", "виділи слово", "выдели слово"],
    },
    {
        id: "delete_selected",
        label: "Стерти виділене слово",
        phrases: [
            "стерти виділене слово",
            "стерти виділене",
            "видалити виділене слово",
            "видалити виділене",
            "видалити збіг",
            "удалить выделенное слово",
            "удалить выделенное",
            "стереть выделенное слово",
            "стереть выделенное",
        ],
    },
    {
        id: "next_match",
        label: "Наступний збіг",
        phrases: ["наступний збіг", "наступне слово", "наступний", "следующий", "следующее"],
    },
    {
        id: "prev_match",
        label: "Попередній збіг",
        phrases: ["попередній збіг", "попереднє слово", "попередній", "предыдущий", "предыдущее"],
    },
    {
        id: "undo_action",
        label: "Скасувати дію",
        phrases: ["скасувати дію", "скасувати", "відмінити", "назад крок", "отменить", "отмени"],
    },
    {
        id: "generate_seo",
        label: "Авто SEO",
        phrases: ["згенерувати seo", "авто seo", "авто слаг і заголовок", "сгенерировать seo", "авто сео"],
    },
    {
        id: "audit_seo",
        label: "Перевірити SEO",
        phrases: ["перевірити seo", "перевірка seo", "статистика тексту", "порахувати слова", "проверить seo"],
    },
    {
        id: "scroll_bottom",
        label: "Скрол вниз",
        phrases: ["скрол вниз", "скроль вниз", "вниз до кінця", "вниз до курсора", "в самый низ", "прокрути вниз"],
    },
    {
        id: "scroll_top",
        label: "Скрол вверх",
        phrases: ["скрол вверх", "скроль вгору", "вгору", "вверх", "в самый верх", "на початок"],
    },
    {
        id: "close_slug",
        label: "Закрити слаг",
        phrases: ["закрити слаг", "закрыть слаг", "готовий слаг", "готово слаг", "далі"],
    },
    {
        id: "finish_title",
        label: "Закінчити заголовок",
        phrases: ["закінчити заголовок", "закончить заголовок", "закрити заголовок", "готовий заголовок"],
    },
    {
        id: "new_paragraph",
        label: "Новий абзац",
        phrases: ["новий абзац", "новый абзац", "абзац"],
    },
    {
        id: "delete_word",
        label: "Стерти слово",
        phrases: ["стерти останнє слово", "удали последнее слово", "стерти слово", "удали слово", "прибрати слово", "видалити слово"],
    },
    {
        id: "delete_sentence",
        label: "Стерти речення",
        phrases: ["стерти речення", "удали предложение", "стерти предложение"],
    },
    {
        id: "toggle_hints",
        label: "Сховати підказки",
        phrases: ["сховати підказки", "показати підказки", "сховати хмаринки", "показати хмаринки", "скрыть подсказки", "показать подсказки"],
    },
    {
        id: "period",
        label: "Крапка",
        phrases: ["крапка", "точка"],
    },
    {
        id: "comma",
        label: "Кома",
        phrases: ["кома", "запятая"],
    },
    {
        id: "save_post",
        label: "Зберегти",
        phrases: ["зберегти", "сохранить", "зберегти статтю", "готово"],
    },
    {
        id: "publish_post",
        label: "Опублікувати",
        phrases: ["опублікувати", "опубликовать", "публікувати"],
    },
];

export const WRITE_COMMANDS = [
    {
        id: "close_article",
        phrases: ["закрити статтю", "закрыть статью", "вийти зі статті", "выйти из статьи", "до пошуку", "к поиску"],
    },
    {
        id: "create_new_article",
        phrases: ["створити статтю", "создать статью", "нова стаття", "новая статья"],
    },
    {
        id: "select_word",
        phrases: ["виділити слово", "выделить слово", "виділи слово", "выдели слово"],
    },
    {
        id: "delete_selected",
        phrases: [
            "стерти виділене слово",
            "стерти виділене",
            "видалити виділене слово",
            "видалити виділене",
            "видалити збіг",
            "удалить выделенное слово",
            "удалить выделенное",
            "стереть выделенное слово",
            "стереть выделенное",
        ],
    },
    {
        id: "undo_action",
        phrases: ["скасувати дію", "скасувати", "відмінити", "назад крок", "отменить", "отмени"],
    },
    {
        id: "audit_seo",
        phrases: ["перевірити seo", "перевірка seo", "статистика тексту", "порахувати слова", "проверить seo"],
    },
    {
        id: "toggle_hints",
        phrases: ["сховати підказки", "показати підказки", "сховати хмаринки", "показати хмаринки", "скрыть подсказки", "показать подсказки"],
    },
    {
        id: "generate_seo",
        phrases: ["згенерувати seo", "авто seo", "авто слаг і заголовок", "сгенерировать seo", "авто сео"],
    },
    {
        id: "next_match",
        phrases: ["наступний збіг", "наступне слово", "наступний", "следующий", "следующее"],
    },
    {
        id: "prev_match",
        phrases: ["попередній збіг", "попереднє слово", "попередній", "предыдущий", "предыдущее"],
    },
    {
        id: "scroll_bottom",
        phrases: ["скрол вниз", "скроль вниз", "вниз до кінця", "вниз до курсора", "в самый низ", "прокрути вниз"],
    },
    {
        id: "scroll_top",
        phrases: ["скрол вверх", "скроль вгору", "вгору", "вверх", "в самый верх", "на початок"],
    },
    {
        id: "start_word_search",
        phrases: ["пошук слова", "пошук слів", "знайти слово", "пошук фрази", "поиск слова", "найти слово"],
    },
    { id: "close_slug", phrases: ["закрити слаг", "закрыть слаг", "готовий слаг", "готово слаг", "далі"] },
    { id: "finish_title", phrases: ["закінчити заголовок", "закончить заголовок", "закрити заголовок", "закрыть заголовок", "готовий заголовок"] },
    { id: "delete_sentence", phrases: ["стерти речення", "удали предложение", "стерти предложение"] },
    { id: "clear_all", phrases: ["очистити все", "очистить всё", "очистити", "заново"] },
    { id: "colon", phrases: ["дві крапки", "двоеточие"] },
    { id: "semicolon", phrases: ["крапка з комою", "точка с запятой"] },
    { id: "exclamation", phrases: ["знак оклику", "восклицательный знак", "восклицательный"] },
    { id: "question", phrases: ["знак питання", "знак запитання", "вопросительный знак", "вопросительный"] },
    { id: "period", phrases: ["крапка", "точка"] },
    { id: "comma", phrases: ["кома", "запятая"] },
    { id: "new_paragraph", phrases: ["новий абзац", "новый абзац", "абзац"] },
    { id: "done", phrases: ["готово", "зберегти", "сохранить", "закінчити", "закончить"] },
    { id: "back", phrases: ["назад", "вийти з писання", "стоп диктовка"] },
];

const TRANSLIT_MAP = {
    а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ye", ж: "zh",
    з: "z", и: "y", і: "i", ї: "yi", й: "y", к: "k", л: "l", м: "m", н: "n",
    о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts",
    ч: "ch", ш: "sh", щ: "shch", ь: "", ю: "yu", я: "ya",
    ы: "y", э: "e", ё: "yo", ъ: "",
};

const STOP_WORDS = new Set([
    "і", "й", "та", "в", "у", "на", "з", "із", "зі", "до", "від", "по", "за", "для", "про", "при", "як", "що", "це", "той", "та", "те", "ті",
    "и", "в", "во", "на", "с", "со", "к", "ко", "от", "по", "за", "для", "о", "об", "при", "как", "что", "это", "тот", "та", "то", "те",
]);

export function buildSeoSlug(input) {
    const raw = (input || "").toLowerCase().trim();
    if (!raw) return "";

    const words = raw
        .replace(/[^a-zа-яіїєґёыэ0-9\s-]/gi, " ")
        .split(/\s+/)
        .filter(Boolean);

    const filtered = words.length > 3 ? words.filter((w) => !STOP_WORDS.has(w)) : words;
    const sourceWords = filtered.length ? filtered : words;

    const transliterated = sourceWords
        .join(" ")
        .split("")
        .map((ch) => (Object.prototype.hasOwnProperty.call(TRANSLIT_MAP, ch) ? TRANSLIT_MAP[ch] : ch))
        .join("");

    return transliterated
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 70);
}

/**
 * Generates title, slug, and meta description directly from dictated article body text.
 */
export function generateSeoFromBody(bodyText, currentTitle = "") {
    const plain = String(bodyText || "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    if (!plain) {
        return {
            title: currentTitle || "",
            slug: "",
            metaDescription: "",
        };
    }

    const sentences = plain
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);

    const firstSentence = sentences[0] || plain;
    const cleanFirst = firstSentence.replace(/[.!?]+$/g, "").trim();

    const generatedTitle =
        currentTitle && currentTitle.trim().length > 3
            ? currentTitle.trim()
            : cleanFirst.length > 78
              ? cleanFirst.slice(0, 75).replace(/\s+\S*$/, "") + "…"
              : cleanFirst.charAt(0).toUpperCase() + cleanFirst.slice(1);

    const generatedSlug = buildSeoSlug(generatedTitle || plain.slice(0, 60));

    const metaSource =
        sentences.length > 1
            ? `${sentences[0]} ${sentences[1]}`.trim()
            : plain;
    const metaDescription =
        metaSource.length > 160
            ? metaSource.slice(0, 157).replace(/\s+\S*$/, "") + "…"
            : metaSource;

    return {
        title: generatedTitle,
        slug: generatedSlug,
        metaDescription,
    };
}

/**
 * Audits article SEO & text metrics.
 */
export function auditArticleSeo({ slug = "", postTitle = "", metaDescription = "", text = "" }) {
    const plain = String(text || "").replace(/\s+/g, " ").trim();
    const words = plain ? plain.split(/\s+/).length : 0;
    const chars = plain.length;
    const issues = [];

    if (!slug.trim()) issues.push("немає slug");
    if (!postTitle.trim()) issues.push("немає заголовка");
    if (!metaDescription.trim()) issues.push("немає meta description");
    if (words < 40) issues.push(`мало слів (${words})`);

    return {
        words,
        chars,
        ok: issues.length === 0,
        summary:
            issues.length === 0
                ? `SEO ок: ${words} слів, ${chars} симв.`
                : `SEO: ${words} слів • ${issues.join(", ")}`,
    };
}

const WORD_NUMBERS = {
    один: 1, одна: 1, перший: 1, першу: 1, первый: 1, первую: 1,
    два: 2, дві: 2, другий: 2, другу: 2, второй: 2, вторую: 2,
    три: 3, третій: 3, третю: 3, третий: 3, третью: 3,
    чотири: 4, четвертий: 4, четверту: 4, четвертый: 4,
    пять: 5, пятий: 5, пяту: 5, пятый: 5,
    шість: 6, шостий: 6, шосту: 6, шестой: 6,
    сім: 7, сьомий: 7, сьому: 7, седьмой: 7,
    вісім: 8, восьмий: 8, восьму: 8, восьмой: 8,
    девять: 9, девятый: 9,
    десять: 10, десятий: 10, десяту: 10, десятый: 10,
    одинадцять: 11, одиннадцать: 11,
    дванадцять: 12, двенадцать: 12,
    тринадцять: 13, тринадцать: 13,
    чотирнадцять: 14, четырнадцать: 14,
    пятнадцять: 15, пятнадцать: 15,
    шістнадцять: 16, шестнадцать: 16,
    сімнадцять: 17, семнадцать: 17,
    вісімнадцять: 18, восемнадцать: 18,
    девятнадцять: 19, девятнадцать: 19,
    двадцять: 20, двадцать: 20,
};

function norm(s) {
    return (s || "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/['’ʼ`"]/g, "")
        .replace(/[^a-zа-яіїєґ0-9\s-]/gi, " ")
        .replace(/\s+/g, " ")
        .trim();
}

export function parseVoiceNumber(text) {
    const clean = norm(text);
    if (!clean) return null;
    const digitMatch = clean.match(/\b(\d{1,3})\b/);
    if (digitMatch) return Number(digitMatch[1]);
    for (const token of clean.split(/\s+/)) {
        if (WORD_NUMBERS[token]) return WORD_NUMBERS[token];
    }
    return null;
}

/**
 * Parses commands like "виділи слово автомобіль", "виділити слово компресор", "выдели слово насос".
 */
export function parseSelectWordCommand(transcript) {
    const raw = (transcript || "").trim();
    if (!raw) return null;
    const m = raw.match(/^(?:виділи|виділити|выдели|выделить|підсвіти|підсвітити)\s+слово\s+(.+)$/i);
    if (!m?.[1]) return null;
    const word = m[1].replace(/[.!?]+$/g, "").trim();
    if (!word) return null;
    return { word };
}

/**
 * Parses voice step jump commands:
 * "перейти до заголовка", "перейти до тексту", "перейти до слагу", "крок 2", "шаг 3"
 */
export function parseStepJumpCommand(transcript) {
    const t = norm(transcript);
    if (!t) return null;
    if (/(перейти\s+до\s+слаг[уа]?|в\s+слаг|крок\s+1|шаг\s+1)/.test(t)) return { step: "slug" };
    if (/(перейти\s+до\s+заголовк[ау]?|в\s+заголовок|на\s+заголовок|крок\s+2|шаг\s+2)/.test(t)) return { step: "title" };
    if (/(перейти\s+до\s+текст[уа]?|в\s+текст|до\s+текст[уа]?|крок\s+3|шаг\s+3)/.test(t)) return { step: "body" };
    return null;
}

/**
 * Parses voice language switch commands:
 * "перемкнути на російську", "мова рус", "перемкнути на українську", "мова укр"
 */
export function parseLanguageSwitchCommand(transcript) {
    const t = norm(transcript);
    if (!t) return null;
    if (/(російськ[ауі]|русск[ийаю]|мова\s+рус|язык\s+рус|на\s+русский)/.test(t)) {
        return { lang: "ru-RU" };
    }
    if (/(українськ[ауі]|украинск[ийаю]|мова\s+укр|язык\s+укр|на\s+украинский)/.test(t)) {
        return { lang: "uk-UA" };
    }
    return null;
}

/**
 * Parses voice insert after/before word commands:
 * "вставити після слово тиск перевірити тиск фреону"
 * "вставити перед слово компресор новий"
 */
export function parseInsertAroundWordCommand(transcript) {
    const raw = (transcript || "").trim();
    if (!raw) return null;

    const afterMatch = raw.match(
        /^(?:вставити|добавити|додати|вставить)\s+(?:після|после)\s+(?:слова|слово)?\s*(\S+)\s+(.+)$/i
    );
    if (afterMatch?.[1] && afterMatch?.[2]) {
        return {
            position: "after",
            anchorWord: afterMatch[1].trim(),
            content: afterMatch[2].trim(),
        };
    }

    const beforeMatch = raw.match(
        /^(?:вставити|добавити|додати|вставить)\s+(?:перед|до)\s+(?:слова|слово)?\s*(\S+)\s+(.+)$/i
    );
    if (beforeMatch?.[1] && beforeMatch?.[2]) {
        return {
            position: "before",
            anchorWord: beforeMatch[1].trim(),
            content: beforeMatch[2].trim(),
        };
    }

    return null;
}

/**
 * Parses voice replacement commands such as:
 * "замінити на компресор", "замінити на тихо гуде", "замінити гуде на тріщить"
 */
export function parseReplaceWordCommand(transcript) {
    const raw = (transcript || "").trim();
    if (!raw) return null;

    const betweenMatch = raw.match(/^(?:замінити|заменить|поміняти)\s+(.+?)\s+(?:на)\s+(.+)$/i);
    if (betweenMatch?.[1] && betweenMatch?.[2]) {
        return {
            targetPhrase: betweenMatch[1].trim(),
            replacement: betweenMatch[2].trim(),
        };
    }

    const toMatch = raw.match(/^(?:замінити на|заменить на|поміняти на)\s+(.+)$/i);
    if (toMatch?.[1]) {
        return {
            targetPhrase: null,
            replacement: toMatch[1].trim(),
        };
    }

    return null;
}

/**
 * Parses paragraph jump, select, or delete commands:
 * "абзац 3", "останній абзац", "виділити абзац 2", "стерти абзац 2", "стерти останній абзац"
 */
export function parseParagraphCommand(transcript) {
    const t = norm(transcript);
    if (!t) return null;

    const isDelete = /(стерт[иі]|видалит[иі]|удал[иіть]|прибрат[иі])/.test(t);
    const isSelect = /(виділит[иі]|выделит[иі]|підсвітит[иі])/.test(t);
    const hasPara = /(абзац|абзацу|абзаца)/.test(t);
    if (!hasPara) return null;

    const isLast = /(останн[ійєі]|последн[ийе])/.test(t);
    const num = parseVoiceNumber(t);

    if (isDelete) {
        if (isLast) return { action: "delete_last" };
        if (num && num >= 1) return { action: "delete_index", index: num };
    } else if (isSelect) {
        if (isLast) return { action: "select_last" };
        if (num && num >= 1) return { action: "select_index", index: num };
    } else {
        if (isLast) return { action: "jump_last" };
        if (num && num >= 1) return { action: "jump_index", index: num };
    }
    return null;
}

/**
 * Parses commands like "стерти 2 слова", "стерти 15 слів", "стерти 20 слов", "стерти слово",
 * or colloquial ASR variants like "стерти слова", "стерти слів".
 */
export function parseDeleteWordsCommand(transcript) {
    const t = norm(transcript);
    if (!t) return null;
    const hasDeleteWord = /(стерт[иі]|видалит[иі]|удал[иіть]|прибрат[иі]|убер[иіть])/.test(t);
    const hasWordNoun = /(слов[оаів]|слово|слова|слов)/.test(t);
    if (!hasDeleteWord || !hasWordNoun) return null;

    const num = parseVoiceNumber(t);
    if (num && num >= 1 && num <= 20) {
        return { count: num };
    }
    if (/\b(останнє слово|слово|слова|слів|последнее слово|слово|слова|слов)\b/.test(t)) {
        return { count: 1 };
    }
    return null;
}

/**
 * Matches voice line navigation commands such as:
 * "рядок 1", "рядок 20", "рядок 345", "рядок 500", "строка 12"
 */
/**
 * Parses voice commands inside Media space, e.g.:
 * "обрати файл 2", "файл 1", "вибрати 3", "наступний файл", "попередній файл"
 */
export function parseMediaIndexCommand(transcript) {
    const t = norm(transcript);
    if (!t) return null;

    if (/(наступн[ійий]\s+файл|наступн[ійий]\s+медіа|следующ[ийе]\s+файл)/.test(t)) {
        return { action: "next" };
    }
    if (/(попередн[ійий]\s+файл|попередн[ійий]\s+медіа|предыдущ[ийе]\s+файл)/.test(t)) {
        return { action: "prev" };
    }

    const hasFileNoun = /(файл|файлу|файли|медіа|медиа|картинк[ауи]|зображенн[яя]|фото|позиц[іяію]|номер)/.test(t);
    const hasSelectVerb = /(обрат[иі]|вибрат[иі]|выбрат[иі]|відкрит[иі]|открыт[иі]|обер[иі]|вибер[иі])/.test(t);
    const num = parseVoiceNumber(t);
    if (num && num >= 1 && (hasFileNoun || hasSelectVerb || t.split(/\s+/).length <= 2)) {
        return { action: "select_index", index: num };
    }
    return null;
}

/**
 * Parses voice commands inside Settings space to change season theme, editor theme,
 * background preset, or contact/Telegram fields.
 */
export function parseSettingsVoicePatch(transcript) {
    const raw = String(transcript || "").trim();
    const t = norm(raw);
    if (!t) return null;

    if (/(зимов[ауі]|зима|зиму|зимн[яуюий]|winter)/.test(t) && /(сезон|тема|theme|season)/.test(t)) {
        return { patch: { themeSeason: "winter", activeSeason: "winter" }, summary: "Сезонну тему задано: зима" };
    }
    if (/(веснян[ауі]|весна|весну|spring)/.test(t) && /(сезон|тема|theme|season)/.test(t)) {
        return { patch: { themeSeason: "spring", activeSeason: "spring" }, summary: "Сезонну тему задано: весна" };
    }
    if (/(літн[яюі]|літо|summer)/.test(t) && /(сезон|тема|theme|season)/.test(t)) {
        return { patch: { themeSeason: "summer", activeSeason: "summer" }, summary: "Сезонну тему задано: літо" };
    }
    if (/(осінн[яюі]|осінь|autumn|fall)/.test(t) && /(сезон|тема|theme|season)/.test(t)) {
        return { patch: { themeSeason: "autumn", activeSeason: "autumn" }, summary: "Сезонну тему задано: осінь" };
    }

    if (/(темн[ауі]\s+тема|темна\s+адмінка|dark\s+theme|темн[ийая]\s+редактор)/.test(t)) {
        return { patch: { editorTheme: "dark", themeMode: "dark" }, summary: "Темну тему увімкнено" };
    }
    if (/(світл[ауі]\s+тема|світла\s+адмінка|light\s+theme|світл[ийая]\s+редактор)/.test(t)) {
        return { patch: { editorTheme: "light", themeMode: "light" }, summary: "Світлу тему увімкнено" };
    }

    const phoneMatch = raw.match(/(?:телефон|номер)\s+([+0-9()\s-]{7,20})/i);
    if (phoneMatch?.[1]) {
        const phone = phoneMatch[1].trim();
        return { patch: { phone, contactPhone: phone }, summary: `Оновлено телефон: ${phone}` };
    }

    return null;
}

export function parseLineJumpCommand(transcript) {
    const t = norm(transcript);
    if (!t) return null;
    const hasLineWord = /(рядок|рядка|рядку|строка|строку|линия|линию)/.test(t);
    if (!hasLineWord) return null;
    const digitMatch = t.match(/\b(\d{1,3})\b/);
    const num = digitMatch ? Number(digitMatch[1]) : parseVoiceNumber(t);
    if (!num || num < 1) return null;
    return { type: "jump_line", lineNumber: num };
}

/**
 * Smart punctuation formatting for dictated Ukrainian/Russian text.
 */
export function formatSmartPunctuation(prevText, spokenChunk) {
    const chunk = (spokenChunk || "").trim();
    if (!chunk) return prevText || "";

    const base = prevText || "";
    const trimmedEnd = base.trimEnd();
    const startsNew = !trimmedEnd;

    let formatted = chunk;
    const lowerChunk = chunk.toLowerCase();

    if (/^(чому|як|де|коли|хто|що|скільки|навіщо|чи|почему|как|где|когда|кто|что|сколько|зачем)\b/i.test(lowerChunk) && !startsNew && /[.!]$/.test(trimmedEnd)) {
        formatted = chunk.charAt(0).toUpperCase() + chunk.slice(1);
        return `${trimmedEnd}\n${formatted}`;
    }

    if (/^(але|однак|проте|тому|отже|наприклад|зокрема|крім того|до речі|но|однако|поэтому|например|кроме того)\b/i.test(lowerChunk) && trimmedEnd && !/[,;:\n]$/.test(trimmedEnd)) {
        const lastSentenceStart = Math.max(trimmedEnd.lastIndexOf("."), trimmedEnd.lastIndexOf("!"), trimmedEnd.lastIndexOf("?"), trimmedEnd.lastIndexOf("\n"));
        const currentSentenceLen = trimmedEnd.length - lastSentenceStart;
        if (currentSentenceLen > 22) {
            return `${trimmedEnd}, ${formatted}`;
        }
    }

    if (!trimmedEnd) {
        return formatted.charAt(0).toUpperCase() + formatted.slice(1);
    }

    if (/\n$/.test(base)) {
        return `${base}${formatted.charAt(0).toUpperCase()}${formatted.slice(1)}`;
    }

    if (/[.!?]$/.test(trimmedEnd)) {
        return `${trimmedEnd} ${formatted.charAt(0).toUpperCase()}${formatted.slice(1)}`;
    }

    return `${trimmedEnd} ${formatted}`;
}

/**
 * Matches voice commands for switching between two columns (with materials) and one column in blog search.
 */
export function parseSearchColumnsCommand(transcript) {
    const t = norm(transcript);
    if (!t) return null;
    if (/(дв[іе]\s+колонк[иі]|колонк[аи]\s+матеріал[іів]|матеріали|материалы|дві\s+колонки\s+та\s+матеріали)/.test(t)) {
        return { type: "two_columns" };
    }
    if (/(одна\s+колонк[ауі]|одна\s+колонка|одно\s+колонку|в\s+одну\s+колонку|одна\s+колонка\s+пошуку|одна колонка)/.test(t)) {
        return { type: "one_column" };
    }
    return null;
}

/**
 * Matches voice command to publish the currently selected/highlighted post in search.
 */
export function parsePublishSelectedCommand(transcript) {
    const t = norm(transcript);
    if (!t) return null;
    if (/(опублікуват[иі]\s+виділен[уі]|опублікуй\s+виділен[уі]|опублікувати\s+статтю|опублікуй|опубликовать|в\s+опубліковано|опубліковано)/.test(t)) {
        return { type: "publish_selected" };
    }
    return null;
}

export function parseSearchScrollCommand(transcript) {
    const t = norm(transcript);
    if (!t) return null;

    const isClose =
        t.includes("закрий пошук") ||
        t.includes("закрій пошук") ||
        t.includes("сховай пошук") ||
        t.includes("закрити пошук") ||
        t === "закрий список" ||
        t === "закрій список";
    if (isClose) return { type: "close" };

    const downRegex = /(вниз|вниз список|гортай вниз|скроль вниз|прокрути вниз|листай вниз|перегорни вниз|вниз на|на \d+ вниз)/i;
    const upRegex = /(вверх|вгору|вгору список|гортай вверх|гортай вгору|скроль вверх|скроль вгору|прокрути вверх|прокрути вгору|листай вверх|перегорни вверх|вверх на|вгору на|на \d+ вверх|на \d+ вгору)/i;

    const hasDown = downRegex.test(t) || /\bвниз\b/.test(t);
    const hasUp = upRegex.test(t) || /\b(вверх|вгору)\b/.test(t);

    if (!hasDown && !hasUp) return null;

    const count = parseVoiceNumber(t);
    const direction = hasDown && !hasUp ? "down" : hasUp && !hasDown ? "up" : hasDown ? "down" : "up";

    return {
        type: "scroll",
        direction,
        steps: count ? Math.min(Math.max(count, 1), 15) : null,
    };
}

export function matchArticleFromVoice(transcript, posts = []) {
    const t = norm(transcript);
    if (!t || !posts.length) return null;

    const hasArticleWord = /(статт[яію]|номер|пункт|позиц[іяію]|відкрий|открой|обери|выбери|прав[аи]|редагуй)/.test(t);
    const num = parseVoiceNumber(t);
    if (num && num >= 1 && num <= posts.length && (hasArticleWord || t.split(/\s+/).length <= 3)) {
        return { post: posts[num - 1], index: num - 1, reason: "number" };
    }

    const queryTokens = t.split(/\s+/).filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
    if (!queryTokens.length) return null;

    let bestScore = 0;
    let bestMatch = null;

    posts.forEach((post, idx) => {
        const titleStr = norm(typeof post.title === "string" ? post.title : post.title?.ua || post.title?.ru || "");
        const bodyStr = norm(typeof post.body === "string" ? post.body : post.body?.ua || post.body?.ru || "");
        const combined = `${titleStr} ${bodyStr}`.trim();
        if (!combined) return;

        let score = 0;
        if (titleStr && (titleStr.includes(t) || t.includes(titleStr))) {
            score += 12;
        }

        for (const tok of queryTokens) {
            if (titleStr.includes(tok)) score += 4;
            else if (bodyStr.includes(tok)) score += 1.5;
        }

        const normalizedScore = score / Math.max(1, queryTokens.length * 0.75);
        if (normalizedScore > bestScore && score >= 4) {
            bestScore = normalizedScore;
            bestMatch = { post, index: idx, reason: "title" };
        }
    });

    return bestMatch;
}

export function matchCommand(transcript, hints) {
    const t = norm(transcript);
    if (!t || t.length < 2) return null;

    let best = null;
    let bestLen = 0;

    for (const h of hints) {
        for (const p of h.phrases) {
            const np = norm(p);
            if (!np) continue;
            const hit =
                t === np ||
                t.endsWith(np) ||
                t.includes(np) ||
                (np.length >= 4 && np.includes(t) && t.length >= 4);
            if (hit && np.length >= bestLen) {
                best = h;
                bestLen = np.length;
            }
        }
    }
    return best;
}

export function matchWriteCommand(transcript) {
    return matchCommand(transcript, WRITE_COMMANDS);
}

/**
 * Parses voice log-source switch commands inside DevTools space:
 * "логи сервера", "логи бази", "логи сторінки"
 */
export function parseDevToolsLogSourceCommand(transcript) {
    const t = norm(transcript);
    if (!t) return null;
    if (/(лог[иі]?\s+сервер[ау]|серверн[іий]\s+лог[иі]?|буфер\s+сервер[ау]|лог[иі]?\s+бекенд[уа]|бекенд\s+лог[иі]?|лог[иі]?\s+процес[уа]|лог[иі]?\s+render|лог[иі]?\s+ренд[еа]р[ау]|журнал\s+сервер[ау])/.test(t)) {
        return { source: "server" };
    }
    if (/(лог[иі]?\s+баз[иі]|лог[иі]?\s+бд|поді[їі]\s+в\s+баз[іі]|баз[ау]\s+даних|лог[иі]?\s+монт?г[оу]|mongodb|mongo|журнал\s+баз[иі]|журнал\s+бд)/.test(t)) {
        return { source: "database" };
    }
    if (/(лог[иі]?\s+сторінк[иі]|лог[иі]?\s+вкладк[иі]|ця\s+сторінк[ау]|лог[иі]?\s+цієї\s+сторінк[иі]|лог[иі]?\s+симуляц[іїі]|лог[иі]?\s+клієнт[ау]|фронтенд\s+лог[иі]?|лог[иі]?\s+фронтенд[уа]|консол[ьяі]\s+сторінк[иі]|журнал\s+сторінк[иі])/.test(t)) {
        return { source: "page" };
    }
    return null;
}

export function parseDevToolsExpandCommand(transcript) {
    const t = norm(transcript);
    if (!t) return null;
    if (/(згорнут[ии]|згорн[иі]|зменшит[ии]|компактн[ауі]?\s+верс[ііяю]|компактн[ийая]\s+вигляд|свернуть)/.test(t) && /(панел[ьіі]|devtools|dev\s*tools|вікн[оау]|верс[ііяю]|вигляд)?/.test(t)) {
        return { action: "collapse" };
    }
    if (/(розгорнут[ии]|розгорн[иі]|збільшит[ии]|повн[ауі]?\s+верс[ііяю]|повн[ийая]\s+вигляд|на\s+весь\s+екран|більш[еі]?\s+детал[ейі]|детальн[іий]ше|развернуть|полная\s+версия)/.test(t)) {
        return { action: "expand" };
    }
    return null;
}


export function parseAgentSpaceCommand(transcript) {
    const clean = String(transcript || "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[.,!?;:"'«»()\[\]{}]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    if (!clean) return null;

    if (
        /^(?:відіслати повідомлення|надіслати повідомлення|відправити повідомлення|отправить сообщение|відіслати|надіслати|відправляй|отправляй|запускай|виконуй|поїхали|старт|send)$/i.test(
            clean
        )
    ) {
        return { action: "send" };
    }

    if (
        /^(?:підтвердити|підтверджую|підтвердити дію|підтвердити зміни|прийняти зміни|застосувати зміни|подтвердить|подтверждаю|принять изменения|схвалюю|згоден|давай|так роби|confirm|approve)$/i.test(
            clean
        )
    ) {
        return { action: "confirm" };
    }

    if (
        /^(?:відхилити|відхилити зміни|скасувати зміни|не треба|отклонить|отменить изменения|відміна|reject|cancel)$/i.test(
            clean
        )
    ) {
        return { action: "reject" };
    }

    if (
        /^(?:очистити запит|очистити чат|стерти запит|очистити поле|очистить запрос|очистить чат|clear)$/i.test(
            clean
        )
    ) {
        return { action: "clear" };
    }

    if (
        /^(?:новий танець|зміни танець|танцюй|інший танець|смени танец|танцуй|dance)$/i.test(
            clean
        )
    ) {
        return { action: "next_dance" };
    }

    return null;
}
