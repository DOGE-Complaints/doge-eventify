# 03b · REST API

**Status:** Draft · **Updated:** 2026-12-21
**Sources:** decisions agreed on 2026-12-21 (§2); [CANON.md](CANON.md) (documents, receipts, error codes); [SEARCH.md](../02-data-model/SEARCH.md) (search); [HUB-SCHEMA.md](../02-data-model/HUB-SCHEMA.md) (tables); RFC 9457 (problem details). Specification: [openapi.yaml](openapi.yaml), OpenAPI 3.1; checked with `openapi-spec-validator` after bundling with the canon (§13).

The machine API of one hub: provider plugins send their data and follow what happened to it; anyone can search and read public cards. The web front end of the hub (Phoenix LiveView) and MCP agents do not use this API.

## 1. Scope

| In this document | Elsewhere |
|---|---|
| Endpoints, limits, idempotency, change feed, self-check, public views, errors, rate limits | Document formats and receipts: `CANON.md` |
| Which token each endpoint needs (scopes) | How tokens are issued, site keys, users, the DOGE passport gate: `05-AUTH.md` |
| The REST side of reconciliation | What drift means and how it is repaired: [04-PLUGIN-HUB-BRIDGE.md](../04-PLUGIN-HUB-BRIDGE.md) |
| | Agents: `MCP.md`; `POST /federation/search` between hubs: [07-FEDERATION.md](../07-FEDERATION.md) §7 |

## 2. Decisions

| # | Decision |
|---|---|
| R-01 | **REST is for machines only.** The hub's pages, provider cabinet, favourites and follows are Phoenix LiveView with a web session. |
| R-02 | **Path version `/api/v1`**, independent of the canon version carried in each document. A new API major only for incompatible changes of the endpoints themselves. |
| R-03 | **One ingest endpoint** `POST /api/v1/ingest`: a batch of canon documents of any types, **at most 88 documents and 8 880 000 bytes**, one receipt; applied in dependency order. |
| R-04 | **Synchronous receipt** after validation and storage; later decisions through the site's **change feed** `GET /api/v1/feed`, polled by the plugin. The hub never calls the site (D-06). |
| R-05 | **`Idempotency-Key`** on every ingest request: the same key and body within 24 hours return the stored receipt and change nothing. |
| R-06 | **Self-check both ways**: manifests through ingest, and `GET /api/v1/records` shows what the hub holds from the site with versions, hashes and statuses. |
| R-07 | **Public read without sign-in**: `POST /api/v1/search` with the canon `search_filters`, public cards of offerings, venues, hosts and parties, the vocabulary. Responses are public **views**, not canon. |
| R-08 | **`GET /api/v1/meta`**: hub id and name, accepted canon versions, limits, policy version, vocabulary version, trusted issuer. |
| R-09 | **RFC 9457 problems** for request-level errors; per-record errors in the receipt. Opaque cursors. Default limits: ingest 60 requests per minute per site, search 30 per minute per IP; `429` with `Retry-After`. |
| R-10 | **OpenAPI 3.1** that references the canon files instead of copying them; checked in the repository (§13). Endpoints declare Bearer tokens and scopes `canon:write`, `canon:read_own`. |

## 3. Overview

```mermaid
flowchart LR
  subgraph site["Provider site"]
    plugin["eventify-me 2.0"]
  end
  subgraph hub["Hub (Phoenix)"]
    meta["GET /meta"]
    ingest["POST /ingest"]
    feed["GET /feed"]
    records["GET /records"]
    pub["POST /search<br/>GET /offerings, /venues,<br/>/hosts, /parties, /terms"]
    web["LiveView pages<br/>(not this API)"]
  end
  idp["doge-identity"]
  public["Apps, aggregators,<br/>other sites"]
  plugin -->|"token for this hub<br/>(site key)"| idp
  plugin -->|"before a batch"| meta
  plugin -->|"canon documents"| ingest
  plugin -->|"every 5 min and<br/>after each push"| feed
  plugin -->|"self-check"| records
  public --> pub
  ingest -.->|"decisions later"| feed
```

## 4. Conventions

