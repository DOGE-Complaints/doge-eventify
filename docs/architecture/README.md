# Architecture — Eventify snapshot 2018-05-12

| Document | What it covers |
|---|---|
| [data-model/DATA-MODEL.md](data-model/DATA-MODEL.md) | PostgreSQL model read from the database catalogs (no PHP): 9 domains, 69 tables, 98 FK + 19 relations without FK, 14 enums, 7 views, functions and triggers, integrity notes |
| [data-model/er/](data-model/er/) | ER diagram per domain (Mermaid, generated) |
| [data-model/TABLES.md](data-model/TABLES.md) | every column, key and index (generated) |
| [data-model/schema.dbml](data-model/schema.dbml), [schema.sql](data-model/schema.sql) | the schema for dbdiagram.io and as `pg_dump --schema-only` |
| [data-model/PLUGIN-TABLES.md](data-model/PLUGIN-TABLES.md) | the `eventify-me` WordPress plugin (separate repo): event as WP post, concrete sessions, booking orders and booked sessions, global settings |
| [backend/BACKEND-SOA.md](backend/BACKEND-SOA.md) | the Laravel monolith as logical services: context, layers, 13 services with routes and tables, facades, access model, integrations (Mollie, OAuth, Google Maps, mail, media), sequence diagrams of key flows, where boundaries would go |

Diagrams are Mermaid: GitHub renders them. The 20 diagrams of DATA-MODEL, er/ and BACKEND-SOA were checked with `mermaid-cli`; the 2 in PLUGIN-TABLES are not checked yet.
Findings from this analysis are in the audit log ([`../audit/INDEX.md`](../audit/INDEX.md)): VUL-17…VUL-23, AN-26…AN-35, UPG-21, UPG-22.

## Keeping it current
- Data model: re-run `data-model/tools/introspect.sql` + `tools/generate.py` (see DATA-MODEL.md) after any migration; hand-written parts (DATA-MODEL.md, `IMPLICIT` in the generator) need review.
- Backend: route numbers come from `php artisan route:list`; update BACKEND-SOA.md §3 when routes change.
