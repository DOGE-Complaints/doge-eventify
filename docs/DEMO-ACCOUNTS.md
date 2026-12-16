# Demo accounts and data

All accounts are synthetic and use the reserved `example.test` domain. The password is a **public test value**: never reuse it anywhere real.

**Password for every account:** `eventify-demo-2018` (constant `TallinnDemoSeeder::PASSWORD`).

| Role | Email | What it has |
|---|---|---|
| Admin | `admin@example.test` | role `admin` (the only system role in the 2018 schema) |
| Organiser | `organiser@example.test` | owner of organiser #1 "Kaja Stuudio": weekly course with registration, sold-out and almost sold-out sessions, multi-day workshop, online lecture, draft / cancelled / in-review events, forms, holiday breaks, embedded and external calendars |
| Manager | `manager@example.test` | member of organiser #1 (not chosen) and #2 (chosen) — the 2018 model has no separate manager role, a manager is a second user in `organiser_user` |
| Participant | `participant@example.test` | tickets, filter subscription, follows, votes |
| Organiser owners | `org-002@example.test` … `org-150@example.test` | one per organiser |
| Participants | `user-001@example.test` … `user-300@example.test` | ticket holders, followers, voters |

## What the seeder covers
Run: `php artisan db:seed --class=TallinnDemoSeeder --force` (idempotent: truncates content tables, keeps `currencies`, `roles`, `calendar`, `migrations`).

- **Window:** 21 days back … 92 days ahead of the run date; target 1500 sessions (expanded event instances).
- **Geography:** 60 real venues (approximate coordinates) — Tallinn: Vanalinn, Kesklinn, Rotermann, Telliskivi, Kalamaja, Kadriorg, Pirita, Nõmme, Lasnamäe, Mustamäe, Ülemiste; plus Tartu, Pärnu, Narva, Riga, Helsinki. Countries EE/LV/FI, 6 regions.
- **Formats & tags:** two-level trees (nested sets) with en/ru/et titles: concerts, workshops, lectures, yoga & wellness, kids, exhibitions, networking, sport, theatre.
- **Scheduling:** single dates, multi-day (`SPECIFIC_DATES`), weekly (`REGULAR`, some open-ended), `EXHIBITION`; Christmas and New Year `holiday_breaks`.
- **Languages** et/ru/en; age categories; audience; `adult_presence`; "with kids" flag in `events.metadata.withKids`.
- **Prices:** free and paid, several price categories (adult/child/student/senior/family), per session / pack / month, EUR plus USD and GBP.
- **Statuses:** published+approved, draft (`status=''`, unpublished), in review, disapproved, cancelled.
- **Registration:** `ticket_configs` with capacity, tickets in all statuses; sold out = taken spots (RESERVED+CONFIRMED) equal capacity; almost sold out = 1–2 spots left; forms (JSON schema) linked to ticket configs; clients.
- **Orders:** plans (trial/month/year) and orders in every `payment_status`.
- **Also:** filter subscriptions, organiser followers, votes (ratings), affiches with organisers/places/users, embedded organiser calendars and external calendars, contacts, URLs, payment options, place memberships.
- **Peaks:** New Year's Eve, New Year's Day, Independence Day 24.02, more single events on weekends.

## Gaps of the 2018 schema (mapped, not invented)
- **Online events:** no field — a location with the address "Online — link after registration" and `events.metadata.online = true`.
- **Cancelled events:** no status — `published = false`, `metadata.cancelled = true`, description prefixed "CANCELLED".
- **Orders** are payments for organiser plans (embedded calendar), not for event tickets; ticket payments are only a ticket status.
