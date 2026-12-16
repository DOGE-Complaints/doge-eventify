# Eventify backend: services, layers, integrations (snapshot 2018-05-12)

**What this is.** The backend is **one Laravel 5.6 monolith** (`api/`) with one PostgreSQL database. It is not SOA in the strict sense: there are no separately deployed services, no message bus and no service contracts besides HTTP routes.
This document cuts the monolith into **logical services** (cohesive groups of routes, code and tables) to show where real service boundaries would go. Data model: [../data-model/DATA-MODEL.md](../data-model/DATA-MODEL.md).

Numbers below were taken from the running code with `php artisan route:list` (235 routes) and from the source tree.

## 1. System context

```mermaid
flowchart LR
  user([Visitor / organiser / admin<br/>browser])
  site([Third-party site<br/>with embedded calendar])
  subgraph RW[Deployment: Railway or docker compose]
    fe["Frontend<br/>Next.js 5 SSR + express<br/>proxy /api and /media"]
    subgraph API[API container]
      nginx[nginx] --> fpm["php-fpm<br/>Laravel 5.6 monolith"]
      disk[("public/media<br/>local disk")]
    end
    db[("PostgreSQL 9.6<br/>69 tables, 7 views,<br/>functions, triggers")]
  end
  mollie[[Mollie Payments API v1]]
  oauth[[OAuth: Google, Facebook,<br/>GitHub, VKontakte]]
  gmaps[[Google Maps Geocoding<br/>and Time Zone API]]
  smtp[[SMTP / mail driver]]
  sentry[[Sentry]]

  user -->|HTTPS| fe
  site -->|iframe / widget| fe
  fe -->|"/api/*, /media/* (same origin)"| nginx
  fpm -->|SQL| db
  fpm --> disk
  nginx -->|static /media| disk
  fpm -->|create payment, read status| mollie
  mollie -->|webhook POST /api/payments/mollie/order| nginx
  fpm -->|token exchange| oauth
  fpm -->|place → address, timezone| gmaps
  fpm -->|notifications, admin mails| smtp
  fpm -.->|errors| sentry
```

- The browser only talks to the frontend origin. The frontend's express server proxies `/api` and `/media` to the API (`API_PROXY_TARGET`), so cookies and JWT stay first-party. SSR calls the API through the same proxy.
- Phase 1 runs with all third parties off: Mollie test mode without keys, OAuth hidden, `MAIL_DRIVER=log`, Sentry empty, cache `file`, queue `sync` (everything synchronous).

## 2. Layers

```mermaid
flowchart TB
  subgraph L0[Edge]
    N["nginx → php-fpm (127.0.0.1:9000)<br/>static /media from disk"]
  end
  subgraph L1[HTTP kernel: global middleware]
    M1[CheckForMaintenanceMode] --> M2["HandleCors (barryvdh/laravel-cors)"] --> M3["Localization (yalt): Accept-Language → app locale"]
  end
  subgraph L2[Routing]
    R1["routes/api.php: 132 declarations → 235 routes"]
    R2["Cruder::endpoint (crudroller):<br/>generic REST resources → CrudController"]
    R3["Custom App\\Routing (Dingo-style Router, adapters, URL generator)"]
  end
  subgraph L3[Route middleware: access]
    A1[jwt.auth / jwt.refresh — tymon/jwt-auth]
    A2["user.activated — blocks deactivated users"]
    A3["user.hasRole:admin — RBAC (roles, role_user)"]
    A4["organiser.hasUser — X-Organiser-Id header or route organiser;<br/>user must be a member"]
    A5["model.filterBy — global scope organiser_id = X-Organiser-Id"]
    A6["crud.binding — picks Model + FormRequest for crudroller"]
  end
  subgraph L4[Controllers]
    C1["CrudController (index/show/store/update/destroy)<br/>111 routes · ownership via CanCrud on update/destroy"]
    C2["21 domain controllers: Organiser, Event, Place, User, Auth,<br/>Tag, Format, Form, OrganiserCalendar, Payment, Ticket, TicketConfig, Mail …"]
  end
  subgraph L5[Validation and query language]
    V1["FormRequests (app/Requests, 21) — default CrudRequest allows all"]
    V2["relaqs: filter=(field:op:value), fields, sort, limit, X-Total header"]
    V3["Model rulesets — ValidatingModelObserver"]
  end
  subgraph L6[Domain model]
    D1["45 Eloquent models (BaseModel), translations *_lls via yalt,<br/>Postgres types via Pogoquent, nested sets (kalnoy)"]
    D2["Observers: User, Event, Organiser, OrganiserCalendar, City, Affiche, Url,<br/>Model (logging), ValidatingModel"]
    D3["Events → Listeners: EmailConfirmed, OrderPaid, ConversionHasBeenCompleted,<br/>AfterQueryExecuted (day_part filter), SocialiteWasCalled"]
    D4["Services: AuthService, EmailConfirmationService"]
  end
  subgraph L7[Output]
    O1["Response factory + Fractal transformers + Serializer → camelCase JSON"]
    O2["Exceptions: DingoHandler → {message, code, debug?}"]
    O3["Mail (16 mailables) and Notifications (8), sync"]
    O4["Media: spatie/medialibrary 7, conversions + WebP, disk public/media"]
  end
  subgraph L8[Persistence]
    P1["PostgreSQL: tables, read views (*_views), get_repeats_for, triggers, FTS"]
  end
  L0 --> L1 --> L2 --> L3 --> L4 --> L5 --> L6 --> L8
  L4 --> L7
  L6 --> L7
```

