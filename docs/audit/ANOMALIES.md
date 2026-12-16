# Anomalies (AN)

Odd behaviour, data quirks and build/run surprises of the 2018 snapshot. Phase 1 keeps the code as is; anomalies are logged, not fixed, unless they block running.
Status: **open**, **worked around**, **fixed**. Links: `→ UPG-NN`, `↔ VUL-NN`. Index: [INDEX.md](INDEX.md).

## Product behaviour
| ID | Component | Anomaly | Evidence | Status | Links |
|---|---|---|---|---|---|
| AN-01 | frontend | Event page shows "Week NaN" for weekly events: the UI expects `week_number`, while `NULL` means "every week" in `get_repeats_for()` | `/events/41-woodcarving` | open | → UPG-18 |
| AN-02 | frontend | Prices on cards are the stored amount +20% (VAT added in UI) | card shows 15.6 € for amount 13 | open | → UPG-17 |
| AN-03 | api | Taken spots count only `RESERVED` + `CONFIRMED`; `PAID` tickets do not take a spot | `TicketConfig::getTakenSpotsAttribute` | open | → UPG-17 |
| AN-04 | api | `affiches.id` has no sequence; `AfficheObserver` picks a random 6-digit id | migration `2018_03_06_100025` | worked around in seeder (ids 1000+) | → UPG-17 |
| AN-05 | db | `review_status` enum has an empty-string label used as "draft / not submitted" | `pg_enum` | open | → UPG-17 |
| AN-06 | db | ~~`calendar.week_number` is week-of-month starting on Tuesday~~ — **reclassified, not a bug**: `week_number = ceil(day_of_month/7)`, the n-th occurrence of that weekday in the month ("2nd Tuesday"); 1–7 Dec = 1, 8–14 Dec = 2 | `select * from calendar`, [DATA-MODEL](../architecture/data-model/DATA-MODEL.md) §4.4 | not a bug | → UPG-18 |
| AN-07 | db | `event_instance_views` INNER JOINs cover media and tags: an event without a cover or without a tag is invisible in all lists | view definition | worked around in seeder | → UPG-17 |
| AN-08 | db | `locale_to_ts_lang()` has no Estonian → full-text search for `et` uses English stemming | function source | open | → UPG-16 |
| AN-09 | schema | No fields for online events and cancelled events | schema | worked around (`events.metadata.online/cancelled`) | → UPG-17 |
| AN-10 | schema | `orders` are payments for organiser plans only; tickets have an integer `price` with no unit and no payment record | schema | open | → UPG-17 |
| AN-11 | frontend | GeoIP fallback was St Petersburg; Docker/private IPs opened the map near Narva. GeoLite2 DB is from 2018 (inside the npm package) | `server/geoipMiddleware.js` | worked around (Tallinn fallback, `GEO_FORCE`) | → UPG-14 |
| AN-12 | frontend | Stage domains hardcoded (`dev/uat.eventifyapp.com`, `evt.life`) in config, cookies, media hosts | grep | worked around (`SITE_ORIGIN`) | → UPG-15 |
| AN-13 | frontend | First SSR request after start takes 10–20 s | `curl -w %{time_total}` | open | → UPG-11 |
| AN-14 | api | `EventObserver` sends mail on every create/status change (synchronous, `QUEUE_DRIVER=sync`) | observer | worked around (seeder writes via query builder; `MAIL_DRIVER=log`) | → UPG-03 |
| AN-15 | api | Imports/aliases of packages that are not installed: `Zizaco\Entrust`, `Silber\Bouncer`, `Dimsav\Translatable` | `app/User.php`, `config/app.php` | open (harmless) | → UPG-10 |
| AN-16 | seeder | Event tags are random within the category, so some tag/title pairs look odd ("Woodcarving" + "IT & coding") | demo data | open (cosmetic) | — |

