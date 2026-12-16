# Eventify data model (snapshot 2018-05-12)

This document describes the **PostgreSQL schema itself**: tables, keys, enums, views, functions and triggers. It does not rely on the PHP code.
Where a meaning or a relation exists only in application code, it is marked *code-only*. Data examples come from the synthetic demo seed; they show shapes, not real usage.

| Artefact | What it is |
|---|---|
| [TABLES.md](TABLES.md) | every table and column, keys, FK with ON DELETE, indexes (generated) |
| [er/](er/) | Mermaid ER diagram per domain (generated) |
| [schema.dbml](schema.dbml) | the whole schema for [dbdiagram.io](https://dbdiagram.io) (generated) |
| [schema.sql](schema.sql) | `pg_dump --schema-only` — the reference |
| [tools/introspect.sql](tools/introspect.sql), [tools/generate.py](tools/generate.py) | how the above is produced |

Regenerate after any schema change:
```bash
psql -h localhost -p 55433 -U eventify eventify -At -f docs/architecture/data-model/tools/introspect.sql > /tmp/schema.json
python3 -I docs/architecture/data-model/tools/generate.py /tmp/schema.json docs/architecture/data-model
pg_dump -h localhost -p 55433 -U eventify -d eventify --schema-only --no-owner --no-privileges > docs/architecture/data-model/schema.sql
```

## 1. Size
| Object | Count | Notes |
|---|---|---|
| Tables | 69 | 11 translation tables `*_lls`, 15 link tables (14 pure n:m + `organiser_user` with `chosen`) |
| Foreign keys | 98 | 95 `ON DELETE CASCADE`, 3 `RESTRICT` (`addresses.city_id`, `regions.country_id`, `orders.plan_id`) |
| Relations without FK | 19 | listed in §7 and drawn dotted |
| Enums | 14 | §5 |
| Views | 7 | §6, the read model of the API |
| Functions / triggers | 8 + 1 aggregate / 4 | §6 |
| Extensions | `plpgsql` only | no PostGIS: coordinates are the built-in `point` type |

## 2. Domains

```mermaid
flowchart LR
  subgraph ID[Identity and access]
    users; roles; oauth_identities
  end
  subgraph GEO[Geo and places]
    countries --> cities --> addresses
    addresses --> places
    addresses --> locations
  end
  subgraph ORG[Organisers]
    organisers; contacts; holiday_breaks; payment_options; organiser_calendars
  end
  subgraph EV[Events and schedule]
    events --> event_instances
    tags; formats; calendar
  end
  subgraph PR[Pricing]
    price_groups --> prices; price_categories; currencies
  end
  subgraph REG[Registration]
    ticket_configs --> tickets; forms; clients
  end
  subgraph BILL[Billing]
    plans --> orders
  end
  subgraph ENG[Media and engagement]
    media; votes; affiches; filter_subscriptions
  end
  ORG -- "6 FK: created_by, members, followers" --> ID
  GEO -- "locations.organiser_id, places.contact_id" --> ORG
  EV -- "events.organiser_id + 3" --> ORG
  EV -- "event_instances.location_id" --> GEO
  EV -- "event_instances.price_group_id" --> PR
  EV -- "cover, gallery" --> ENG
  ORG -- "organiser_media" --> ENG
  REG -- "ticket_configs.event_id" --> EV
  REG -- "ticket_configs.location_id" --> GEO
  REG -- "organiser_id x3" --> ORG
  REG -- "tickets.user_id, clients.user_id" --> ID
  BILL -- "orders.payed_by" --> ID
  BILL -- "plans.currency_iso" --> PR
  ENG -- "votes, affiches, subscriptions" --> ID
  ENG -. "media.model_id, votes.voteable_id (polymorphic)" .-> ORG
  ENG -. "votes.voteable_id (polymorphic)" .-> EV
```

| Domain | Tables | Diagram |
|---|---|---|
| Geo and places | countries, regions, cities, addresses, places(+lls), place_memberships(+lls), locations(+lls) | [er/01-geo-places.md](er/01-geo-places.md) |
| Identity and access | users, roles, role_user, oauth_identities, email_confirmations, password_resets, gates | [er/02-identity.md](er/02-identity.md) |
| Organisers | organisers(+lls), organiser_user, organiser_follower, organiser_tag, organiser_media, contacts, urls, video_urls, payment_options(+lls), location_payment_option, holiday_breaks(+lls), organiser_calendars, external_organiser_calendars | [er/03-organisers.md](er/03-organisers.md) |
| Events and schedule | events(+lls), event_instances, event_tag, event_media, event_url, contact_event, event_holiday_break, calendar, formats(+lls), tags(+lls) | [er/04-events.md](er/04-events.md) |
| Pricing | price_groups, prices, price_categories(+lls), currencies | [er/05-pricing.md](er/05-pricing.md) |
| Registration | ticket_configs, tickets, clients, forms, form_ticket_config | [er/06-registration.md](er/06-registration.md) |
| Billing | plans(+lls), orders, products, products_llc | [er/07-billing.md](er/07-billing.md) |
| Media and engagement | media, votes, filter_subscriptions, affiches, affiche_organiser, affiche_place, affiche_user | [er/08-engagement.md](er/08-engagement.md) |
| System | migrations | [er/09-system.md](er/09-system.md) |

## 3. Core model in one picture

```mermaid
erDiagram
  users ||--o{ organiser_user : "member (chosen)"
  organisers ||--o{ organiser_user : ""
  organisers ||--o{ events : "organiser_id"
  organisers ||--o{ locations : "organiser_id"
  places |o--o{ locations : "place_id"
  addresses |o--o{ locations : "address_id"
  addresses |o--o{ places : "address_id"
  cities |o--o{ addresses : "city_id"
  events ||--o{ event_instances : "event_id"
  locations |o--o{ event_instances : "location_id"
  price_groups |o--o{ event_instances : "price_group_id"
  price_groups ||--o{ prices : ""
  events ||--o{ ticket_configs : "event_id"
  locations ||--o{ ticket_configs : "location_id"
  ticket_configs ||--o{ tickets : ""
  users ||--o{ tickets : "user_id"
  clients |o--o{ tickets : "client_id"
  forms }o--o{ ticket_configs : "form_ticket_config"
  events }o--o{ tags : "event_tag"
  events |o..o{ formats : "format_id (no FK)"
  events }o--o{ holiday_breaks : "event_holiday_break"
  calendar |o..o{ event_instances : "date / week_day / week_number (logical)"
```

Reading it:
- An **organiser** (company or person) is run by users (`organiser_user`, `chosen` = the organiser the user currently acts as). Users can also follow organisers.
- An **event** belongs to one organiser and describes *what*: texts per locale, audience, ages, languages, format, tags, cover, scheduling type, moderation status.
- An **event instance** describes *when and where*: a location, a start time and duration, and either a fixed `date` or a repeat rule (`week_day` + optional `week_number`). Prices hang on the instance through a **price group**.
- A **location** is the organiser's own pointer to an address, optionally inside a shared **place** (venue). Places are moderated and shared between organisers.
- **Registration** is separate from the schedule: a **ticket config** opens a session for (event, location, date, start time) with a capacity; **tickets** are the registrations; **forms** (JSON Schema) collect extra data; a **client** is the organiser's CRM card of a user.
- **Billing** is only for organisers paying for a **plan** (orders with Mollie payment status). Tickets have no payment record.

## 4. Domains in detail

### 4.1 Geo and places
- `countries` (ISO-2, default `locale`, `currency_iso` → `currencies`, phone code, map centre `point`) → `regions` → `cities` (`alias` unique, used in URLs and filters like `cityAlias`; `zoom` for the map).
  `regions` is not referenced by `cities` (no `region_id`): regions are an unused branch.
- `addresses`: free text address, `postal_code`, mandatory `point`, optional `google_place_id` (unique) — address geocoded with Google Places.
- `places`: a shared venue. No own coordinates; position comes from its `address_id`. Has `contact_id` and moderation (`status`, `published`, `status_changed_*`, `published_*`). Texts in `places_lls` with full-text vectors.
- `place_memberships(+lls)`: named membership/subscription types of a place (title, description only). Not used by any view; empty in data.
- `locations`: organiser-owned "where" (`organiser_id` NOT NULL) = address and/or place, optional own `point`, texts in `locations_lls` (e.g. "Room 2"). Payment options are linked per location (`location_payment_option`).
- `point` values are stored as **(latitude, longitude)**; views expose `point[0] AS lat`, `point[1] AS lng`.

### 4.2 Identity and access
- `users`: `email` is **not unique and nullable** in the database (OAuth users may have no e-mail); `password` nullable (OAuth-only users); `activated` flag (e-mail confirmed); `interface_language`; `languages` (json array of ISO-2); sign-up and last-seen IP and geo point.
- `roles` + `role_user`: classic RBAC tables; the only role in use is `admin`.
- `oauth_identities`: (`provider`, `provider_user_id`, `token`) per user. No unique constraint on (`provider`, `provider_user_id`).
- `email_confirmations`: 4-character `confirmation_code`, target `email`, optional `user_id`, `data` jsonb (e.g. pending changes).
- `password_resets`: (email, token), no PK, no FK — the Laravel default table.
- `gates`: only `id` and timestamps, empty — placeholder.

### 4.3 Organisers
- `organisers`: `name`, `alias` (unique, public URL), `slug`, `activity_types` (jsonb array, e.g. `LEARNING_CENTER`; the list is *code-only*), `languages`, `cover_media_id` (no FK), `demo_lang` (language used to show the organiser's demo content), moderation (`status`, `published`, `status_changed_*`). Texts in `organisers_lls`.
- `organiser_user` (members, `chosen`), `organiser_follower` (followers), `organiser_tag`, `organiser_media` (gallery).
- `contacts`: per organiser, `phones`/`emails`/`languages` as jsonb arrays; linked to events (`contact_event`) and as a place contact (`places.contact_id`).
- `urls` (typed by enum `url_type`: social networks, website, `EXTERNAL_SIGNUP`) and `video_urls`; events link URLs through `event_url`.
- `payment_options(+lls)`: how an organiser accepts money (`payment_method` enum, optional `url`, texts) — informational, not a payment integration.
- `holiday_breaks(+lls)`: organiser's date ranges with no sessions, linked to events via `event_holiday_break`; views turn them into `daterange` arrays.
- `organiser_calendars`: an embeddable calendar widget per organiser (`id` is a UUID used as a public key, `enabled`, `enabled_at`, `seconds_left` — remaining paid time). `external_organiser_calendars`: where the widget is embedded (`external_id` PK, `options` jsonb with site, language, theme).

### 4.4 Events and schedule
- `events`: see §3. Notable columns:
  - `scheduling_type` — `SPECIFIC_DATES` (instances with `date`), `REGULAR` (instances with `week_day`/`week_number`, bounded by `date_from`/`date_to`), `EXHIBITION` (open over a period).
  - `status` (`review_status`) and **also** `approved` (boolean) and `published` (boolean). The public read model needs `status = APPROVED` and `published = true` (filter *code-only*).
  - `age_from`/`age_to` (double) **and** `age_categories` (jsonb array of `age_category`); `audience`, `adult_presence`, `languages` (jsonb), `is_free_event`.
  - `metadata` jsonb — free form. The demo seed stores `online`, `cancelled`, `registration`, `category` there because the schema has no columns for them.
  - `format_id` (no FK) → `formats`; `cover_media_id` → `media`; `slug` for URLs.
- `events_lls`: `title`, `description`, `pricing_comment` per locale; `title_lexemes`, `description_lexemes` are filled by a trigger; the older `lexemes` column is **never filled** (see §8).
- `event_instances`: `starts_at` (time), `duration` (minutes), `date` **or** `week_day` (1 = Monday … 7 = Sunday) + `week_number` (n-th such weekday of the month; NULL = every week), `day_part` (1 morning, 2 afternoon, 3 evening) — set by trigger.
- `calendar`: one row per day 2000-01-01…2100-01-01 (36 526 rows) with ISO `week_day` and `week_number = ceil(day_of_month / 7)` — the n-th occurrence of that weekday in the month ("2nd Tuesday"). Used to expand regular instances into dates.
- `formats(+lls)` and `tags(+lls)`: trees stored as **nested sets** (`_lft`, `_rgt`, `parent_id`); `formats.enum_format` maps a tree node to the `event_format` enum.

### 4.5 Pricing
- `price_groups`: only an id — a bag of prices shared by event instances.
- `prices`: `amount` (double precision, currency units), `currency_iso`, `per` (`price_per`: session, pack, week, month …), optional `price_category_id`.
- `price_categories(+lls)`: who the price is for (age range, `age_categories`), owned by an organiser.
- `currencies`: ISO-3 PK, one-character `symbol`, `prepend`.

### 4.6 Registration: tickets and forms
- `ticket_configs`: opens registration for a session = (`event_id`, `location_id`, `date`, `starts_at`) with `capacity`, `duration`, `enabled`, `organiser_id`. **`starts_at` is varchar** here (time in `event_instances`), and there is no `event_instance_id`: the link to the schedule is logical.
- `tickets`: one registration of a `user_id` (NOT NULL — no anonymous registration) for a ticket config; `status` (`ticket_status`: RESERVED, CONFIRMED, PAID, CANCELED); a price snapshot (`price` integer, `price_currency` char(3) without FK, `price_per`); `form_data`, `form_language`, `message`; optional `client_id`.
- `forms`: organiser's registration forms as **JSON Schema + UI schema** (react-jsonschema-form), `data` defaults, e-mail templates for organiser and client, optional attached file (`file_media_id`), soft delete (`deleted_at`, `deleted_by`). Linked to ticket configs by `form_ticket_config` (no PK).
- `clients`: organiser ↔ user card with the last `form_data`.
- Capacity is not enforced in the database: "taken spots" is computed in code from ticket statuses (*code-only*, see [AN-03](../../audit/ANOMALIES.md)).

### 4.7 Billing: organiser plans
- `plans(+lls)`: tariff (`duration` × `unit` DAY/MONTH/YEAR, `cost` integer in minor units, `currency_iso`, validity window `starts_at`/`ends_at`, `published`, `ordering`, `state` smallint, `locale`).
- `orders`: UUID PK, `plan_id` (RESTRICT), `payed_by` user, `payment_id` (Mollie payment id), `payment_status` (enum = Mollie statuses), `product_id` (varchar) — holds the UUID of the paid `organiser_calendars` row; no FK, different type.
- `products`, `products_llc` (sic, not `_lls`): empty placeholders with only ids.
- What a paid plan unlocks is *code-only*: on a PAID webhook the calendar in `product_id` gets `plan.duration` more time (months, regardless of `plan.unit`, AN-31) and is enabled.

### 4.8 Media and engagement
- `media`: Spatie medialibrary table — polymorphic owner (`model_type`, `model_id`), `collection_name`, `disk`, file data, `custom_properties`, `responsive_images`. In data every media row belongs to an organiser (`model_type = 'organisers'`); events reach images through `event_media` / `cover_media_id`. Views build URLs as `/{disk}/{model_type}/{model_id}/{id}/conversions{{size}}.jpg`.
- `votes`: polymorphic rating (`voteable_type` = `events` | `organisers`, `vote` smallint, `user_id`). Views average it into `rating`. Index on (voteable_id, voteable_type, user_id) is **not unique** — one user can vote many times.
- `filter_subscriptions`: a saved search (`url_params` jsonb: city, lang, formats, languages) per user — for "new events matching my filter" e-mails.
- `affiches`: curated public lists ("posters") with `alias`, a relaqs `filter_string` and `search_config`, linked to users, organisers and places. `id` has no default (see [AN-04](../../audit/ANOMALIES.md)).

## 5. Enums
| Enum | Values | Used by |
|---|---|---|
| `review_status` | `''`, IN_REVIEW, APPROVED, DISAPPROVED | events, organisers, places (`''` = draft, AN-05) |
| `scheduling_type` | SPECIFIC_DATES, REGULAR, EXHIBITION | events |
| `event_format` | CONCERT, THEATER, SHOW, STAND_UP_SHOW, COURSE, MASTER_CLASS_WORKSHOP, LITERATURE_GATHERING, LECTURE, EXPO, IN_DOOR_EXCURSION, OUT_DOOR_EXCURSION, HOLIDAY_CAMP, MEETUP, INTERACTIVE_ACTIVITY | formats.enum_format |
| `event_audience` | FAMILY, KIDS, ADULTS | events.audience |
| `age_category` | BABY, TODDLER, PRIMARY, TEEN, JUNIOR, ADULT, SENIOR | enum type exists; columns store it inside jsonb arrays |
| `adult_presence` | MANDATORY, OPTIONAL, NOT_ALLOWED | events |
| `language_level` | BASIC, CONVERSATIONAL, FLUENT, NATIVE | no column uses it |
| `reservation` | REQUIRED, OPTIONAL, NOT_POSSIBLE | no column uses it |
| `price_per` | SESSION, PACK, WEEK, MONTH, TRIMESTER, SEMESTER, YEAR | prices, tickets |
| `payment_method` | CASH, BANK_TRANSFER, BANK_CARD, ONLINE_BOOKING | payment_options |
| `payment_status` | OPEN, CANCELLED, EXPIRED, FAILED, PENDING, PAID, PAIDOUT, REFUNDED, CHARGED_BACK | orders (Mollie) |
| `plan_unit` | DAY, MONTH, YEAR | plans |
| `url_type` | FACEBOOK, TWITTER, VKONTAKTE, INSTAGRAM, YOUTUBE, GLOBE, EXTERNAL_SIGNUP | urls |
| `ticket_status` | RESERVED, CONFIRMED, PAID, CANCELED | tickets |

## 6. Read model: views and database logic

The API reads lists through views that flatten translations into `{locale: text}` JSON objects (`jsonb_object_agg(locale, title)`).

| View | Grain | Built from | Notes |
|---|---|---|---|
| `event_instance_views` | one row per event instance | events, lls, instance, location → address → city, place, cover, tags, price group → prices (+ category, currency), rating, holiday breaks as `daterange[]` | **INNER JOIN** on texts, cover and tags (AN-07). No status filter in the view. Feeds the main "what's on" list (repeats expanded with `get_repeats_for`) |
| `event_views` | one row per event | events, organiser JSON, cities/countries of its instances, min/max dates, cover, tags, rating, creator/editor JSON, holiday breaks | exposes `creator`/`editor` incl. **e-mail** (VUL-17); `_txsearch` = `events_lls.lexemes`, never filled — a dead column (search uses `title_lexemes`/`description_lexemes`, AN-27) |
| `located_event_views` | event × location (`DISTINCT`) | `event_views` + instances + location address + place | the map view; inherits creator/editor e-mails |
| `organiser_views` | one row per organiser | texts, members (`users` JSON with e-mails), events count, cities, cover, tags, rating, creator/editor | admin list |
| `organiser_entities_views` | one row per organiser | distinct formats, scheduling types, languages, age categories, tags, holiday breaks over its events | filter facets for an organiser page |
| `place_views` | one row per place (`DISTINCT ON`) | texts, address, organisers using it, creator/editor/status changer | **join bug**: `status_changer` joins on the editor id (AN-28) |
| `address_views` | one row per address that has a place | places at it, organisers using it | **key bug**: organisers keyed by `organiser_id::character(1)` — ids sharing a first digit overwrite each other (AN-29) |

| Function / trigger | What it does |
|---|---|
| `get_repeats_for(instance_id, date_from, date_to) → setof date` | dates of one instance in a window: its `date`, or every `calendar` day with the same `week_day` (and `week_number` if set) inside both the window and the event's `date_from…date_to` (defaults 2010-01-01…2100-01-01). Holiday breaks are **not** applied here |
| `day_part_calc(time)` + trigger `event_instance_day_part` | sets `day_part` 1/2/3 (00–12, 12–18, 18–24) and, for dated instances, copies `week_day`/`week_number` from `calendar` |
| `events_lls_tsvector`, `organisers_lls_tsvector`, `places_lls_tsvector` triggers | fill `title_lexemes` / `description_lexemes` with `to_tsvector(locale_to_ts_lang(locale), …)` |
| `locale_to_ts_lang(char)` | ISO-2 → text search config; 15 languages, **no Estonian or Latvian**, fallback English (AN-08) |
| `tsvector_agg` aggregate | concatenates vectors of all locales |
| GIN indexes | `to_tsvector(locale_to_ts_lang(locale), title/description)` on events_lls, organisers_lls, places_lls; `to_tsvector('english', name)` on organisers |

## 7. Relations not enforced by the database
Drawn dotted in the ER diagrams; full list in `tools/generate.py` (`IMPLICIT`).

| Kind | Relation | Consequence |
|---|---|---|
| implicit | `events.format_id → formats.id` | an event can point to a missing format; it then drops out of facet views |
| implicit | `organisers.cover_media_id → media.id` | dangling cover possible |
| implicit | audit columns: `*.updated_by` (events, organisers, places, addresses), `forms.created_by/updated_by/deleted_by`, `addresses.created_by` → `users.id` | deleting a user leaves dangling audit ids here while cascading elsewhere |
| implicit | `formats.parent_id`, `tags.parent_id` (nested set) | tree consistency only in code |
| implicit | `tickets.price_currency → currencies.iso` | |
| polymorphic | `media(model_type, model_id)`, `votes(voteable_type, voteable_id)` | no integrity at all; type strings are table names |
| logical | `event_instances` ↔ `calendar` by date / weekday | calendar must cover the dates (2000–2100) |
| logical | `orders.product_id` (varchar) → `organiser_calendars.id` (uuid) | a paid order can point to a missing calendar |
| logical | `ticket_configs(event_id, location_id, date, starts_at)` ↔ `event_instances` | a ticket config is not tied to a specific instance; changing the schedule does not move registrations |

## 8. Integrity and design notes
Links point to the audit log; IDs are shared with [`docs/audit`](../../audit/INDEX.md).

1. **Cascades from users.** 95 of 98 FKs cascade. Deleting a user deletes the organisers they created (`organisers.created_by`), and with them events, instances, ticket configs, tickets of other users, forms and clients (AN-26).
2. **Duplicate moderation state** on events: `status`, `approved`, `published` can disagree (seed keeps them in sync; nothing in the DB does).
3. **No uniqueness** where the domain needs it: `users.email`, `oauth_identities(provider, provider_user_id)`, `votes(user, voteable)`, `tickets(user, ticket_config)`.
4. **Money types are mixed**: `prices.amount` double in major units, `plans.cost` integer in minor units, `tickets.price` integer with unclear unit (AN-10).
5. **Time types are mixed**: `event_instances.starts_at` time, `ticket_configs.starts_at` varchar; no time zones anywhere (`timestamp without time zone`, local times of the venue).
6. **No capacity or overlap constraints**: capacity, double booking, instance overlaps and holiday breaks are all application logic.
7. **Unused objects**: `regions` (no city links), `place_memberships(+lls)`, `gates`, `products`, `products_llc`, enums `language_level`, `reservation`.
8. **Full-text search**: per-locale vectors are maintained by triggers and used for search; `events_lls.lexemes` and `event_views._txsearch` are dead (AN-27); Estonian falls back to English stemming (AN-08).
9. **Views leak personal data**: `event_views`, `located_event_views`, `organiser_views`, `place_views`, `address_views` embed user e-mails; at least `located_event_views` is public (VUL-17).
10. **View bugs**: `place_views.status_changer` (AN-28), `address_views` organiser key (AN-29); INNER JOIN hides events without cover/tags (AN-07).
11. **Translations pattern** `*_lls` (locale, parent_id, texts) with unique (parent, locale) is consistent across 11 tables and maps well to a modern `jsonb` translations column (UPG-17).