| Layer | Where | Notes |
|---|---|---|
| Edge | `api/docker/nginx.conf.template`, `start.sh` | one container: nginx + php-fpm; `/media` served statically |
| Kernel | `app/Http/Kernel.php` | global: maintenance, CORS, locale. Group `api`: locale, bindings |
| Routing | `routes/api.php`, `app/Routing/*`, crudroller | `Cruder::endpoint('name', options)` creates REST routes for model `App\Name` with optional `App\Requests\Name{Method}Request` |
| Access | `app/Http/Middleware/*`, JWT | §5 |
| Controllers | `app/Controllers/*` | thin; much behaviour lives in observers |
| Query language | `shanginn/relaqs` | `filter=(cityAlias:=:tallinn)`, `fields=`, `sort=`, `limit=`/`page=`, totals in `X-Total` |
| Domain | `app/*.php`, `app/Eloquent/*`, `app/Enums/*` | business rules are spread across models, observers and SQL |
| Output | `app/Http/Response`, `app/Transformer`, `app/Exceptions` | a vendored Dingo-API-like response stack |
| Persistence | PostgreSQL | read models are SQL views; recurrence is a SQL function |

## 3. Logical services

```mermaid
flowchart LR
  subgraph PUB[Public read side]
    S1["Discovery & feed<br/>eventInstanceViews, locatedEventViews,<br/>events/suggest, events/points, byCity, nearest,<br/>countries/cities withEvents, affiches"]
    S2["Event page<br/>events/{e}/{i}/{date}, ical, ticketConfigs, freeSpots"]
    S3["Organiser & place pages<br/>organisers/byAlias, /events, /entities, /locations,<br/>places/suggest, places/{p}/address"]
    S4["Reference data<br/>tags/asTree, formats/asTree, cities, countries, plans"]
  end
  subgraph ACC[Identity]
    S5["Accounts & auth<br/>users/signup, confirmation, forgot/reset password,<br/>auth/local, auth/social, OAuth link/callback, users/me"]
  end
  subgraph CMS[Organiser workspace]
    S6["Organiser profile<br/>organisers CRUD, media, contacts, urls, videoUrls,<br/>paymentOptions, holidayBreaks, priceCategories, publish/review"]
    S7["Event management<br/>events CRUD, clone, publish/review, addresses from Google place"]
    S8["Registration<br/>ticketConfigs (generate, CRUD), forms, clients"]
    S9["Followers & mailing<br/>follow/unfollow, mail to followers, filterSubscriptions"]
    S10["Calendar widget & billing<br/>organiser calendar, externalOrganiserCalendars,<br/>payments/mollie, plans"]
  end
  subgraph ADM[Back office]
    S11["Moderation<br/>approve/disapprove/approveAndPublish for events,<br/>organisers, places; votes; *Views lists"]
    S12["Taxonomy & geo admin<br/>tags/formats trees, cities, countries, addresses, affiches"]
  end
  subgraph PART[Participant]
    S13["Tickets<br/>tickets/generate, tickets/confirm, votes"]
  end
  S5 --> S6
  S7 --> S1
  S8 --> S13
  S11 --> S1
  S10 -->|Mollie| EXT[[Mollie]]
  S5 -->|OAuth| EXT2[[OAuth providers]]
  S7 -->|geocoding| EXT3[[Google Maps]]
```