## Build and run
| ID | Component | Anomaly | Evidence | Status | Links |
|---|---|---|---|---|---|
| AN-17 | api | No `composer.json`/lock in the archive, and the original `api/.gitignore` ignored both | archive | fixed | → UPG-03 |
| AN-18 | api | Laravel < 5.6.40 cannot read Composer 2 `installed.json`; Laravel 5.6.40 breaks Pogoquent `point()` | REVIVAL-LOG #6 | worked around (vendored patched Pogoquent) | → UPG-04 |
| AN-19 | ops | Demo data is a snapshot of 2026-12-16: the session window (−21…+92 days) ages; after ~3 months the public site shows few future events | seeder | open — re-run `TallinnDemoSeeder` on Railway to refresh | ↔ VUL-06 |
| AN-20 | frontend | imagemin binaries in `yarn.lock` are x86-only: build fails on arm64; under amd64 emulation `next build` takes ~50 min and swaps with 3.8 GB Docker RAM | REVIVAL-LOG #10 | worked around (`platform: linux/amd64`) | → UPG-13 |
| AN-21 | frontend | `upath@1.0.2` declares `node <=9` | yarn error | worked around (`--ignore-engines`) | → UPG-11 |
| AN-22 | api | `spatie/pdf-to-image` requires `ext-imagick`; Carbon's `kylekatarnls/update-helper` Composer plugin is blocked by Composer 2 | build log | worked around | → UPG-08 |
| AN-23 | api | `public/media` is not in git (empty dir), Docker build failed on `chown public/media`; root `.gitignore` also dropped `public/media/logo.png` from the import | Railway build log 85dc6183 | fixed (`mkdir -p`, un-ignore logo) | — |
| AN-24 | ops | Railway CLI 5.89: `environment edit --service-config` returns "No changes to apply" for `source.rootDirectory`/`build.*`; `volume add -s <name>` panics (works with service ID); `Builder` enum has no `DOCKERFILE` (Dockerfile is auto-detected) | DEPLOY-LOG | worked around (GraphQL `serviceInstanceUpdate`) | — |
| AN-25 | api | Behind the frontend proxy the JWT `iss` is `http://eventify-api.railway.internal:8080/...` — the proxy does not forward `Host`/`X-Forwarded-*`, and Laravel has no trusted proxies set | decoded login token | open (harmless for the demo) | → UPG-11 |

## Found in the architecture analysis (2026-12-16)
| ID | Component | Anomaly | Evidence | Status | Links |
|---|---|---|---|---|---|
| AN-26 | db | 95 of 98 FKs are `ON DELETE CASCADE`; deleting a user deletes organisers they created (`organisers.created_by`) and with them events, sessions and other users' tickets | `schema.sql`, [DATA-MODEL](../architecture/data-model/DATA-MODEL.md) §8.1 | open | → UPG-17 |
| AN-27 | db | `events_lls.lexemes` is never filled (triggers fill `title_lexemes`/`description_lexemes`), so `event_views._txsearch` is a dead column; search itself uses the filled columns | `select count(lexemes) from events_lls` = 0 of 720 | open (harmless) | → UPG-17 |
| AN-28 | db | `place_views`: `LEFT JOIN u s ON p.status_changed_by = c.id` — joins on the editor alias, so `status_changer` is wrong | view definition, [DATA-MODEL](../architecture/data-model/DATA-MODEL.md) §6 | open | → UPG-17 |
| AN-29 | db | `address_views`: organisers keyed by `organiser_id::character(1)` — ids with the same first digit overwrite each other in the JSON | view definition | open | → UPG-17 |
| AN-30 | api | Ticket reservation is check-then-insert without lock or constraint (overbooking under concurrency); `RESERVED` tickets never expire and hold spots forever | `TicketController::generate`, [BACKEND-SOA](../architecture/backend/BACKEND-SOA.md) §7.4 | open | → UPG-22 |
| AN-31 | api | Mollie webhook extends the calendar by `plan.duration` **months** regardless of `plan.unit` (DAY/MONTH/YEAR) | `PaymentController::mollieWebhook` | open | → UPG-09 |
| AN-32 | api | Search input goes into `to_tsquery` as is: `/api/events/suggest/a&` → 500 | `curl` locally | open | → UPG-03 |
| AN-33 | ops | Locally, `docker compose exec api php artisan …` runs as root and creates a root-owned `storage/logs/laravel.log`; php-fpm (www-data) then fails on every log write → 500 on CRUD writes. Railway uses `APP_LOG=errorlog` and is not affected | local `curl -X PATCH`, error body | open (local only) — fix: `chown -R www-data storage/logs` or run artisan with `-u www-data` | — |
| AN-34 | db | Unused objects: `regions` (no city links), `place_memberships(+lls)`, `gates`, `products`, `products_llc`, enums `language_level`, `reservation` | [DATA-MODEL](../architecture/data-model/DATA-MODEL.md) §8.7 | open | → UPG-17 |
| AN-35 | db | Mixed types: money as double / integer minor / integer unknown unit; `starts_at` as `time` and as `varchar`; no time zones; `users.email` not unique | [DATA-MODEL](../architecture/data-model/DATA-MODEL.md) §8.3–8.5 | open | → UPG-17 |
