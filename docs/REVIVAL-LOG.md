# Revival log (phase 1)

What was broken in the 2018 snapshot and how it was fixed. Newest last.

## Source
- Archive `Eventify code.zip` (packed 2021-03-03) with two `git archive` tars. Commit time of both: **2018-05-12**; last migration `2018_05_11_124001`. The project ran until 2020, so this is an early snapshot.
- Left out of the repo: `api/.env.{dev,devtesting,prod,uat,uattesting}`, `api/docker-compose.yml`, `.gitlab-ci.yml`, `.gitlab/` (real secrets / CI tokens).

## 2026-12-16

| # | Problem | Fix |
|---|---|---|
| 1 | Secrets hardcoded in code, not only in `.env`: OAuth client secrets (GitHub, Facebook, Google, VK) in `config/services.php`, Mollie live/test keys and client id in `config/mollie.php`/`services.php`, Google Maps keys in `app/Support/GMapsApi.php`, a default `JWT_SECRET` in `config/jwt.php`, Google/Facebook/GA/Yandex/EmailJS keys in `frontend/tools/config.js` | Replaced with `env()` / `process.env` without defaults. The values remain only in the original archive and should be treated as compromised. |
| 2 | Only `composer-dev.json`, no `composer.json`/lock | New `api/composer.json`: Laravel `5.6.*`, PHP platform 7.1.33, `tymon/jwt-auth 1.0.0-rc.2`, `doctrine/dbal ~2.7` and `fzaninotto/faker` moved to `require` (migrations with `->change()` and the demo seeder need them), `laravel/homestead` dropped. Lock resolved with Composer 2.2 (last Composer supporting PHP 7.1). The original `api/.gitignore` ignored `composer.json`/`composer.lock` — un-ignored. |
| 3 | `shanginn/yalt` and `shanginn/eloquent-postgresql` "deleted" | Repos were renamed (`Yet-Another-Laravel-Translator`, `Pogoquent`) and are still on Packagist. `dev-master` of all four shanginn packages requires Laravel 6 → pinned to branch `l5` at the last commit before the snapshot: yalt `def99d7` (2018-03-01), Pogoquent `72406eb` (2018-04-11), crudroller `e6812af` (2018-04-11), relaqs `c0ce450` (2018-03-26). |
| 4 | `spatie/pdf-to-image` (via medialibrary 7) requires `ext-imagick` | `--ignore-platform-req=ext-imagick` (only PDF thumbnails need it). |
| 5 | Composer 2 blocks the `kylekatarnls/update-helper` plugin (Carbon) | `allow-plugins` → `false`. |
| 6 | Laravel 5.6.40: `Blueprint::point($column, $srid = null)` is incompatible with Pogoquent's `point($column)` → fatal during migrations | Tried pinning Laravel 5.6.22 (May 2018): fails because Laravel < 5.6.40 cannot read Composer 2's `installed.json` (`package:discover`: "Undefined index: name"), and Packagist no longer serves Composer 1. Kept 5.6.40 and vendored Pogoquent into `api/packages/eloquent-postgresql` (path repository) with `point($column, $srid = null)`. |
| 7 | Old `Dockerfile`s: `MAINTAINER`, `libpng12-dev` (jessie), `mcrypt`, `keymetrics/pm2` | New `api/Dockerfile`: `php:7.1-fpm-buster` + nginx + php-fpm in one container, `$PORT` for Railway, archive.debian.org mirrors. New `frontend/Dockerfile`: `node:10-buster`, `node server`. |
| 8 | php-fpm 7.1 does not know `decorate_workers_output` | Removed from `docker/www.conf`. |
| 9 | `yarn install --frozen-lockfile` fails: `upath@1.0.2` declares `node <=9` | `--ignore-engines` (works on Node 10). |
| 10 | `next build` on Apple Silicon: imagemin binaries (pngquant, mozjpeg, gifsicle) are x86 → `qemu-i386: Could not open /lib/ld-linux.so.2` | Frontend built as `platform: linux/amd64` (Railway is amd64). Under emulation the build is slow (30–60 min). |
| 11 | Frontend hardcodes `https://dev.eventifyapp.com` (API, cookie domain) and expects site + API on one host | `SITE_ORIGIN` (build-time) overrides the stage origin; cookies become host-only when it is set; `server/apiProxy.js` (Node core only) proxies `/api` and `/media` to `API_PROXY_TARGET`. Locally the frontend listens on 53000 inside the container too, so SSR can call `http://localhost:53000/api`. |
| 12 | CORS allowed `*` | `CORS_ALLOWED_ORIGINS` env (default `*`). |
| 13 | Migrations | All 203 migrations pass on Postgres 9.6: 69 tables, 7 views, PL/pgSQL functions, `calendar` 2000–2100. |
| 14 | Empty reference tables (formats, tags, countries, cities) and only 4 trivial factories | `TallinnDemoSeeder` + `TallinnDemoData` + `DemoMediaSeeder`. Notes: `event_instance_views` INNER JOINs cover media and tags, so every event needs both; `affiches.id` is not auto-increment (`$incrementing = false`), ids set explicitly; observers send mail, so the seeder writes through the query builder. |
| 15 | GeoIP fallback was St Petersburg; requests from Docker/private IPs opened the map near Narva | Fallback is Tallinn; `GEO_FORCE=tallinn` starts every visitor in Tallinn (public demo). GeoLite2 DB from 2018 ships inside the `geolite2` npm package. |
| 16 | Railway: API build failed — `public/media` is not in git, `chown` in the Dockerfile failed; the root `.gitignore` also dropped `public/media/logo.png` (AN-23) | `mkdir -p public/media` in the Dockerfile; `.gitignore` keeps `logo.png`. Railway deploy details: [`audit/DEPLOY-LOG.md`](audit/DEPLOY-LOG.md). |

## Known quirks (not fixed, phase 1 keeps code as is)
Structured, with IDs: [`audit/ANOMALIES.md`](audit/ANOMALIES.md) (AN-01 Week NaN, AN-02 +20%, AN-16 tags, AN-13 slow SSR), vulnerabilities in [`audit/VULNERABILITIES.md`](audit/VULNERABILITIES.md) (#1 = VUL-01), upgrades in [`audit/UPGRADES.md`](audit/UPGRADES.md).

- Event page shows "Week NaN" for weekly events: the 2018 frontend expects `week_number`; `NULL` means "every week" in `get_repeats_for`.
- Prices on cards include +20% (frontend adds VAT to the stored amount).
- Event tags are random within the category, so some tag/title pairs look odd.
- First SSR request after start takes 10–20 s (cold caches; amd64 emulation locally).

## Verified
- `php artisan migrate --force` — 203 migrations.
- `curl /api/eventInstanceViews` with `filter=(cityAlias:=:tallinn)` and a 7-day window — JSON, `X-Total` > 100.
- Cover images `/media/organisers/{id}/{media}/conversions/card-md.jpg` — `200 image/jpeg`.
- Frontend `GET /` on `localhost:53000` — 200, SSR HTML with Tallinn events (map bounds around Tallinn), `/api/*` proxied.
- Event page `/events/{id}-{slug}` — 200 with schedule, holiday breaks, price, rating.
- Railway (`tallinn-demo`): all 69 table counts equal to local, `X-Total: 109` on both domains, cover image, event page, demo login — see [`audit/DEPLOY-LOG.md`](audit/DEPLOY-LOG.md).
