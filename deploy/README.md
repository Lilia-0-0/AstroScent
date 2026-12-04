# Деплой проекта Celestia

## 1. Схема архитектуры проекта

Браузер пользователя → Nginx (порт 443, HTTPS) →
  ├── / (фронтенд) → Frontend (React + Vite, порт 80 внутри контейнера)
  └── /api/ (бэкенд) → Backend (Node.js + Express, порт 5000) → PostgreSQL (локальная база данных)

## 2. Таблица сервисов

| Сервис | Технология | Внутренний порт | Роль в продакшене |
|--------|------------|-----------------|-------------------|
| frontend | React + Vite | 80 | раздача статики через nginx (файлы из /usr/share/nginx/html) |
| backend | Node.js + Express | 5000 | API-сервер (server.cjs) |
| nginx | Nginx | 80, 443 | reverse proxy + SSL termination |
| db | PostgreSQL 15 | 5432 | локальная БД в Docker volume |

## 3. Переменные окружения и секреты

| Имя переменной | Где используется | Секрет? |
|----------------|------------------|---------|
| DB_USER | backend (.env) | Нет |
| DB_PASSWORD | backend (.env) | Да |
| DB_HOST | backend (.env) | Нет |
| DB_PORT | backend (.env) | Нет |
| DB_NAME | backend (.env) | Нет |
| JWT_SECRET | backend (.env, server.cjs) | Да |

> ⚠️ Файл `.env` добавлен в `.gitignore` и не попадает в репозиторий.

## 4. Команды для запуска и остановки

```bash
# Запуск проекта (сборка + запуск)
cd deploy
docker compose up --build -d

# Остановка проекта
docker compose down

# Просмотр логов
docker compose logs -f backend

# Проверка статуса контейнеров
docker compose ps