| # | Service | Main routes | Tables (write) | Reads via | Access |
|---|---|---|---|---|---|
| S1 | Discovery & feed | `GET eventInstanceViews`, `locatedEventViews`, `events/suggest/{q}`, `events/points`, `events/byCity/{city}`, `countries/withEvents`, `cities/withEventsInCountry`, `affiches/byAlias` | — | `event_instance_views` × `get_repeats_for`, `located_event_views`, FTS on `*_lls` | public |
| S2 | Event page | `GET events/{event}`, `events/{e}/{i}/{date}`, `…/ical`, `events/{e}/nearest`, `events/{e}/ticketConfigs`, `ticketConfigs/{id}/freeSpots` | — | events, instances, ticket_configs, tickets | public |
| S3 | Organiser & place pages | `organisers/byAlias/{alias}`, `organisers/{o}/events|entities|locations`, `organisers/demo|last|public`, `places/suggest`, `places/{p}/address`, `forms/{form}` | — | `organiser_entities_views`, organisers | public |
| S4 | Reference data | `tags/asTree`, `formats/asTree`, `cities`, `countries`, `plans` | — | nested sets, `*_lls` | public |
| S5 | Accounts & auth | `users/signup`, `users/confirmation`, `users/forgotPassword`, `users/resetPassword`, `users/exists/{email}`, `auth/local`, `auth/social`, `auth/{provider}/link|callback`, `users/me*` | users, email_confirmations, password_resets, oauth_identities, organisers (auto-created) | users | public / jwt |
| S6 | Organiser profile | `organisers` CRUD, `organisers/{o}/media`, `contacts`, `urls`, `videoUrls`, `paymentOptions`, `holidayBreaks`, `priceCategories`, `…/publish|unpublish|toReview|withdrawReview` | organisers(+lls), media, contacts, urls, video_urls, payment_options, holiday_breaks, price_categories | | jwt + organiser.hasUser / CanCrud |
| S7 | Event management | `events` CRUD (nested JSON: texts, instances, locations, prices, tags, media), `events/{e}/clone`, publish/review, `PUT addresses/{google_place_id}` | events(+lls), event_instances, locations, addresses, price_groups, prices, event_* links | | jwt + organiser.hasUser |
| S8 | Registration | `ticketConfigs/generate`, `ticketConfigs` CRUD, `organisers/{o}/forms` CRUD + clone, `clients` | ticket_configs, forms, form_ticket_config, clients | | mixed — see §6 |
| S9 | Followers & mailing | `organisers/{o}/follow|unfollow`, `organisers/{o}/mail`, `filterSubscriptions` CRUD | organiser_follower, filter_subscriptions | | jwt |
| S10 | Calendar widget & billing | `organisers/{o}/calendar` (get/store/enable/disable; admin: destroy, setEndDate, addDays), `calendars/{uuid}`, `externalOrganiserCalendars`, `payments/mollie/{plan}/{calendar}`, `payments/mollie/{order}` (webhook) | organiser_calendars, external_organiser_calendars, orders | plans | jwt / public widget / webhook |
| S11 | Moderation | `events|organisers|places/{x}/approve|disapprove|approveAndPublish`, `…/votes`, `eventViews`, `organiserViews`, `placeViews`, `addressViews`, `organisers/{o}/attachUser|detachUser|setDemoLang` | status columns, organiser_user | admin views | admin |
| S12 | Taxonomy & geo admin | `tags|formats/{x}/publish…`, `toParent`, `deleteMany`, `unpublished`, `cities`/`countries`/`plans`/`addresses` CRUD, `affiches` | tags, formats, cities, countries, plans, addresses, affiches | | admin (affiches: see §6) |
| S13 | Tickets | `tickets/generate`, `tickets/confirm`, `events|organisers/{x}/vote/{0-5}` | tickets, votes | ticket_configs | jwt |
| — | Ops / docs | `api/documentation`, `docs/*` (Swagger UI), `__gen_email_html/{template}`, `mail/newCity`, `mail/spb` | — | | public |

