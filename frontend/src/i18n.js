import { createContext, useContext, useEffect, useState } from "react";

const LangContext = createContext(null);

export function LangProvider({ children }) {
    const [lang, setLangState] = useState(() => localStorage.getItem("lang") || "ua");

    const setLang = (l) => {
        localStorage.setItem("lang", l);
        setLangState(l);
    };

    useEffect(() => {
        document.documentElement.lang = lang === "ua" ? "uk" : "ru";
    }, [lang]);

    const pick = (obj) => {
        if (obj == null) return "";
        if (typeof obj === "string") return obj;
        return obj[lang] ?? obj.ua ?? "";
    };

    return (
        <LangContext.Provider value={{ lang, setLang, pick }}>
            {children}
        </LangContext.Provider>
    );
}

export const useLang = () => useContext(LangContext);

export const STR = {
    callMaster: { ua: "Викликати майстра", ru: "Вызвать мастера" },
    callUs: { ua: "Зателефонувати", ru: "Позвонить" },
    menu: { ua: "Меню", ru: "Меню" },
    close: { ua: "Закрити", ru: "Закрыть" },
    allServices: { ua: "Всі послуги", ru: "Все услуги" },
    ourServices: { ua: "Наші послуги", ru: "Наши услуги" },
    contacts: { ua: "Контакти", ru: "Контакты" },
    navHome: { ua: "Головна", ru: "Главная" },
    workingHours: { ua: "Графік роботи", ru: "График работы" },
    address: { ua: "Адреса", ru: "Адрес" },
    phone: { ua: "Телефон", ru: "Телефон" },
    email: { ua: "Email", ru: "Email" },
    messengers: { ua: "Viber / Telegram", ru: "Viber / Telegram" },
    formName: { ua: "Ваше ім'я", ru: "Ваше имя" },
    formPhone: { ua: "Телефон", ru: "Телефон" },
    formAppliance: { ua: "Техніка", ru: "Техника" },
    formChoose: { ua: "Оберіть техніку", ru: "Выберите технику" },
    formMessage: { ua: "Коротко про проблему", ru: "Коротко о проблеме" },
    formSubmit: { ua: "Надіслати заявку", ru: "Отправить заявку" },
    formSending: { ua: "Надсилаємо…", ru: "Отправляем…" },
    formSuccess: {
        ua: "Дякуємо! Заявку прийнято — зателефонуємо найближчим часом.",
        ru: "Спасибо! Заявка принята — позвоним в ближайшее время.",
    },
    formError: {
        ua: "Не вдалося надіслати. Зателефонуйте нам, будь ласка.",
        ru: "Не удалось отправить. Позвоните нам, пожалуйста.",
    },
    formRequired: { ua: "Заповніть ім'я та телефон", ru: "Заполните имя и телефон" },
    appliances: [
        { value: "washing", label: { ua: "Пральна машина", ru: "Стиральная машина" } },
        { value: "fridge", label: { ua: "Холодильник", ru: "Холодильник" } },
        { value: "ac", label: { ua: "Кондиціонер", ru: "Кондиционер" } },
        { value: "dishwasher", label: { ua: "Посудомийна машина", ru: "Посудомоечная машина" } },
        { value: "other", label: { ua: "Інше", ru: "Другое" } },
    ],
    notFoundTitle: { ua: "Сторінку не знайдено", ru: "Страница не найдена" },
    notFoundText: {
        ua: "Схоже, такої сторінки не існує. Перейдіть на головну або зателефонуйте нам — підкажемо, що робити.",
        ru: "Похоже, такой страницы не существует. Перейдите на главную или позвоните нам — подскажем, что делать.",
    },
    toHome: { ua: "На головну", ru: "На главную" },
    more: { ua: "Детальніше", ru: "Подробнее" },
    blog: { ua: "Поради", ru: "Советы" },
    blogTitle: { ua: "Корисні поради від майстрів", ru: "Полезные советы от мастеров" },
    blogEmpty: { ua: "Статті скоро з'являться.", ru: "Статьи скоро появятся." },
    readArticle: { ua: "Читати", ru: "Читать" },
    backToBlog: { ua: "Всі статті", ru: "Все статьи" },
    formCtaTitle: { ua: "Техніка зламалась? Викличте майстра", ru: "Техника сломалась? Вызовите мастера" },
    reviewName: { ua: "Ваше ім'я", ru: "Ваше имя" },
    reviewText: { ua: "Ваш відгук", ru: "Ваш отзыв" },
    reviewRating: { ua: "Оцінка (необов'язково)", ru: "Оценка (необязательно)" },
    reviewNoRating: { ua: "Без оцінки", ru: "Без оценки" },
    reviewSubmit: { ua: "Надіслати відгук", ru: "Отправить отзыв" },
    reviewSuccess: { ua: "Дякуємо за відгук! Він з'явиться на сайті після перевірки.", ru: "Спасибо за отзыв! Он появится на сайте после проверки." },
    reviewError: { ua: "Не вдалося надіслати відгук. Спробуйте пізніше.", ru: "Не удалось отправить отзыв. Попробуйте позже." },
    reviewRequired: { ua: "Заповніть ім'я та відгук (від 10 символів)", ru: "Заполните имя и отзыв (от 10 символов)" },
    formCtaText: {
        ua: "Залиште заявку — передзвонимо протягом 15 хвилин і домовимось про візит.",
        ru: "Оставьте заявку — перезвоним в течение 15 минут и договоримся о визите.",
    },
    freeVisit: { ua: "Виїзд по Києву за 2 години", ru: "Выезд по Киеву за 2 часа" },
    noWeekends: { ua: "Без вихідних, 9:00–20:00", ru: "Без выходных, 9:00–20:00" },
    warranty: { ua: "Гарантія до 12 місяців", ru: "Гарантия до 12 месяцев" },
    langLabel: { ua: "Укр", ru: "Рус" },
};