- Base path `/api/v1`; JSON in UTF-8; `Content-Type: application/json` for bodies; problems as `application/problem+json`.
- Moments are RFC 3339 with offset; ids are hub UUIDs (`hub_id`) or the source's `external_id`; amounts and coordinates are strings (CANON.md §6.2).
- **Cursors** are opaque strings; a client stores them as given. Lists are ordered (feed: oldest first; instances: earliest first).
- **Caching:** public cards carry `ETag` and `Cache-Control` (short, e.g. 60 s); `/meta` and `/terms` longer (e.g. 10 min).
- **CORS:** public read endpoints allow any origin; ingest, feed and records do not answer cross-origin requests.
- **Request id:** every answer carries `X-Request-Id`; receipts and problems repeat it, and the hub logs it.

## 5. Ingest

### 5.1 Who may write
Only provider plugins write through REST. A request carries `Authorization: Bearer <token>`: a doge-identity token obtained with the site key of this site for this hub, with scope `canon:write`, audience = this hub. The hub derives `source = plugin`, the site and its party from the token, never from the body (CANON.md §4). The site and its hub connection must be `active`; otherwise `403`.

MCP agents write through MCP; the hub form writes inside the application. Both use the same ingest code and the same canon validation.

### 5.2 Request and processing

```http
POST /api/v1/ingest
Authorization: Bearer <token>
Idempotency-Key: 9f0c2b7e4d1a43c8b6e5f7a1d2c3b4a5
Eventify-Plugin-Version: 2.0.3
Content-Type: application/json

{ "documents": [ { "type": "host", … }, { "type": "offering", … }, { "type": "instance_batch", … } ] }
```

```mermaid
sequenceDiagram
  participant P as Plugin
  participant H as Hub /ingest
  participant DB as Hub database
  participant J as Oban jobs
  P->>H: POST /ingest (token, Idempotency-Key, documents)
  H->>H: token, site active, size ≤ 8 880 000 B, JSON, 1–88 documents
  H->>DB: Idempotency-Key seen with this body? → return stored receipt
  loop each resource, in dependency order
    H->>H: canon version supported? schema (JSV), rules (CANON §10)
    H->>DB: owner and record_version check, store, ContentVersion
    H->>J: admission / moderation, media, tag resolution, embeddings
  end
  H->>DB: store receipt under the key (24 h)
  H-->>P: 200 receipt
  J-->>DB: decisions → sync.feed_event
  P->>H: GET /feed?cursor=…
  H-->>P: decisions, state changes
```

1. **Request checks** (whole request): token and scope; site and hub connection active; body ≤ 8 880 000 bytes (`413`); `Content-Type` (`415`); JSON object with `documents` (`400`); 1–88 documents (`422`); rate limit (`429`).
2. **Idempotency:** the hub stores (site, key, sha256 of the body, receipt) for 24 hours (`sync.ingest_request`; MCP keys are stored per agent client in the same table). The same key with the same body returns the stored receipt with `Idempotent-Replayed: true`; the same key with another body is `409`.
3. **Order:** hosts → slot types → offerings → instance batches → availability → tombstones → manifests. So most references inside one batch resolve at once.
4. **Each resource on its own:** every resource (every instance of a batch, every availability item) is validated and stored in its own transaction. One bad resource never blocks the others; the receipt has one result per resource (CANON.md §8).
5. **After storage, asynchronously:** admission and moderation by the hub's AI, media download and checks, tag resolution, venue matching, embeddings. Their results go to the feed.

The answer is `200` with the receipt whenever the request itself was valid, even if every resource was rejected.

### 5.3 Idempotency-Key
- Required, 16–128 characters of `A–Z a–z 0–9 _ -`; a random UUID without dashes is enough.
- A plugin keeps the key of a request until it has the receipt, and re-sends with the same key after a timeout or a network error.
- `record_version` already makes repeated documents harmless; the key also saves the work and returns the identical receipt.

## 6. Change feed

### 6.1 Reading
`GET /api/v1/feed?cursor=…&limit=…` with scope `canon:read_own` returns events about this site's records, oldest first (agents read their party's events through MCP `get_changes`), and `next_cursor`. Without a cursor it starts at the oldest event kept.

- The plugin polls **every 5 minutes** and **after each push**; when a page is full it reads on at once.
- Events are kept **30 days**. An older cursor answers `410 cursor-expired`; the plugin then runs a full reconciliation (§8) and starts from the newest cursor it receives.

### 6.2 Events

