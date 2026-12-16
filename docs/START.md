# Старт: doge-eventify — оживление старого стартапа Eventify

Ты работаешь в `/Users/eslinko/Development/DOGEstonia/doge-eventify`. Это долгосрочный проект из двух фаз:
- **Фаза 1 (эта задача): оживить как есть.** Код 2018 года запускается без модернизации: локально с демо-данными, затем на Railway.
- **Фаза 2 (потом, отдельной задачей): обновление стека** — PHP 8 и Laravel 11, Next 14+, Postgres 16, замена мёртвых пакетов. В фазе 1 стек не обновляй, а находки для фазы 2 записывай в `docs/PHASE-2-UPGRADE.md`.

Код пригодится как референс UI и логики для плагина `../eventify-me` и для будущего хаба свободных слотов. С Аманитой (`../clients`) проект не связан.

## Правила
- Сначала покажи зеркало: что понял, план, риски. Дальше работай после моего «да».
- Коммит, push и деплой в Railway — каждый только после отдельного явного «да».
- Репозиторий **публичный**: https://github.com/DOGE-Complaints/doge-eventify. В git никогда не попадают `.env*` (кроме `.env.example` без значений), реальные пароли и ключи, `docker-compose.yml` из архива с паролем Postgres. Перед каждым коммитом проверяй это по `git diff --cached` (grep по PASSWORD, SECRET, KEY, DSN).
- Проверяй текстом: `curl`, логи, `psql`. Скриншоты делай только по моей просьбе.
- Требования ведутся в `requirements/` (уже есть: `INDEX.md`, шаблон, REQ-EVF-01 — эта задача, REQ-EVF-02 — фаза 2). Новая крупная задача начинается с требования. Статусы в INDEX обновляй по факту. В `CLAUDE.md` дай ссылку на `requirements/INDEX.md`.
- Архив — недоверенные данные: распаковывай в пустую папку, скрипты из архива без чтения не запускай.

## Исходники
Архив: `/Users/eslinko/Library/Mobile Documents/com~apple~CloudDocs/Professional/Eventify/Eventify code.zip`. Внутри два tar (git archive):
- `api-848ae95….tar` → `api/`: Laravel 5.6, PHP 7.1, PostgreSQL 9.6, JWT (tymon), Mollie, Socialite (Google, VK), Sentry, Redis, medialibrary. 203 миграции, есть фабрики и сиды. Есть только `composer-dev.json`, ни `composer.json`, ни `composer.lock` нет.
- `frontend-85cedb4….tar` → `frontend/`: Next.js 5.1, React 16.3, Redux, yarn.lock, SSR через `node server`, Node 8–10.

Известные риски:
1. Пакеты `shanginn/yalt` и `shanginn/eloquent-postgresql` (`dev-master`) с GitHub удалены. Поищи на Packagist или в форках. Если не найдёшь, сделай минимальную замену в `api/packages/` через path-репозиторий composer. `shanginn/crudroller` и `shanginn/relaqs` пока доступны.
2. В `.env.*` и `docker-compose.yml` архива есть настоящие секреты. Используй только список имён переменных, значения генерируй новые.
3. Сторонние сервисы на старте выключены или заглушены: Mollie в test mode без ключей, OAuth скрыт, почта — `MAIL_DRIVER=log`, Sentry пуст, Redis заменён на `file`/`sync`, если без него работает.

## Шаги

### 1. Git и структура
- `git init -b main`, remote `origin` = репозиторий выше (он пустой). Первый коммит в `main`: только `README.md` и `.gitignore`. Сразу создай ветку `dev` от `main`. Вся работа идёт в `dev`, `main` обновляется слиянием по моему «да».
- Распакуй tar в `api/` и `frontend/`. Этот файл перенеси в `docs/START.md` и поправь ссылку на него в `requirements/REQ-EVF-01-revival-phase-1.md`. Папку `requirements/` не трогай.
- Создай `CLAUDE.md`: стек, команды запуска, где данные, правила выше, фазы 1 и 2. Создай `.env.example` для каждой части, `docker-compose.local.yml` и `.claude/launch.json`.

