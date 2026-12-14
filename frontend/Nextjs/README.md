# Elite Master — публічний сайт (Next.js)

Публічна частина на **Next.js 14**. Адмінка, симуляція, AI-агент і бекенд **не змінювались**.

## Нові сторінки після публікації в адмінці

Файли генерувати **не потрібно**. CMS:

- `GET /api/pages/by-slug/{slug}` → `/{slug}`
- home → `/`
- блог: `/blog`, `/blog/[slug]`

Опублікували в адмінці → доступно на Next.

## Запуск

```bash
cd Nextjs
cp .env.example .env.local
npm install
npm run dev
```

Env: `NEXT_PUBLIC_BACKEND_URL=https://your-backend.up.railway.app`

## Деплой

- Окремий сервіс для папки Nextjs
- www → Next.js
- /admin лишається на CRA frontend
- Додайте origin Next у CORS_ORIGINS бекенду


## Railway

У сервісі вистав:

- **Root Directory:** `Nextjs` (або `frontend/Nextjs`, якщо так лежить у репо)
- **Build:** `npm install && npm run build`
- **Start:** `npm run start`
- **Env:** `NEXT_PUBLIC_BACKEND_URL=https://elite-master-backend-production.up.railway.app`
