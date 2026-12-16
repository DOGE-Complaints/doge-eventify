# Phase 2: stack upgrade — findings (REQ-EVF-02)

Collected while reviving the 2018 snapshot. Proposed order at the end.

> The structured, ID-linked list is now [`audit/UPGRADES.md`](audit/UPGRADES.md) (UPG-NN, linked to VUL/AN). This file stays as the narrative source.

## API (PHP 7.1 / Laravel 5.6)
- **Laravel 5.6 → 11** is six major versions. Do it in steps with tests at each step (5.6 → 5.8 → 6 LTS → 8 → 10 → 11) or rewrite module by module; the API surface (routes in `routes/api.php`, ~200 endpoints) is the contract.
- **shanginn packages** (`yalt` translations, `Pogoquent` Postgres types, `crudroller` CRUD controllers, `relaqs` filter syntax `(field:op:value)`) are unmaintained since 2019. Replace: translations → `spatie/laravel-translatable` or keep `*_lls` tables with own trait; Postgres types → native Laravel `geography`/`point` via `clickbar/laravel-magellan` or raw; relaqs filters → `spatie/laravel-query-builder` (keep the URL syntax with an adapter while the old frontend lives).
- `tymon/jwt-auth 1.0.0-rc.2` → `php-open-source-saver/jwt-auth` or Laravel Sanctum.
- `barryvdh/laravel-cors` → built-in `HandleCors` (Laravel 7+).
- `fzaninotto/faker` → `fakerphp/faker`.
- `spatie/laravel-medialibrary` 7 → 11; conversions are referenced by path in SQL views (`/{disk}/{model_type}/{model_id}/{id}/conversions{{size}}.jpg`), update views together.
- `spatie/laravel-migrate-fresh` → built-in `migrate:fresh`.
- `sentry/sentry-laravel 0.8` → 4.x.
- `mollie/laravel-mollie 1.5` → 3.x (Payments API v2); there are no Mollie webhooks/tests in the snapshot.
- `darkaonline/l5-swagger 5.6` with `SWG` annotations → OpenAPI 3 attributes.
- `laravel/socialite 3` + socialiteproviders → current versions; OAuth secrets now come from env.
- `doctrine/dbal` dev → not needed from Laravel 10 for `->change()`.
- Dead references: `Zizaco\Entrust`, `Silber\Bouncer`, `Dimsav\Translatable` are imported/aliased but not installed — remove.
- `GMapsApi` keys from env; consider Nominatim/OSM for geocoding.
- Composer: Laravel < 5.6.40 cannot read Composer 2 metadata — irrelevant after upgrade, but do not pin older 5.6.x.

## Database (PostgreSQL 9.6)
- Postgres 9.6 is EOL since 2021 → 16. Check: `point` columns (lat,lng order — `point[0]` is latitude!), custom enums, 7 views with `jsonb_object_agg`, PL/pgSQL `get_repeats_for`, `day_part_calc` trigger, tsvector triggers (`locale_to_ts_lang` has no Estonian → falls back to english).
- `calendar` table (2000–2100) with a quirky `week_number` (week of month starting on Tuesday) — replace with `generate_series` or keep and fix.
- `affiches.id` is random 6-digit, not a sequence.
- `review_status` enum contains an empty-string label used as "draft".
- No `online` and no `cancelled` event state — add real columns (now in `events.metadata` for demo data).
- `orders` are for organiser plans only; ticket payments would need their own model (relevant for `eventify-me`).
- `tickets.price` is integer without unit; taken spots count only RESERVED+CONFIRMED (PAID not counted) — check business rule.

## Frontend (Node 10 / Next 5.1 / React 16.3)
- Next 5 → 14+ (app router): `next-routes`, `next-redux-wrapper 1`, `@zeit/next-css`, `next-offline 2`, custom `server/index.js` with express — all need replacement (Next middleware / rewrites).
- React 16.3 → 18: `react-motion`, `react-collapse 4`, `react-select 1`, `react-day-picker 6`, `recompose`, `reapop 1`, `redux-form 7`, `react-sortable-tree`, `react-swipeable-views` etc. are abandoned.
- Babel 6 + webpack 3 era plugins (`babel-plugin-react-css-modules`, `extract-text-webpack-plugin`, `svg-sprite-loader 3`) → built-in Next tooling.
- **imagemin binaries** (pngquant/mozjpeg/gifsicle/cwebp) are x86-only and slow builds a lot → drop, use `next/image`.
- `geolite2 1.3` downloads a MaxMind DB that now needs a licence key; GeoIP falls back to St Petersburg → use a Tallinn default or Railway/Cloudflare geo headers.
- Hardcoded stage domains (`dev/uat.eventifyapp.com`, `evt.life`) in `src/core/evt-config`, `src/shared/cookie.js`, media hosts in `EventCard`, `EventDateTimeLocationCard`, `Sitemap` → one config.
- UI translations exist for en/fr/nl/ru only — add et.
- `axios 0.16`, `moment` → current axios / `date-fns` or `Intl`.

## Infra
- Single container nginx+php-fpm is fine for demo; for production split or use FrankenPHP/Octane.
- Demo media lives on ephemeral disk (`DEMO_MEDIA=true` regenerates); real media needs S3-compatible storage.

## Proposed order
1. Postgres 9.6 → 16 (dump/restore, run views/functions tests) — lowest risk, biggest support gain.
2. API: freeze contract with HTTP tests on current endpoints (use the demo seeder as fixture).
3. API: Laravel step-by-step to 11 with replacements above; PHP 8.3.
4. Frontend: new Next 14 app, page by page against the same API; drop the old one when parity is reached.
5. Domain fixes (online/cancelled states, ticket payments) — together with `eventify-me` requirements.