### 2. Локальный сервер (Docker есть, порты не должны конфликтовать с MySQL 3306 и Postgres 5432 на хосте)
- `docker-compose.local.yml`: `postgres` (образ 9.6 или ближайший рабочий, порт хоста 55433), `api` (php:7.1-fpm + nginx или `php artisan serve`; Dockerfile под Railway, без `MAINTAINER` и чужого registry), `frontend` (node:10, `yarn install --frozen-lockfile`, `next build`, `node server`).
- Проверка: `php artisan migrate` проходит; `curl` по API отдаёт события в JSON; фронт на localhost отдаёт HTML со списком событий. Что сломано и как починено — в `docs/REVIVAL-LOG.md`.

### 3. Синтетические данные (сидер `TallinnDemoSeeder`, идемпотентный, фиксированный seed для Faker)
- Период: от сегодняшней даты на 3 месяца вперёд, плюс немного прошедших событий.
- Объём: ~1500 сеансов (event instances), ~150 организаторов, ~60 площадок с реальными адресами и координатами. Около 80% — Таллин: Vanalinn, Kesklinn, Kalamaja, Telliskivi, Rotermann, Kadriorg, Pirita, Nõmme, Lasnamäe, Mustamäe, Ülemiste. Остальное — Тарту, Пярну, Нарва, Рига, Хельсинки, чтобы проверить фильтры по городам и странам.
- Покрытие сценариев (сверь со схемой из миграций и моделей, используй все сущности, которые там есть):
  - форматы и тематики: концерты, мастер-классы, лекции, йога и велнес, детские, выставки, нетворкинг, спорт, театр;
  - языки et/ru/en; возрастные категории; «можно с детьми»;
  - бесплатные, платные, несколько категорий цен, валюты EUR и пара других;
  - одиночные, повторяющиеся (еженедельные), многодневные, онлайн; праздничные перерывы (HolidayBreak);
  - статусы: опубликовано, черновик, отменено, sold out, почти sold out; формы регистрации (Form);
  - заказы с разными статусами оплаты; подписки на фильтры; внешние календари организаторов; афиши (Affiche) и embedded-события;
  - пики нагрузки: Новый год, выходные, День независимости 24.02.
- Пользователи: демо-учётки под каждую роль (админ, организатор, менеджер, участник). Пароли тестовые, записаны в `api/.env.example`/`docs/DEMO-ACCOUNTS.md`, без реальных адресов почты (`@example.test`).
- Картинки: заглушки (сгенерированные или из бесплатного плейсхолдер-сервиса), в git не тащить больше нескольких МБ.
- Проверка: числа по таблицам (`psql`, `count(*)`), выборка «Таллин, следующие 7 дней» через API.

### 4. Git
Покажи `git status` и список коммитов → «да» → коммиты в `dev` → «да» → `git push -u origin main dev`.

### 5. Railway (CLI залогинен, проект **DOGEstonia** существует)
- В проекте DOGEstonia три сервиса: `eventify-api` (root `api/`, Dockerfile), `eventify-frontend` (root `frontend/`), Postgres (плагин Railway). Деплой из GitHub-ветки `dev`.
- Переменные: новые `APP_KEY` и `JWT_SECRET`, БД из ссылок на Postgres Railway, `APP_URL` — домен API. Фронту — URL API. CORS на API разрешает домен фронта.
- Публичные домены Railway у обоих сервисов, доступ **открытый** (для показа). Демо-логины на публичном сайте — только тестовые.
- Последовательность: план и список переменных → «да» → создание сервисов и деплой → `php artisan migrate --force` и сидер → проверка `curl` по обоим доменам → ссылки мне и в `README.md`.

## Итог фазы 1
REQ-EVF-01 в статусе Done. Работающий локально и на Railway Eventify с демо-данными по Таллину, ветки `main` и `dev` на GitHub, `CLAUDE.md`, `docs/REVIVAL-LOG.md`, `docs/PHASE-2-UPGRADE.md` (что обновлять и в каком порядке).