Route counts by access at the router: **97 GET (63 public)**, 138 writes; 24 write routes have no auth middleware (most are intentionally public: signup, login, password reset, webhook, widget registration; the rest are in §8).

## 4. Facades and cross-cutting helpers

| Facade / helper | Backed by | Used for |
|---|---|---|
| `Api` (`app/Support/Api.php`) | `api` singleton | `getOrganiserIdFromRequest()`: `X-Organiser-Id` header **first**, then `{organiser}` route parameter, then any bound model using the `Organising` trait |
| `GMapsApi` (`app/Support/GMapsApi.php`) | `google_maps_api` | Google Place id → address + point; timezone lookup (keys from env) |
| `Cruder` | crudroller | declaring generic REST endpoints |
| `Relaqser` | relaqs | normalising/camelising request arrays and filters |
| `Yalt` / `ll()` helper | yalt | locale detection, `*_lls` translations, `ll($translations)` picks the current locale |
| `JWTAuth` | tymon/jwt-auth rc.2 | issue/refresh/parse tokens; token returned in `Authorization` response header |
| `Socialite` (+ providers VK, Google) | laravel/socialite 3 | stateless OAuth token login |
| `Mollie` | mollie/laravel-mollie 1.5 (API v1) | payments for plans |
| Laravel facades | framework | `Auth`, `DB`, `Mail`, `Notification`, `Log`, `Request`, `Validator`, `Route`, `Event`, `Storage` |
| `Uuid` | webpatser/laravel-uuid | order ids |

## 5. Access model

```mermaid
flowchart TB
  rq[Request] --> pub{route has auth middleware?}
  pub -- no --> ctl[Controller]
  pub -- jwt.auth --> jwt{valid JWT?} -- no --> e401[401]
  jwt -- yes --> act{user.activated?} -- no --> e403a[403 deactivated]
  act -- yes --> role{user.hasRole:admin?}
  role -- required and missing --> e403[403]
  role -- ok / not required --> org{organiser.hasUser?}
  org -- required --> hdr["organiser id = X-Organiser-Id header<br/>or route organiser or bound model"]
  hdr --> mem{admin or member of that organiser?} -- no --> e403o[403]
  mem -- yes --> ctl
  org -- not required --> ctl
  ctl --> crud{CrudController update/destroy?}
  crud -- yes --> can{"CanCrud: admin, creator, self,<br/>canBeUpdatedBy(), or member of item.organiser_id"}
  can -- no --> e403c[403]
  can -- yes --> ok[action]
  crud -- no --> ok
```

- Roles: only `admin` exists. "Organiser member" is the `organiser_user` link; a user switches organiser with `chosen`.
- Ownership is checked in two places that do not agree: `organiser.hasUser` trusts the header, `CanCrud` trusts the item. Controllers outside `CrudController` rely on the middleware only (VUL-20).
- `CrudController::store` has **no** ownership check; `index`/`show` none either (scoping by `model.filterBy` header only).

## 6. Integration points

