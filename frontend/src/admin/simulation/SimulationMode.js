// --- Стан для Медіа та Налаштувань ---
const [mediaItems, setMediaItems] = useState([]);
const [loadingMedia, setLoadingMedia] = useState(false);
const [uploadingMedia, setUploadingMedia] = useState(false);
const [selectedMediaId, setSelectedMediaId] = useState(null);
const mediaFileInputRef = useRef(null);

const [settingsForm, setSettingsForm] = useState({
    brand: {},
    tagline: {},
    phones: [],
    email: "",
    support_email: "",
    notify_email: "",
    telegram_bot_token: "",
    telegram_chat_id: "",
    theme_mode: "summer",
    admin_editor_theme: "default",
    admin_bg: "light",
    viber: "",
    telegram: "",
    address: {},
    hours: {},
});
const [loadingSettings, setLoadingSettings] = useState(false);
const [savingSettings, setSavingSettings] = useState(false);
const [settingsDirty, setSettingsDirty] = useState(false);

const fetchMedia = useCallback(async () => {
    setLoadingMedia(true);
    try {
        const res = await api.get("/admin/media");
        const list = Array.isArray(res.data)
            ? res.data
            : Array.isArray(res.data?.items)
              ? res.data.items
              : [];
        setMediaItems(list);
        if (list.length && !selectedMediaId) {
            setSelectedMediaId(list[0].id || list[0]._id);
        }
        setStatus(`Медіа — завантажено ${list.length} файлів`);
        return list;
    } catch (e) {
        toast.error(apiErrorText(e));
        setStatus("Медіа — помилка завантаження галереї");
        return [];
    } finally {
        setLoadingMedia(false);
    }
}, [selectedMediaId]);

const handleUploadMediaFile = useCallback(async (file) => {
    if (!file) return;
    setUploadingMedia(true);
    try {
        const fd = new FormData();
        fd.append("file", file);
        const res = await api.post("/admin/upload", fd);
        toast.success("Файл завантажено у медіабібліотеку");
        setStatus(`Завантажено: ${file.name}`);
        const createdId = res?.data?.id || null;
        const updated = await fetchMedia();
        if (createdId) setSelectedMediaId(createdId);
        else if (updated?.[0]) setSelectedMediaId(updated[0].id || updated[0]._id);
    } catch (e) {
        toast.error(apiErrorText(e));
        setStatus("Помилка завантаження файлу");
    } finally {
        setUploadingMedia(false);
        if (mediaFileInputRef.current) mediaFileInputRef.current.value = "";
    }
}, [fetchMedia]);

const handleDeleteMedia = useCallback(async (mediaId) => {
    if (!mediaId) {
        toast.error("Оберіть файл для видалення");
        return;
    }
    try {
        await api.delete(`/admin/media/${mediaId}`);
        toast.success("Файл видалено");
        setMediaItems((prev) => prev.filter((m) => (m.id || m._id) !== mediaId));
        if (selectedMediaId === mediaId) setSelectedMediaId(null);
        setStatus("Файл видалено з медіабібліотеки");
    } catch (e) {
        toast.error(apiErrorText(e));
        setStatus("Помилка видалення файлу");
    }
}, [selectedMediaId]);

const handleCopyMediaUrl = useCallback((mediaId) => {
    if (!mediaId) return;
    const base = process.env.REACT_APP_BACKEND_URL || window.location.origin;
    const url = `${base.replace(/\/$/, "")}/api/media/file/${mediaId}`;
    navigator.clipboard?.writeText(url);
    toast.success("Посилання скопійовано");
    setStatus("Скопійовано посилання на медіафайл");
}, []);

const fetchSettings = useCallback(async () => {
    setLoadingSettings(true);
    try {
        const res = await api.get("/admin/settings");
        const data = res.data || {};
        setSettingsForm((prev) => ({ ...prev, ...data }));
        setSettingsDirty(false);
        setStatus("Налаштування — актуальні дані завантажено");
        return data;
    } catch (e) {
        toast.error(apiErrorText(e));
        setStatus("Налаштування — помилка завантаження");
        return null;
    } finally {
        setLoadingSettings(false);
    }
}, []);

const patchSettingsForm = useCallback((patch) => {
    setSettingsDirty(true);
    setSettingsForm((prev) => ({ ...prev, ...patch }));
}, []);

const saveSettings = useCallback(async (customForm = null) => {
    const payload = customForm || settingsForm;
    setSavingSettings(true);
    try {
        await api.put("/admin/settings", payload);
        setSettingsDirty(false);
        toast.success("Налаштування збережено");
        setStatus("Налаштування збережено на сервері");
    } catch (e) {
        toast.error(apiErrorText(e));
        setStatus("Помилка збереження налаштувань");
    } finally {
        setSavingSettings(false);
    }
}, [settingsForm]);

const runTelegramTest = useCallback(async () => {
    try {
        await api.put("/admin/settings", settingsForm);
        await api.post("/admin/telegram-test");
        toast.success("Тестове повідомлення надіслано в Telegram");
        setStatus("Telegram — тестове повідомлення надіслано");
    } catch (e) {
        toast.error(apiErrorText(e));
        setStatus("Telegram — помилка тестового повідомлення");
    }
}, [settingsForm]);
