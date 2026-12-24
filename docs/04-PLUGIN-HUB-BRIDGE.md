# 04 · Plugin ↔ hub bridge

**Status:** Draft · **Updated:** 2026-12-21
**Sources:** decisions agreed on 2026-12-21 (§2); [CANON.md](03-contracts/CANON.md) (documents, write semantics, manifests); [REST.md](03-contracts/REST.md) (endpoints, feed, records); [HUB-SCHEMA.md](02-data-model/HUB-SCHEMA.md) (tables); RFC 7523 (`private_key_jwt`).

What a hub expects from the provider plugin eventify-me 2.0 and what it guarantees in return: connecting a site, keys, when and how data is sent, retries, waiting references, drift, disconnecting, moving, versions and testing. How the plugin is built is not part of this repository; this document is the hub's side of the agreement.

## 1. Scope

| In this document | Elsewhere |
|---|---|
| Connecting a site and proving its domain; site keys and rotation; several hubs | Token claims and the doge-identity side of keys: `05-AUTH.md` |
| When the plugin sends, retries, reconciles; pending references; drift; disconnect; address change; versions; conformance | Endpoints and formats: `REST.md`, `CANON.md` |
| | Agents: `MCP.md`; trust between hubs: `07-FEDERATION.md` |

## 2. Decisions

| # | Decision |
|---|---|
| B-01 | **Domain control is proven** when a site connects or changes its address: a one-time challenge file at `/.well-known/eventify-site.json`, fetched once by the hub; DNS TXT as the fallback. The only exception to D-06, and it carries no data. |
| B-02 | **Site keys are key pairs made by the plugin**: only the public key leaves the site; tokens are requested with `private_key_jwt` (RFC 7523). Rotation from the plugin, the old key valid 7 more days. |
| B-03 | **Several hubs per site**: each with its own key, queue and feed cursor; one hub's failure never delays another. |
| B-04 | **Sending**: on save, in the background (Action Scheduler) with a 30-second window; a manifest daily and after reconnecting; the feed every 5 minutes and after each push. |
| B-05 | **Retries**: exponential pause from 1 minute to 6 hours, `Retry-After` always honoured, the same `Idempotency-Key`; the plugin never drops its queue, and warns the site administrator after 24 hours of failures. |
| B-06 | **Pending references**: kept hidden 72 hours, then `reference_expired`; resolved by a late arrival within 30 days; dropped after 30 days with a feed event. |
| B-07 | **Missing in source**: after two drift reports at least 24 hours apart the record is hidden, and the plugin is asked to send a tombstone or the record; only the plugin removes it. |
| B-08 | **Disconnect**: all records of the site hidden and kept 30 days; a reconnect of the same site within that time restores unchanged records without new moderation; then they are removed. |
| B-09 | **Address change** in the cabinet with a new domain check; `site_id` and every `external_id` stay. |
| B-10 | **Plugin versions**: `/meta` names the minimum version; a `contract_notice` first, then `426` after the sunset date. |
| B-11 | **Conformance**: a test kit in `contracts/` (canon examples and expected receipts) and a **sandbox** connection mode: everything is checked for real and never shown. |

## 3. Connecting a site

```mermaid
sequenceDiagram
  actor M as Party member (owner / manager)
  participant P as Plugin (WordPress admin)
  participant H as Hub (cabinet)
  participant I as doge-identity
  M->>P: Connect to hub (hub URL)
  P->>H: GET /api/v1/meta
  P->>P: make key pair (private key stays on the site)
  P->>H: redirect: /connect?site=…&public_key=…&return=…
  H->>M: sign in (DOGE passport), choose party, live or sandbox
  H->>H: challenge (kept as hash, valid 1 hour)
  H-->>P: return with the challenge
  P->>P: publish /.well-known/eventify-site.json
  M->>H: Verify
  H->>P: GET /.well-known/eventify-site.json (once)
  H->>I: register site client with the public key
  I-->>H: site_key_id
  H->>H: sync.site, sync.hub_connection
  H-->>P: site_id, site_key_id, issuer
  P->>P: remove the challenge file
  P->>I: token request signed with the private key
  I-->>P: access token (aud = this hub)
  P->>H: first manifest, then the queue
```

- **Who may connect:** a hub user who passed the DOGE passport step and is owner or manager of the party ([05-AUTH.md](05-AUTH.md)), and confirms the connection with a DOGEstonia confirmation (05-AUTH.md §7). A site belongs to one party in a hub.
- **Challenge file:** `{"hub": "<hub base URL>", "challenge": "<random 32 bytes, base64url>"}`, served over HTTPS from the site's own address (same scheme, host and port as `base_url`). The hub fetches it once, without following redirects to another host, with a 10-second timeout, and compares the challenge hash. The challenge is valid 1 hour.
- **DNS fallback:** a TXT record `_eventify.<host>` with the challenge, for sites that cannot serve the file. Checked by the hub's resolver.
- **Recorded:** `sync.site_verification` holds the attempt (hash only); `sync.site` keeps `verification_method` and `verified_at`; `sync.hub_connection` keeps `site_key_id` and the mode (`live` or `sandbox`).
- **Choosing a hub:** the plugin offers hubs that are `listed` in the node registry and cover the site's area; for an address typed by hand that is not listed, the administrator confirms a warning. Sending to a hub that becomes `revoked` stops ([07-FEDERATION.md](07-FEDERATION.md) §10).
- **One site, one party:** a `base_url` already connected for another party cannot be connected again until it is disconnected or the operator resolves a dispute.

