# Upgrade needs (UPG) — input for REQ-EVF-02 (phase 2)

Each item says what to replace and why; `← VUL/AN` shows which findings it closes. Index: [INDEX.md](INDEX.md).
Priority: P1 (security / blocks support), P2 (maintainability), P3 (nice to have).

| ID | P | Area | From → To | Notes | Closes |
|---|---|---|---|---|---|
| UPG-01 | P1 | db | PostgreSQL 9.6 → 16 | dump/restore; test 7 views (`jsonb_object_agg`), enums, PL/pgSQL `get_repeats_for`, `day_part_calc` and tsvector triggers; `point[0]` is **latitude** | ← VUL-03 |
| UPG-02 | P1 | runtime | PHP 7.1 (buster) → 8.3 (bookworm) | together with UPG-03 | ← VUL-03 |
| UPG-03 | P1 | api | Laravel 5.6.40 → 11, in steps 5.8 → 6 LTS → 8 → 10 → 11 | freeze the HTTP contract first (UPG-20); remove debug route `__gen_email_html`; queue mails | ← VUL-04, VUL-09, AN-14, AN-17 |
| UPG-04 | P1 | api | shanginn `yalt`, `Pogoquent`, `crudroller`, `relaqs` (unmaintained since 2019) → `spatie/laravel-translatable` or own `*_lls` trait; native types / `clickbar/laravel-magellan`; own CRUD base; `spatie/laravel-query-builder` with an adapter for the `(field:op:value)` filter syntax | the frontend depends on the relaqs syntax | ← VUL-04, AN-18 |
| UPG-05 | P1 | api auth | `tymon/jwt-auth 1.0.0-rc.2` → Laravel Sanctum (or `php-open-source-saver/jwt-auth`); TTL 360 days → hours + refresh; random confirmation codes + rate limits | | ← VUL-07, VUL-23 |
| UPG-06 | P2 | api | `barryvdh/laravel-cors` → built-in `HandleCors`; no `*` default | | ← VUL-11 |
| UPG-07 | P2 | api | `fzaninotto/faker` → `fakerphp/faker`; `spatie/laravel-migrate-fresh` → built-in; `doctrine/dbal` not needed from Laravel 10 | | ← VUL-04 |
| UPG-08 | P2 | api | `spatie/laravel-medialibrary` 7 → 11 | SQL views build cover paths `/{disk}/{model_type}/{model_id}/{id}/conversions{{size}}.jpg` — change together; imagick for PDFs | ← AN-22 |
| UPG-09 | P2 | api | `sentry/sentry-laravel` 0.8 → 4; `mollie/laravel-mollie` 1.5 → 3 (Payments v2, webhooks, tests); `l5-swagger` 5.6 (`SWG`) → OpenAPI 3, docs behind auth; Socialite + providers current | | ← VUL-08, VUL-12, AN-31 |
| UPG-10 | P3 | api | Remove dead `Entrust`/`Bouncer`/`Dimsav` references | | ← AN-15 |
| UPG-11 | P1 | frontend | Node 10 → 22 LTS; Next 5.1 → 14+ (app router); drop custom express server (`next-routes`, `next-redux-wrapper`, `next-offline`, `@zeit/next-css`) → middleware/rewrites; `helmet` → Next headers + CSP | `server/apiProxy.js` becomes a rewrite | ← VUL-05, VUL-13, AN-13, AN-21 |
| UPG-12 | P1 | frontend | React 16.3 → 18; replace abandoned libs: `react-motion`, `react-collapse` 4, `react-select` 1, `react-day-picker` 6, `recompose`, `reapop` 1, `redux-form` 7, `react-sortable-tree`, `react-swipeable-views`; `axios` 0.16 → current; `moment` → `date-fns`/`Intl` | | ← VUL-05 |
| UPG-13 | P2 | frontend | Babel 6 / webpack 3 plugins, imagemin binaries → Next built-in tooling, `next/image` | fixes x86-only builds | ← VUL-05, AN-20 |
| UPG-14 | P3 | frontend | `geolite2` 1.3 (2018 DB, MaxMind now needs a licence) → edge geo headers (Railway/Cloudflare) or licensed GeoLite | | ← AN-11 |
| UPG-15 | P2 | frontend | One config for origins/API/media; secrets only from env | | ← VUL-01, AN-12 |
| UPG-16 | P3 | i18n | UI translations: add `et` (now en/fr/nl/ru); add Estonian to `locale_to_ts_lang` (`simple` or a custom config) | | ← AN-08 |
| UPG-17 | P2 | domain | Schema: online flag, cancelled status, explicit draft status (instead of `''`), sequence for `affiches.id`, money as integer cents + currency, ticket payments, VAT shown explicitly, taken-spots rule incl. `PAID`, views with LEFT JOIN for cover/tags and without user e-mails, FK for implicit relations, deliberate ON DELETE rules | align with `../eventify-me` | ← AN-02, AN-03, AN-04, AN-05, AN-07, AN-09, AN-10, AN-26…AN-29, AN-34, AN-35, VUL-17 |
| UPG-18 | P3 | domain | Recurrence: replace `calendar` table + `week_number` with `generate_series`/RRULE; fix "Week NaN" | | ← AN-01, AN-06 |
| UPG-19 | P2 | infra | Media on S3-compatible storage (Railway bucket) instead of ephemeral disk; split nginx/php-fpm or FrankenPHP; health checks | | ← AN-19 |
| UPG-20 | P1 | tests | HTTP contract tests on the current API with the demo seeder as fixture — **before** UPG-03/04 | | — |
| UPG-21 | P1 | api | Authorization layer: Laravel policies per model for every action (incl. `store`, `index`, `show`), organiser context taken from the item, not a header; auth on `ticketConfigs/generate`; drop `ignoreStatus` for guests; 401 instead of 500 for guests | see [BACKEND-SOA](../architecture/backend/BACKEND-SOA.md) §5 | ← VUL-17, VUL-18, VUL-19, VUL-20, VUL-21 |
| UPG-22 | P1 | domain | Registration as a proper booking service: session = event instance occurrence (FK), capacity enforced in a transaction (`SELECT … FOR UPDATE` or counter with check), reservation expiry, one payment record per ticket | core of `eventify-me` | ← AN-03, AN-10, AN-30 |

## Proposed order
1. UPG-20 (contract tests) → UPG-21 (authorization — the public demo has the holes) → UPG-01 (Postgres 16).
2. UPG-02 + UPG-03 + UPG-04 + UPG-05 (API to PHP 8.3 / Laravel 11), then UPG-06…UPG-10.
3. UPG-11 + UPG-12 + UPG-13 (new Next app page by page against the same API), UPG-14, UPG-15, UPG-16.
4. UPG-17, UPG-18, UPG-22 together with `eventify-me` requirements; UPG-19 when real uploads appear.