| Integration | Direction | Endpoint / code | Data | Phase 1 state |
|---|---|---|---|---|
| Frontend SSR / browser | in | all `/api/*` | JSON camelCase, JWT in `Authorization`, `Accept-Language`, `X-Organiser-Id`, relaqs query | on, same origin through proxy |
| Embedded calendar | in | `GET calendars/{uuid}`, `POST externalOrganiserCalendars` (public), events of the organiser | widget config (site, lang, theme) | on |
| Mollie | out + in | `POST payments/mollie/{plan}/{calendar}` → Mollie create payment (amount = `plan.cost/100`, redirect + webhook URLs); `POST payments/mollie/{order}` webhook → fetch status → if OPEN→PAID: extend calendar, enable, `OrderPaid` event → mail | orders | test mode, no keys |
| OAuth providers | out | `auth/social` (token from frontend), `auth/{provider}/link`, `callback` | oauth_identities, users | hidden |
| Google Maps | out | `PUT addresses/{google_place_id}`, timezone in `GMapsApi` | addresses | no keys |
| Mail | out | 16 mailables + 8 notifications, triggered by observers and controllers; admin copies go to `config('app.email')` | — | `MAIL_DRIVER=log` |
| Media storage | local | spatie/medialibrary: upload `organisers/{o}/media`, conversions (sizes, WebP), `manipulate`; URLs built in SQL views | media, event_media, organiser_media | demo pools on local disk |
| Sentry | out | exception reporting | — | empty DSN |
| Swagger | in | `api/documentation` | L5-Swagger 2.0 annotations | public |
| iCal | in | `events/{e}/{i}/{date}/ical` | .ics | on |
| Sitemap | CLI | `php artisan sitemap:generate` | — | manual |

## 7. Key flows

### 7.1 "What's on" feed
```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant F as Frontend (SSR, proxy)
  participant A as API
  participant DB as PostgreSQL
  B->>F: GET /?city=tallinn
  F->>A: GET /api/eventInstanceViews?dateFrom&dateTo&filter=(cityAlias:=:tallinn)&limit
  A->>A: relaqs parses filter/fields/sort, EventInstanceView global scope validates dates
  A->>DB: SELECT … FROM event_instance_views CROSS JOIN get_repeats_for(event_instance_id, dateFrom, dateTo) AS calc_date<br/>WHERE NOT calc_date <@ ANY(breaks) AND status='APPROVED' AND published
  DB-->>A: rows (one per occurrence) + count
  A-->>F: JSON camelCase, X-Total
  F-->>B: HTML with events, map, covers /media/…/card-md.jpg
```

### 7.2 Sign-up, e-mail confirmation, login
```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant A as API
  participant DB as PostgreSQL
  participant M as Mail
  B->>A: POST /api/users/signup {email, data (e.g. organiser)}
  A->>DB: user with this email exists? → 409
  A->>DB: insert email_confirmations (4-digit code, data)
  A->>M: ConfirmEmail notification (code)
  B->>A: POST /api/users/confirmation {email, confirmationCode, password, signUpGeo}
  A->>DB: check code and expiry, create activated user with password
  A->>A: event EmailConfirmed → CreateOrganiserAfterRegister
  A->>DB: insert organiser + organiser_user (if data had one)
  A->>M: UserCreated, admin "New user" table mail (UserObserver)
  B->>A: POST /api/auth/local {email, password}
  A-->>B: 200 + Authorization: Bearer JWT (TTL 360 days)
```

### 7.3 Event creation and moderation
```mermaid
sequenceDiagram
  autonumber
  participant O as Organiser UI
  participant A as API
  participant DB as PostgreSQL
  participant M as Mail
  participant AD as Admin UI
  O->>A: POST /api/events (X-Organiser-Id) nested JSON
  A->>A: jwt.auth → organiser.hasUser → EventStoreRequest → CrudController::store
  A->>DB: events, events_lls (trigger: lexemes), event_instances (trigger: day_part, week_*), locations, prices, links
  A->>M: EventObserver: "NewEvent" to admin
  O->>A: PATCH /api/events/{id}/toReview
  A->>DB: status = IN_REVIEW
  A->>M: EventReview to admin
  AD->>A: PATCH /api/events/{id}/approveAndPublish (admin)
  A->>DB: status = APPROVED (+ approved flag), published = true
  A->>M: EventApproved to creator, FollowerEventApproved to all followers
```