## 4. Keys
- The plugin makes an **EC P-256 key pair** with openssl when it connects to a hub. The private key is stored in the WordPress options, encrypted with a key derived from the site's salts; it never leaves the site.
- The hub registers the **public key** with doge-identity as the site's client; the hub keeps only `site_key_id`.
- **Tokens:** the plugin asks doge-identity for a token with a JWT signed by the private key (`private_key_jwt`), audience = this hub, scopes `canon:write canon:read_own`. Token lifetime and claims are in `05-AUTH.md`.
- **Rotation:** a button in the plugin makes a new pair and sends the new public key in a request signed with the old key; a party owner or manager approves it in the cabinet with a DOGEstonia confirmation; the old key stays valid 7 days. The operator can revoke a key at once (`hub_connection.status = revoked`).
- A database leak of the hub or of doge-identity reveals no key that can write.

## 5. Sending and reading

### 5.1 Several hubs
A site can be connected to several hubs. For each hub the plugin keeps its own key, outgoing queue, feed cursor, manifest schedule and backoff state. A hub that fails or is slow never delays another.

### 5.2 When the plugin sends

| Trigger | What |
|---|---|
| A record is saved, published, unpublished or deleted | Queued; sent in the background by Action Scheduler; changes within 30 seconds go in one batch (REST.md §5, at most 88 documents and 8 880 000 bytes) |
| Daily, at a time spread over the day per site | A manifest per resource type (REST.md §8) |
| After connecting or reconnecting | A manifest first, then everything the hub lacks |
| Every 5 minutes and after each push | `GET /feed` until the page is not full |
| `410 cursor-expired` | A full reconciliation: manifests, then `GET /records` to compare versions and hashes |

Dependency order inside a batch is the hub's job (REST.md §5.2); the plugin may queue in any order.

### 5.3 Retries

| Answer | Plugin |
|---|---|
| network error, timeout, `5xx` | retry with the same `Idempotency-Key`; pause 1 min, 2, 4 … up to 6 hours, with random jitter |
| `429`, `503` | wait `Retry-After`, then as above |
| `401` | get a new token once; if it fails again, stop sending to this hub and warn |
| `403` (site or connection suspended, revoked) | stop sending to this hub and warn; keep the queue |
| `409 idempotency-conflict` | a bug: new key, log it |
| `413`, `422 too-many-documents` | split the batch |
| `426` | stop and ask the administrator to update the plugin |
| `200` | read the receipt; resend nothing that is `accepted`, `ignored_stale`, `pending_reference` or `in_review`; fix and resend `rejected` only after the record changes |

The plugin never drops its queue on its own. After 24 hours without a successful request to a hub, the WordPress admin shows a warning with the last error.

## 6. Pending references

```mermaid
stateDiagram-v2
  [*] --> pending: document refers to a resource the hub has not got
  pending --> stored: the resource arrives (event reference_resolved)
  pending --> expired: 72 hours (event reference_expired)
  expired --> stored: the resource arrives within 30 days
  expired --> dropped: 30 days (event decision, outcome dropped)
  stored --> [*]
  dropped --> [*]
```

- A document whose references cannot be resolved is kept whole in `sync.pending_document` with the list of missing resources; it is not visible and not in search.
- A newer version of the same record replaces the waiting one.
- **72 hours:** the source gets `reference_expired` with the missing references; the plugin should send them or fix the document.
- **30 days:** the document is dropped; the source gets a `decision` event with outcome `dropped`; the next manifest will show the record as `missing_in_hub`.
- The same rules apply to MCP and hub-form documents.

## 7. Drift

After each complete manifest the hub writes one `drift_report` to the feed (REST.md §8):

| List | Hub | Plugin |
|---|---|---|
| `missing_in_hub` | nothing | sends the record |
| `version_mismatch`, `hash_mismatch` | nothing | sends the current record with a higher `record_version` |
| `missing_in_source` | counts it in `sync.source_drift`; at the second report at least 24 hours after the first, hides the record (`state_changed` to `hidden`, reason `missing_in_source`) | sends a tombstone if the record is gone, or the record if it still exists |

- The hub **never removes** a record because of a manifest (CANON C-05). Only a tombstone removes it.
- A hidden record becomes visible again as soon as it is sent again or listed in a manifest; its `source_drift` row is deleted.
- The cabinet lists records hidden this way, so the provider sees what the plugin did not clean up.