export const MENU = [
    { label: { ua: "Про нас", ru: "О нас" }, link: "/" },
    {
        label: { ua: "Ремонт у районах", ru: "Ремонт в районах" },
        link: "/remont",
        children: [
            { label: { ua: "Ремонт кондиціонерів", ru: "Ремонт кондиционеров" }, link: "/remont/remont-condicioners-kiev" },
            { label: { ua: "Ремонт холодильників", ru: "Ремонт холодильников" }, link: "/remont/refrigerator-kiev" },
            { label: { ua: "Ремонт посудомийних машин", ru: "Ремонт посудомоечных машин" }, link: "/remont/dishwashing-machine-kiev" },
            { label: { ua: "Лівий берег", ru: "Левый берег" }, link: "/remont/levij" },
            { label: { ua: "Правий берег", ru: "Правый берег" }, link: "/remont/pravij" },
        ],
    },
    { label: { ua: "Ціни", ru: "Цены" }, link: "/cena-na-remont-washing-machine-kiev" },
    { label: { ua: "Контакти", ru: "Контакты" }, link: "/contacts" },
    { label: { ua: "Відгуки", ru: "Отзывы" }, link: "/reviews" },
    {
        label: { ua: "Марка", ru: "Марка" },
        link: "/remont-washing-mashin",
        children: [
            { label: { ua: "Ремонт Bosch", ru: "Ремонт Bosch" }, link: "/remont-washing-mashin/bosch-kiev" },
            { label: { ua: "Ремонт Samsung", ru: "Ремонт Samsung" }, link: "/remont-washing-mashin/samsung-kiev" },
            { label: { ua: "Ремонт LG", ru: "Ремонт LG" }, link: "/remont-washing-mashin/lg-kiev" },
            { label: { ua: "Ремонт Siemens", ru: "Ремонт Siemens" }, link: "/remont-washing-mashin/siemens-kiev" },
            { label: { ua: "Ремонт Miele", ru: "Ремонт Miele" }, link: "/remont-washing-mashin/miele-kiev" },
        ],
    },
];
