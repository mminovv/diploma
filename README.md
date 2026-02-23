# Ticket Router (Next.js + Bun + SQLite/PG)

Веб-приложение для приёма заявок с автоназначением исполнителей по категориям. Стек: Next.js (App Router), Tailwind v4, Bun, Drizzle ORM. Локально — SQLite, на проде можно подключить Supabase (Postgres). Готово к деплою на Vercel.

## Быстрый старт (локально)

```bash
bun install          # зависимости
cp .env.example .env # настройте DATABASE_URL / AUTH_SECRET
bun run db:push      # применить миграции в SQLite
bun run seed         # заполнить демо-данные
bun dev              # http://localhost:3000
```

Демо-аккаунты после `seed`:
- client / client123 (роль client)
- executor / exec123 (роль executor)
- admin / admin123 (роль admin)

## Скрипты
- `bun dev` — локальная разработка
- `bun run db:push` — синхронизация схемы (Drizzle Kit)
- `bun run seed` — демо-данные (пользователи, категории)
- `bun run build` / `bun start` — прод

## Окружение
- `DATABASE_URL`  
  - локально: `file:./local.sqlite` (по умолчанию)  
  - Supabase: строка postgres, например `postgres://USER:PASSWORD@HOST:6543/postgres?sslmode=require`
- `DATABASE_AUTH_TOKEN` — для libSQL/Turso (не нужно для Supabase/Postgres и локального файла)
- `AUTH_SECRET` — секрет для подписи JWT сессий

## Деплой на Vercel (Supabase)
1. В проекте Supabase возьмите строку подключения (Settings → Database → Connection string → URI, обязательно с `?sslmode=require`).
2. Vercel → Settings → Environment Variables:  
   - `DATABASE_URL` = postgres URI Supabase  
   - `AUTH_SECRET` = любой случайный секрет (64+ символов).  
   `DATABASE_AUTH_TOKEN` не нужен.
3. Framework Preset: Next.js; Build Command: `bun run build` (или штатный `next build` — Bun его подменит).
4. Примените миграции под прод-базу:  
   ```bash
   DATABASE_URL="postgres://..." bun run db:push
   ```
5. При желании прогоните сиды в Supabase:  
   ```bash
   DATABASE_URL="postgres://..." bun run seed
   ```

## Функциональность
- Роли: клиент, исполнитель, админ.
- Клиент создаёт заявку и выбирает категорию — исполнитель назначается автоматически по категории.
- Исполнитель и админ меняют статус «Новая» ↔ «Выполнена».
- Защищённые маршруты `/dashboard`, API `/api/tickets*`; редиректы через middleware.

## Структура
- `src/db/schema.ts` — схема SQLite (Drizzle)
- `src/db/client.ts` — libSQL клиент (SQLite/Turso)
- `src/lib/*` — auth (JWT cookie), запросы к БД
- `src/app/(auth)/login` — страница входа
- `src/app/dashboard` — основной UI по ролям
- `scripts/seed.ts` — сиды