## 8. Disconnecting
- **From the plugin** (Disconnect) or **from the cabinet**: the connection is revoked; the site gets `status = disconnected` and `disconnected_at`; all its records are hidden at once.
- **Reconnecting** the same `base_url` for the same party within 30 days, after a new domain check, reuses the `site_id`. Records whose version and hash did not change are visible again without new moderation; changed ones go through the usual checks.
- **After 30 days** a background job removes the records as if tombstoned (versions and decisions stay for their retention); the site row stays for history.
- A suspended party or site (governance) hides the records too, but does not start the 30 days.

## 9. Changing the address
- In the cabinet: **change site address**, with a new domain check for the new `base_url` (§3) and a DOGEstonia confirmation.
- `site_id`, every `external_id` and every record stay; nothing is resent or moderated again because of the move.
- Booking links are the plugin's: it sends them with the new address in its next changes; a manifest with hash differences shows what is left.
- The old address is kept in the audit log.

## 10. Plugin versions
- The plugin sends `Eventify-Plugin-Version` with every request; the hub keeps it in `sync.site.plugin_version`.
- `/meta` names `plugin.min_version` and, when a higher minimum is coming, `plugin.min_version_from`.
- Before that date the feed carries a `contract_notice` and the cabinet shows a warning.
- After it, write requests from older plugins answer **`426 plugin-upgrade-required`**; reading the feed still works, so the plugin can show why.

`/meta` gets a `plugin` object with these two fields in `openapi.yaml` when `05-AUTH.md` and the plugin settle the first minimum version.

## 11. Testing a plugin against a hub
- **Conformance kit** in `contracts/conformance/v1` (to be added): the canon examples, invalid cases and, for each, the receipt the hub must return; plus scenario scripts (out-of-order batch, pending reference, stale version, tombstone, manifest with drift).
- **Sandbox mode:** a connection made as `sandbox` goes through every check, moderation included, writes receipts, feed events and records, and is **never shown**: not in search, not on cards, not in federation. A demo hub can accept sandbox connections for plugin developers.
- A sandbox connection cannot be switched to live; the site connects again as live, and its records are sent again.

## 12. Where plugin and hub can drift apart or be attacked

| Point | What can go wrong | Defence |
|---|---|---|
| Connecting | someone connects a site that is not theirs and publishes in its name | domain proof (§3); passport-verified member with a role in the party; one party per `base_url` |
| Keys | a stolen secret writes for a site | key pair, the private key never leaves the site (§4); short tokens bound to the hub; rotation and revocation |
| Identity in documents | a document claims another party or site | identity comes from the token, never from the body (CANON §4) |
| Lost or repeated requests | a write lost on the network, or applied twice | `Idempotency-Key`, `record_version`, the plugin's queue and retries (§5.3) |
| Order | instances before their offering, an old version after a new one | dependency order in a batch, pending documents (§6), stale versions ignored |
| Silent drift | the hub shows what the site no longer has, or lacks what it has | daily manifests, drift reports, hiding after two reports (§7); `GET /records` |
| Lost feed | the plugin misses decisions | 30-day feed, `410` → full reconciliation (§5.2) |
| Flooding | a site or a broken plugin sends too much | batch limits, rate limits, quotas (REST §12) |
| Hub calling out | SSRF or load through calls to sites | one fetch of the challenge file, same host only, no redirects, 10 s (§3); no other calls (D-06) |
| Old plugins | a plugin writes an outdated contract | canon version check, `contract_notice`, `426` after the sunset (§10) |
| Testing on live data | test records appear in search | sandbox connections are never shown (§11) |

## 13. Changes to other documents
- **schema.sql / HUB-SCHEMA.md:**
  - `sync.site` gains `verification_method`, `verified_at`, `disconnected_at`;
  - `sync.hub_connection` gains `mode` (`live`, `sandbox`);
  - new `sync.site_verification` (purged 7 days after an unused challenge expires);
  - new `sync.pending_document` (dropped at 30 days);
  - new `sync.source_drift`.
  Checked on Supabase Postgres 17.6: 46 tables, RLS on all.
- **CANON.md:** states the pending times of §6.
- **REST.md, CANON.md, 01-SYSTEM.md:** links point to §6–§8; D-06 names the one exception.

## 14. Assumptions and open items

| Item | Status |
|---|---|
| `private_key_jwt` with doge-identity, key registration by the hub, token lifetime | `05-AUTH.md` |
| Fetching the challenge file is the only call a hub makes to a site | Assumption; recorded as an exception to D-06 |
| A shared host that cannot serve `/.well-known` and has no DNS access cannot connect | Accepted for v1; the operator may verify by hand, recorded in the audit log |
| `plugin` object in `/meta`, `426 plugin-upgrade-required` in `openapi.yaml` | With the first minimum version |
| Conformance kit files | To add with the first plugin release |
