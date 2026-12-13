# Next.js Starter — Elite Master (Крок 1)

Архів містить перші файли для Next.js (App Router) з SSR/ISR та ендпоінтом ревалідації:
- `next.config.mjs` — налаштування зображень
- `lib/site-api.js` — завантаження сторінок, налаштувань і блогу з бекенду з ISR (`revalidate: 3600` та тегами)
- `app/api/revalidate/route.js` — endpoint для ревалідації кешу після створення/оновлення сторінок чи статей
- `app/[[...slug]]/page.js` — динамічний маршрут під головну та довільні сторінки/підсторінки з `generateMetadata`

## Змінні оточення для сервісу Next.js у Railway
- `BACKEND_URL` — URL вашого бекенду (наприклад, `https://...` або `http://localhost:8000`)
- `NEXT_PUBLIC_SITE_URL` — публічний домен сайту (наприклад, `https://www.elite-master.com.ua`)
- `REVALIDATE_SECRET` — секретний ключ для виклику `/api/revalidate`
