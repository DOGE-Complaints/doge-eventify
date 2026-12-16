# Deploy log — Railway

Project **DOGEstonia** (`bd6b5707-fe1f-4a9d-a43c-b5f7582b9d6d`), environment **`tallinn-demo`**. Only the three `eventify-*` services belong to this repo; the other services in the project (incl. the shared `Postgres`) were not touched.
Variable **names** only, never values. Secrets were generated fresh (none from the archive) and are kept in Railway variables plus the local gitignored `.env.railway`.

## Result
| Service | Public URL | Source |
|---|---|---|
| eventify-frontend | https://eventify-frontend-tallinn-demo.up.railway.app | GitHub `DOGE-Complaints/doge-eventify` · `dev` · root `/frontend` · Dockerfile |
| eventify-api | https://eventify-api-tallinn-demo.up.railway.app | same repo · `dev` · root `/api` · Dockerfile |
| eventify-postgres | private only: `eventify-postgres.railway.internal:5432` | image `postgres:9.6` + volume `eventify-postgres-volume` at `/var/lib/postgresql/data` |

## 2026-12-16 — steps
1. `railway link` to the project / `tallinn-demo`.
2. **eventify-postgres**: `railway add --image postgres:9.6`; variables `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` (new random), `PGDATA=/var/lib/postgresql/data/pgdata` (avoids `lost+found` in the volume root); volume attached (CLI panics with a service name, works with the ID → AN-24). Note: `railway add --variables` echoed the password into the session output → VUL-16.
3. **Data migration** (no public TCP proxy — the classifier refused a temporary one, so data went over `railway ssh`):
   - local `pg_dump --no-owner --no-privileges | gzip` (355 KB, includes the `migrations` table);
   - `railway service files upload` → `/tmp` in the DB container; `psql -v ON_ERROR_STOP=1` restore inside the container, exit 0; dump file deleted.
   - Check: per-table `count(*)` for **all 69 tables identical** local vs Railway (`diff` empty); 7 views, 9 functions, 203 migration rows. Key counts: users 453, organisers 150, places 60, events 240, event_instances 374, tickets 3121, media 450.
4. **eventify-api / eventify-frontend**: empty services created, Railway domains generated (api → port 8080, frontend → port 3000).
   - Root dir, Dockerfile path, watch patterns set with GraphQL `serviceInstanceUpdate` (`railway environment edit` did not apply them → AN-24).
   - `railway service source connect --repo … --branch dev`.
5. **API variables**: `APP_KEY`, `JWT_SECRET` (new, set via `--stdin`); `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`, `APP_LOG=errorlog`, `APP_LOG_LEVEL`; `DB_CONNECTION=pgsql`, `DB_HOST=eventify-postgres.railway.internal`, `DB_PORT`, `DB_DATABASE`/`DB_USERNAME`/`DB_PASSWORD` as references `${{eventify-postgres.POSTGRES_*}}`; `BROADCAST_DRIVER=log`, `CACHE_DRIVER=file`, `SESSION_DRIVER=array`, `QUEUE_DRIVER=sync`, `MAIL_DRIVER=log`, `MAIL_FROM_*`; `API_*` (prefix, subtype, version, name, `API_STRICT=false`, `API_DEBUG=false`); `JWT_TTL`, `JWT_REFRESH_TTL`, `JWT_BLACKLIST_ENABLED`; `CORS_ALLOWED_ORIGINS` = frontend URL; `RUN_MIGRATIONS=false`, `DEMO_MEDIA=true`, `MOLLIE_TEST_MODE=true`; `PORT=8080`. OAuth, Mollie, Google, Sentry keys: not set (off).
6. **Frontend variables**: `SITE_ORIGIN` = frontend URL (baked in at build), `API_URL` = frontend URL + `/api`, `API_PROXY_TARGET=http://eventify-api.railway.internal:8080`, `GEO_FORCE=tallinn`, `PORT=3000`, `NODE_ENV=production`.
7. **Builds**:
   - frontend `06460833` from GitHub `dev` — SUCCESS (native amd64 on Railway, much faster than local emulation).
   - api `85dc6183` from GitHub `dev` — FAILED: `chown: cannot access 'public/media'` (→ AN-23).
   - Fix in `api/Dockerfile` (`mkdir -p public/media`) and root `.gitignore` (keep `api/public/media/logo.png`); deployed with `railway up` from the local tree as `68198877` — SUCCESS. **These two fixes are not yet committed/pushed**; until they are, a new push to `dev` would rebuild the API from GitHub and fail again.
   - On start: `DemoMediaSeeder: 27 pools, 450 media linked`, php-fpm + nginx ready.

## Checks (curl, 2026-12-16)
| Check | Result |
|---|---|
| `GET /api/eventInstanceViews` Tallinn, next 7 days — API domain and via frontend proxy | 200, `X-Total: 109` on both (same as local) |
| Frontend `/` SSR | 200, 382 KB, ~2.5 s, Tallinn events in HTML |
| `/events/41` | 301 → `/events/41-woodcarving` → 200 |
| Cover `/media/organisers/44/131/conversions/card-md.jpg` | 200 `image/jpeg` on both domains |
| Login `POST /api/auth/local` (demo organiser) | 200 + `Authorization: Bearer …`; wrong password → 401 |
| Error body with `APP_DEBUG=false` | `{"message":"403 Forbidden"}`, no trace (VUL-10 mitigated) |
| CORS: `Origin` = frontend / foreign | ACAO = frontend / none (VUL-11 mitigated) |
| `/api/documentation`, `/api/__gen_email_html/EventApproved` | 200 / 200 — still public (VUL-08, VUL-09) |
| DB public exposure | none (no TCP proxy) |

## Operations
- Re-seed demo data (refresh dates, undo visitor changes): `railway ssh -s eventify-api -- php artisan db:seed --class=TallinnDemoSeeder --force`.
- Logs: `railway logs -s eventify-api` / `-s eventify-frontend`; build logs with `-b <deploymentId>`.
- Media is generated on each API start (`DEMO_MEDIA=true`); the API container disk is ephemeral (→ UPG-19).
