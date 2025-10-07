# 🎁 Telegram Wishlist Bot

Приложение для создания и публикации вишлистов через Telegram Mini App.

## 🚀 Возможности

- ✅ Создание и управление вишлистами
- 🔗 Публикация вишлистов по коротким ссылкам
- 🎯 Бронирование подарков друзьями
- 🔐 Аутентификация через Telegram
- 📱 Нативный интерфейс Telegram Mini App

## 🛠 Технологический стек

### Frontend
- Vue 3 (Composition API)
- TypeScript
- Vite
- Tailwind CSS
- Pinia (State Management)
- Telegram WebApp SDK

### Backend
- Bun
- Hono (Web Framework)
- PostgreSQL
- Prisma ORM
- JWT Authentication
- Telegram Bot API

## 📦 Структура проекта

```plaintext
telegram-wishlist/
├── frontend/              # Vue 3 + Vite + TypeScript
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── backend/               # Bun + Hono + Prisma
│   ├── src/
│   │   ├── index.ts       # Entry point
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   └── middleware/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── package.json
│   └── tsconfig.json
├── shared/                # Shared types
│   ├── types.ts
│   └── package.json
└── README.md
```

## 🚀 Быстрый старт

### Требования

- [Bun](https://bun.sh) >= 1.0
- [Node.js](https://nodejs.org) >= 18 (для frontend)
- PostgreSQL >= 14
- Telegram Bot Token

### Backend
```bash
cd backend

# Установка зависимостей
bun install

# Настройка .env
cp .env.example .env
# Отредактируйте .env и добавьте свои данные

# Применение схемы БД
bun run db:push

# Генерация Prisma Client
bun run db:generate

# Запуск dev сервера
bun run dev

# Backend будет доступен на http://localhost:3000
```

### Frontend
```bash
cd frontend

# Установка зависимостей
npm install
# или
bun install

# Настройка .env
cp .env.example .env
# Отредактируйте .env

# Запуск dev сервера
npm run dev

# Frontend будет доступен на http://localhost:5173
```

## 📝 API Endpoints

### Authentication
- **POST** `/api/auth/login` - Логин через Telegram
- **GET** `/api/auth/me` - Получить текущего пользователя

### Wishlists
- **GET** `/api/wishlists/my` - Мои вишлисты
- **POST** `/api/wishlists` - Создать вишлист
- **GET** `/api/wishlists/:slug` - Получить вишлист по ссылке
- **PUT** `/api/wishlists/:id` - Обновить вишлист
- **DELETE** `/api/wishlists/:id` - Удалить вишлист

### Items
- **POST** `/api/wishlists/:wishlistId/items` - Добавить подарок
- **PUT** `/api/wishlists/items/:id` - Обновить подарок
- **DELETE** `/api/wishlists/items/:id` - Удалить подарок
- **POST** `/api/wishlists/items/:id/reserve` - Забронировать подарок
- **DELETE** `/api/wishlists/items/:id/reserve` - Отменить бронирование

## 💡 Соглашение по коммитам

Для упрощения работы с историей изменений используйте следующие префиксы в сообщениях коммитов:

- **feat:** добавление новой функциональности
- **fix:** исправление багов
- **docs:** изменения в документации
- **style:** исправления, не влияющие на логику (например, форматирование)
- **refactor:** рефакторинг кода без изменения функциональности
- **test:** добавление или обновление тестов
- **chore:** обновление зависимостей, конфигураций и прочие задачи

Пример:
```bash
git commit -m "feat: добавлена возможность бронирования подарков"
```