| `event_type` | When | `payload` |
|---|---|---|
| `decision` | admission, moderation, media review, tag resolution, duplicate, venue match decided on a stored version | the decision as in a receipt (`decision_id`, type, outcome, reasons, details) |
| `state_changed` | a record becomes visible, hidden, removed, or returns to review (new policy, significant change) | `{from, to, reason}` with the status values of §7 |
| `reference_resolved` | a pending reference arrived | `{references}` |
| `reference_expired` | a reference stayed pending too long (72 hours, [04-PLUGIN-HUB-BRIDGE.md](../04-PLUGIN-HUB-BRIDGE.md) §6) | `{references}` |
| `media_result` | an image was stored or rejected | `{url, outcome, code}` |
| `venue_link` | a place was matched, a link was confirmed, rejected or revoked | `{venue_id, state, confirmed_by_venue}`; after `active` the plugin may send `venue_id` |
| `drift_report` | a manifest was compared (§8) | `{resource_type, generated_at, missing_in_hub, missing_in_source, version_mismatch, hash_mismatch}` (lists of `external_id`) |
| `contract_notice` | a canon or API version this site uses will stop being accepted | `{version, supported_until}` |

## 7. Records: self-check

- `GET /api/v1/records?type=offering&status=…&changed_since=…&cursor=…` lists what the hub holds from this site: `external_id`, `hub_id`, `record_version`, `sha256` of the stored document (CANON.md §7.3), status, `updated_at`.
- `GET /api/v1/records/{type}/{external_id}` adds pending references, the latest decisions and the public URL.
- **Status values:** `visible`, `hidden` (accepted but not shown: unpublished, duplicate, party suspended), `pending_reference`, `in_review`, `rejected`, `removed`.

A plugin compares this list with its own records: a different version or hash means a missed or reordered write; a record missing in the hub is re-sent; a record the plugin no longer has is sent as a tombstone. The plugin can find drift without waiting for the hub.

## 8. Reconciliation over REST
1. The plugin sends a manifest per resource type through `POST /ingest`, in pages of at most 5 000 entries; all pages share `generated_at`.
2. When all pages have arrived (`sync.manifest_page`), the hub compares them with what it holds and writes one `drift_report` to the feed.
3. The plugin re-sends what is `missing_in_hub` or mismatched. For `missing_in_source` the hub does **not** delete anything (CANON C-05); after two reports at least 24 hours apart the record is hidden until the plugin sends a tombstone or the record ([04-PLUGIN-HUB-BRIDGE.md](../04-PLUGIN-HUB-BRIDGE.md) §7).

## 9. Hub metadata
`GET /api/v1/meta` (public) returns:
- `hub`: node id (as in the node manifest, `07-FEDERATION.md`), name, base URL, running release and build hash, registry status, result of the self-check;
- `api_versions`, `canon_versions` with `supported_until` for a previous major;
- `limits`: 88 documents, 8 880 000 bytes, requests per minute, feed retention, idempotency window;
- `policy`: current policy version, its files hash and start date;
- `vocabulary_version`; `auth`: the issuer of this node's own doge-identity and the scopes.

The plugin reads it when it connects and before a batch when its copy is older than 10 minutes, and writes the highest canon version both sides support.

## 10. Public read

| Endpoint | Returns |
|---|---|
| `POST /search` | `SearchResponse`: results with an offering card, the matching instance and a distance; which filters were relaxed; whether other dates exist; next cursor |
| `GET /offerings/{id}` | `OfferingDetail`: card, description, active prices, gallery, first 20 upcoming instances. `301` to the canonical offering for a duplicate; `410` when removed |
| `GET /offerings/{id}/instances` | upcoming instances, with `from`, `to`, cursor |
| `GET /venues/{id}` | venue profile; `301` to the canonical venue after a merge |
| `GET /hosts/{id}`, `GET /parties/{id}` | public profiles |
| `GET /terms` | the vocabulary as this hub holds it, with its version |

Privacy rules of the views:
- A provider address shows **only its public area**: no street, no point, and no distance in search results, so repeated searches cannot locate a home.
- Distances to venues are rounded to 100 m.
- Online locations show the platform label only; meeting links are never in the hub.
- Descriptions are shown with personal data masked (DATA-MODEL §9).
- Only visible records appear; a hidden or rejected record is `404`.

The REST search takes structured filters only; AI parsing of free text is a feature of the hub's own pages (SEARCH.md §5.2).

