# Кінотеатр API · ДЗ 4

NestJS + TypeORM + PostgreSQL + JWT (без Passport).

## Команди

| Що зробити | Команда |
|---|---|
| встановити залежності | `npm install` |
| підняти PostgreSQL | `docker compose up -d` |
| застосувати міграції | `npm run migration:run` |
| засіяти базу й створити адміністратора | `npm run seed` |
| запустити в режимі розробки | `npm run start:dev` |
| e2e-тести | `npm run test:e2e` |

Swagger: http://localhost:3000/docs

e2e-тести самі створюють базу `kino_e2e` поруч із основною і накочують на неї міграції (`test/prepare-database.ts`), тому перед ними достатньо `docker compose up -d`.

## `.env`

```env
PORT=3000

DB_HOST=localhost
DB_PORT=5444
DB_USER=kino
DB_PASSWORD=change-me
DB_NAME=kino

ACCESS_TOKEN_SECRET=replace-with-a-long-random-secret
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_DAYS=14

ADMIN_EMAIL=admin@kino.local
ADMIN_PASSWORD=KinoAdmin-2031
```

## Перший адміністратор

Задайте `ADMIN_EMAIL` і `ADMIN_PASSWORD` у `.env` і запустіть `npm run seed`. Скрипт створить користувача з роллю `admin` (повторний запуск його не дублює). Реєстрація через API завжди дає роль `user`.

## Доступ

| Декоратор | Значення |
|---|---|
| `@Anonymous()` | маршрут без токена |
| `@Authenticated()` | будь-який користувач з токеном (+ Swagger: Bearer, 401) |
| `@AdminOnly()` | лише `admin` (+ Swagger: Bearer, 401, 403) |
| `@RequestUser()` | користувач з токена в параметрах обробника |

`JwtGuard` і `RoleGuard` — власні `CanActivate`, зареєстровані через `APP_GUARD`. Скасувати чуже бронювання не дає `BookingsService` (403), адміністратор може скасувати будь-яке.

Refresh-токен — 40 випадкових байтів, у базі тільки SHA-256. Ротація — один `DELETE … WHERE token_hash = $1 AND expires_at > now() RETURNING user_id`.

## Міграції

`CatalogTables` → `BookingTables` → `AuthTables` (користувачі, refresh-токени, `bookings.user_id`; наявні бронювання видаляються).