### 7.4 Registration (tickets)
```mermaid
sequenceDiagram
  autonumber
  participant O as Organiser UI
  participant P as Participant
  participant A as API
  participant DB as PostgreSQL
  O->>A: POST /api/ticketConfigs/generate {eventId, instances[{id, capacity}], dateFrom, dateTo}
  A->>DB: get_repeats_for per instance → insert ticket_configs per date
  P->>A: GET /api/events/{e}/ticketConfigs, /ticketConfigs/{id}/freeSpots
  P->>A: POST /api/tickets/generate {ticketConfigId, amount} (jwt)
  A->>DB: read free spots (capacity − RESERVED − CONFIRMED), then insert N tickets RESERVED (no lock)
  P->>A: POST /api/tickets/confirm {tickets[], formData, formLanguage}
  A->>DB: status = CONFIRMED, form_data saved
```

### 7.5 Paid calendar widget (Mollie)
```mermaid
sequenceDiagram
  autonumber
  participant O as Organiser UI
  participant A as API
  participant DB as PostgreSQL
  participant MO as Mollie
  participant M as Mail
  O->>A: POST /api/payments/mollie/{plan}/{calendar} (jwt)
  A->>MO: create payment (amount, description, redirectUrl, webhookUrl …/payments/mollie/{orderId})
  A->>DB: insert orders (payment_id, product_id = calendar id, payed_by, status)
  A-->>O: {url} → redirect to Mollie checkout
  MO->>A: POST /api/payments/mollie/{order} (webhook, no auth)
  A->>MO: GET payment status
  alt OPEN → PAID
    A->>DB: calendar += plan.duration months, enabled
    A->>M: OrderPaid to admin
  end
  A->>DB: orders.payment_status = status
```

## 8. Findings from this analysis
All logged in [`docs/audit`](../../audit/INDEX.md):

| ID | Finding |
|---|---|
| VUL-17 | public `GET /api/locatedEventViews` returns creator/editor **e-mails** (from `event_views`) |
| VUL-18 | `CrudController::store` has no authorization; unauthenticated `update`/`destroy` fail with 500 (null user) instead of 401 |
| VUL-19 | `POST /api/ticketConfigs/generate` is public and creates registration sessions for any event |
| VUL-20 | `organiser.hasUser` trusts `X-Organiser-Id` over the route organiser: member of A may act on organiser B in custom controllers (followers mail, calendar enable/disable) — found by reading code, not exploited |
| VUL-21 | `ignoreStatus=1` on `eventInstanceViews` drops the APPROVED filter for anyone |
| VUL-22 | `ModelObserver` logs every created/saved model as JSON (personal data in logs) |
| VUL-23 | sign-up confirmation code is 4 digits from `rand()`, no rate limit on `users/confirmation` — a pending sign-up can be brute-forced and its password set by someone else |
| AN-30 | ticket reservation is check-then-insert without lock; RESERVED tickets never expire |
| AN-31 | paid plan always adds months, ignoring `plan.unit` (DAY/YEAR) |
| AN-32 | search input goes into `to_tsquery` raw: `a&` → 500 |
| AN-33 | the API writes logs into `storage/logs/laravel.log`; `artisan` run as root locally makes it unwritable → every logged request fails with 500 locally |

## 9. Where service boundaries would go (phase 2)
1. **Catalogue read model** (S1–S4): already isolated in SQL views — can become a read-only service or materialised views without touching writes.
2. **Identity** (S5): JWT, OAuth, confirmation — replace with a standard identity provider or Sanctum (UPG-05).
3. **Organiser workspace** (S6–S7): the CRUD core; needs a real authorization layer (policies) instead of middleware + `CanCrud` (UPG-21).
4. **Registration** (S8, S13): smallest, most valuable part for `eventify-me` — bookable slots, capacity with transactional locking, forms as JSON Schema (UPG-22).
5. **Billing** (S10): plans and Mollie, today tied to the calendar widget only; move to Payments API v2 with idempotent webhooks (UPG-09).
6. **Notifications**: all mails are synchronous side effects of observers; extract to queued jobs/events.