## 11. Errors

Request-level problems are `application/problem+json` with `type = urn:doge:problem:<code>`:

| Status | Code | When |
|---|---|---|
| 400 | `invalid-request` | not JSON, wrong top-level shape, invalid parameter |
| 401 | `unauthorized` | token missing, expired, wrong audience or issuer; on `/federation/search` a missing, wrong or repeated node signature |
| 403 | `forbidden` | scope missing; site or hub connection suspended or revoked; on `/federation/search` a node that is not listed |
| 404 | `not-found` | no such resource, or not visible |
| 409 | `idempotency-conflict` | key reused with another body |
| 410 | `cursor-expired`, `removed`, `api-version-gone` | cursor older than kept data; removed offering; API version no longer served |
| 413 | `payload-too-large` | body over 8 880 000 bytes |
| 415 | `unsupported-media-type` | not `application/json` |
| 422 | `too-many-documents` | 0 or more than 88 documents |
| 429 | `rate-limited` | limit reached; `Retry-After` |
| 503 | `unavailable` | maintenance or overload; `Retry-After` |

Errors of single resources (schema, ownership, versions, rules) are in the receipt with the codes of CANON.md §8.2.

## 12. Limits and versions

| Limit | Default | Set in |
|---|---|---|
| Documents per ingest request | 88 | node policy (may be lower, never higher than the API maximum) |
| Bytes per ingest request | 8 880 000 | node policy |
| Ingest requests | 60 per minute per site | node policy |
| Feed and records requests | 120 per minute per site | node policy |
| Search and public reads | 30 per minute per IP | node policy |
| Depth of one search | the first 200 results | node policy |
| Feed retention | 30 days | fixed in v1 |
| Idempotency window | 24 hours | fixed in v1 |

Rate limits are counted by the hub application (per site from the token, per IP for public reads) and answer `429` with `Retry-After`.

When an API version is to be retired, its answers carry `Deprecation` and `Sunset` headers and the feed sends a `contract_notice`; after the sunset date the version answers `410 api-version-gone`.

## 13. Files and checks

```
docs/03-contracts/
  openapi.yaml          the API; canon schemas referenced from contracts/canon/v1
  tools/bundle.py       copies the canon schemas into the spec, validates it as OpenAPI 3.1,
                        and passes the canon examples through the request and response schemas
```

```bash
python3 -I docs/03-contracts/tools/bundle.py docs/03-contracts/openapi.yaml /tmp/openapi.bundled.yaml
```

Current result: valid OpenAPI 3.1, 13 paths, 13 operations; the ingest body built from the 10 canon ingest examples passes; the receipt example passes the `/ingest` 200 schema; the search example passes the `/search` body; 89 documents are rejected.

The bundle step exists because file-based tools cannot follow the canon's URN `$id` references; the hub (Oaskit with JSV) registers the canon schemas by `$id` and needs no bundle. Like `check.py`, `bundle.py` is repository tooling and moves to a mix task with the Elixir project.

## 14. Changes to other documents
- **HUB-SCHEMA.md:** three tables in `sync`: `ingest_request` (idempotency, purged after 24 hours), `feed_event` (change feed, cursor = id, purged after 30 days; events belong to a party and, for plugin records, to a site), `manifest_page` (pages of a manifest, purged after 7 days). Checked on Supabase Postgres 17.6: 43 tables, RLS on all.
- **CANON.md:** none; this API carries canon documents unchanged.

## 15. Assumptions and open items

| Item | Status |
|---|---|
| Token issuance with the site key, audience and lifetime; the DOGE passport gate for hub users | `05-AUTH.md` |
| How long a reference may stay pending; what follows a drift report | Done: [04-PLUGIN-HUB-BRIDGE.md](../04-PLUGIN-HUB-BRIDGE.md) §6–§7 |
| Federation endpoints (node manifest, cross-hub requests) | Done: [07-FEDERATION.md](../07-FEDERATION.md) §4, §7 |
| Limits of 88 documents and 8 880 000 bytes fit typical plugin batches | Assumption, checked with the plugin |
| Public search without sign-in is open to scraping; rate limits and the depth limit slow it down, they do not stop it | Accepted: [06-RISK-REGISTER.md](../06-RISK-REGISTER.md) SEC-13 |
