# doge-eventify

Revival of the Eventify startup (2018 snapshot): Laravel 5.6 REST API (`api/`) and Next.js 5 SSR frontend (`frontend/`).

- **Phase 1** — run as is, locally in Docker and on Railway, with synthetic demo data for Tallinn.
- **Phase 2** — stack upgrade (PHP 8 / Laravel 11, Next 14+, Postgres 16).

The code is a snapshot of commit `848ae95` (api) and `85cedb4` (frontend) dated 2018-05-12; later work (2018–2020) is not included.

All data in this project is synthetic. Demo accounts use `@example.test` addresses.

## Live demo (Railway)

- Site: https://eventify-frontend-tallinn-demo.up.railway.app
- API: https://eventify-api-tallinn-demo.up.railway.app/api/countries
- Demo logins: [`docs/DEMO-ACCOUNTS.md`](docs/DEMO-ACCOUNTS.md) (test accounts only; data may be reset at any time)

Audit logs (anomalies, vulnerabilities, upgrade needs, deploy log): [`docs/audit/INDEX.md`](docs/audit/INDEX.md).

Architecture (data model, backend service map, diagrams): [`docs/architecture/README.md`](docs/architecture/README.md).

See `CLAUDE.md` for how to run, and `requirements/INDEX.md` for requirements.
