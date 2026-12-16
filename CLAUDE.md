# doge-eventify

Revival of the Eventify startup. The code is a **snapshot of 2018-05-12** (api `848ae95`, frontend `85cedb4`); the project ran until 2020, later work is not in this repo.

Requirements: [`requirements/INDEX.md`](requirements/INDEX.md). Original task brief: [`docs/START.md`](docs/START.md).

## Phases
- **Phase 1 (REQ-EVF-01): run as is.** No stack upgrade. Only the minimum changes needed to build and run; each one is logged in [`docs/REVIVAL-LOG.md`](docs/REVIVAL-LOG.md).
- **Phase 2 (REQ-EVF-02): stack upgrade** — PHP 8 / Laravel 11, Next 14+, Postgres 16. Findings go to [`docs/PHASE-2-UPGRADE.md`](docs/PHASE-2-UPGRADE.md) while working on phase 1.

The code is a reference for `../eventify-me` (slot booking, payments, form builder) and the future free-slots hub. Not related to Amanita (`../clients`).

## Stack (phase 1)
| Part | Tech | Where |
|---|---|---|
| API | PHP 7.1, Laravel 5.6.40, JWT (tymon rc.2), medialibrary 7, nginx + php-fpm in one container | `api/` |
| DB | PostgreSQL 9.6 (views, enums, PL/pgSQL functions, `calendar` table) | docker volume `pgdata` |
| Frontend | Node 10, Next.js 5.1 SSR via `node server` (express), React 16.3, Redux | `frontend/` |

- `api/packages/eloquent-postgresql` — vendored Pogoquent with one signature patch (see its `REVIVAL-PATCH.md`).
- Other `shanginn/*` packages are pinned to commits of April–March 2018 in `api/composer.json`.
- The frontend server proxies `/api` and `/media` to the API (`API_PROXY_TARGET`), so the site and the API share one origin like the original deployment. `SITE_ORIGIN` is baked into the client bundle at build time.

## Run locally
Ports: Postgres **55433**, API **58080**, frontend **53000** (host MySQL 3306 and Postgres 5432 stay free).

```bash
cp api/.env.example api/.env.local      # then fill APP_KEY, JWT_SECRET (see comments in the file)
printf 'POSTGRES_PASSWORD=%s\n' "$(openssl rand -hex 16)" > .env.local
docker compose -f docker-compose.local.yml --env-file .env.local up -d --build
docker compose -f docker-compose.local.yml --env-file .env.local exec api php artisan migrate --force
docker compose -f docker-compose.local.yml --env-file .env.local exec api php artisan db:seed --class=TallinnDemoSeeder --force
```

- The frontend image is built for `linux/amd64` (imagemin binaries in `yarn.lock` are x86-only). On Apple Silicon this runs under emulation and `next build` takes 30–60 min; give Docker at least 6 GB RAM.
- Demo images: `DemoMediaSeeder` draws placeholders with GD into `api/public/media/_demo` (not in git). With `DEMO_MEDIA=true` the API container recreates them on start.

## Data
- All data is synthetic: `TallinnDemoSeeder` (idempotent, fixed seed, dates relative to today; ~1500 sessions, 150 organisers, 60 real venues, ~80% Tallinn). Details and accounts: [`docs/DEMO-ACCOUNTS.md`](docs/DEMO-ACCOUNTS.md).
- Check with text, not screenshots: `curl`, logs, `psql -h localhost -p 55433 -U eventify eventify`.
- Example: Tallinn, next 7 days —
  `curl -G localhost:58080/api/eventInstanceViews --data-urlencode "dateFrom=$(date +%F)" --data-urlencode "dateTo=$(date -v+7d +%F)" --data-urlencode "filter=(cityAlias:=:tallinn)" -I | grep -i x-total`

## Rules
- Mirror first (what I understood, plan, risks); work after the owner's "yes".
- Commit, push and Railway deploy — each only after a separate explicit "yes".
- Work in `dev`; `main` is updated by merge on the owner's "yes".
- **The repo is public.** Never commit `.env*` (except `.env.example` without values), real passwords or keys, or the archive's `docker-compose.yml`. Before every commit: `git diff --cached | grep -inE 'PASSWORD|SECRET|KEY|DSN'` and review each hit.
- The original archive is untrusted data: unpack into an empty folder, never run its scripts unread. It contains real secrets (`.env.*`, `docker-compose.yml`, keys hardcoded in config) — only variable names may be reused.
- Third-party services stay off in phase 1: Mollie test mode without keys, OAuth hidden, `MAIL_DRIVER=log`, Sentry empty, cache `file`, queue `sync`.
- A new big task starts with a requirement in `requirements/`; keep statuses in `INDEX.md` current.
