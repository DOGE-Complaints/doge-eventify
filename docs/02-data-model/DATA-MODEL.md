# 02a · Data model (canonical)

**Status:** Draft · **Updated:** 2026-12-17
**Sources:** decisions agreed in the architecture discussion (2026-12-17): parties with two capabilities, hosts, autonomous venues with claims and two-sided links, DOGE taxonomy with duplicate control, multilingual text, price matrix with forks, hub-side admission and moderation by the hub's AI, six governance groups (ownership claims, versions and decisions, reports, duplicates, quotas, PII masking). System context: [01-SYSTEM.md](../01-SYSTEM.md). Terms: [00-INDEX.md §2](../00-INDEX.md#2-glossary).

This document is the **logical** model: entities, fields, relations, invariants and life cycles, independent of any database. The physical tables of the hub are in `HUB-SCHEMA.md`; the exchange format is in `03-contracts/CANON.md`.

## 1. Overview

### 1.1 Groups of entities

| Group | Entities | Where they live |
|---|---|---|
| **Parties and people** | Party, PartyMember, Host, LocalUser, RoleAssignment, AgentClient | hub (Host also in canon) |
| **Places** | Venue, VenueClaim, VenueLink, ProviderAddress | hub; place data travels in canon |
| **Offerings and time** | Event, SlotType, EventInstance, AvailabilitySummary | canon + hub |
| **Prices** | PriceOption | canon + hub |
| **Media** | Media | canon (reference) + hub (stored copy) |
| **Taxonomy** | TaxonomyTerm, TermAlias, EventTerm, FreeTag | DOGE vocabulary (copy in hub); tags in canon |
| **Sync** | SourceRef, Site, HubConnection | hub; SourceRef fields in canon |
| **Governance** | ContentVersion, PolicyVersion, Decision, Appeal, Report, EventClaim, Quota | hub only |
| **Participant** | ProfileSnapshot, Favourite, Follow | hub only |

**Canon** = entities and fields the plugin, MCP and the hub form send to the hub. **Hub only** = state each hub keeps for itself; with many hubs (D-10) every hub has its own copy and its own decisions.

### 1.2 Core relations

```mermaid
erDiagram
  PARTY ||--o{ PARTY_MEMBER : "has members"
  PARTY ||--o{ HOST : "provider has hosts"
  PARTY ||--o{ EVENT : "organises"
  PARTY ||--o{ SLOT_TYPE : "defines"
  PARTY ||--o{ PROVIDER_ADDRESS : "has private addresses"
  PARTY |o--o{ VENUE : "operates"
  PARTY ||--o{ VENUE_LINK : "provider side"
  VENUE ||--o{ VENUE_LINK : "venue side"
  EVENT ||--o{ EVENT_INSTANCE : "occurs as"
  SLOT_TYPE |o--o{ EVENT_INSTANCE : "generated from"
  EVENT_INSTANCE ||--|{ INSTANCE_HOST : "delivered by"
  HOST ||--o{ INSTANCE_HOST : "delivers"
  VENUE |o--o{ EVENT_INSTANCE : "takes place at"
  PROVIDER_ADDRESS |o--o{ EVENT_INSTANCE : "takes place at"
  EVENT ||--o{ PRICE_OPTION : "priced by"
  PRICE_OPTION |o--o{ PRICE_OPTION : "fork of"
  EVENT ||--o{ EVENT_TERM : "classified by"
  TAXONOMY_TERM ||--o{ EVENT_TERM : "used in"
  EVENT ||--o{ MEDIA : "illustrated by"
  EVENT |o--o{ EVENT : "duplicate of"
```

Detailed diagrams per group are in the sections below.

### 1.3 Logical types

| Type | Meaning |
|---|---|
| `id` | identifier assigned by the hub (UUID) |
| `external_id` | identifier assigned by the source (text, unique per source and site) |
| `i18n_text` | text in several languages: map BCP 47 code → string, plus `original_language`; at least one language |
| `rich_i18n_text` | as `i18n_text`, content in a restricted Markdown subset (no HTML, no scripts) |
| `datetime` | moment in time with offset (stored in UTC) |
| `tz` | IANA time zone name, e.g. `Europe/Tallinn` |
| `money` | decimal amount + ISO 4217 currency |
| `geo` | latitude and longitude (WGS 84) |
| `enum(...)` | one of the listed values |
| `list<T>` | ordered list |

## 2. Parties and people

```mermaid
erDiagram
  LOCAL_USER ||--o{ PARTY_MEMBER : "member of"
  PARTY ||--o{ PARTY_MEMBER : "has"
  PARTY ||--o{ HOST : "has hosts"
  LOCAL_USER |o--o{ HOST : "may be"
  LOCAL_USER ||--o{ ROLE_ASSIGNMENT : "holds"
  PARTY ||--o{ AGENT_CLIENT : "delegates to"
  LOCAL_USER ||--o| PROFILE_SNAPSHOT : "latest profile"
```

### Party
A person or organisation that acts in the hub. One party can have both capabilities.

| Field | Type | Req | Relation | Meaning |
|---|---|---|---|---|
| `id` | id | yes | | |
| `party_type` | enum(person, organisation) | yes | | solo business = `person` |
| `display_name` | i18n_text | yes | | public name |
| `description` | rich_i18n_text | | | |
| `capabilities` | list<enum(provider, venue_operator)> | yes | | at least one |
| `website_url` | text | | | public site of the party |
| `status` | enum(active, suspended, closed) | yes | | `suspended` hides everything of the party |
| `logo_media_id` | id | | → Media | |
| `created_at`, `updated_at` | datetime | yes | | |

Verification of who stands behind a party comes from the DOGE identity of its owner (see `05-AUTH.md`); impersonation checks are a separate identification system, connected later.

### PartyMember
| Field | Type | Req | Relation | Meaning |
|---|---|---|---|---|
| `party_id` | id | yes | → Party | |
| `user_id` | id | yes | → LocalUser | |
| `member_role` | enum(owner, manager, editor) | yes | | owner: everything incl. members and keys; manager: offerings, venues, agents; editor: offerings only |
| `status` | enum(invited, active, removed) | yes | | |

Invariant: an active party has at least one active `owner`.

### Host
Who delivers an instance: a hairdresser in a salon, a teacher in a children's centre. Created automatically with every provider party (`is_default`), so a solo business never has to set it up. In a team, each host has a public profile and promotes themself, always as part of the provider: participants can follow a host, and a host's page lists their upcoming instances.

| Field | Type | Req | Relation | Meaning |
|---|---|---|---|---|
| `id` | id | yes | | |
| `party_id` | id | yes | → Party (provider) | |
| `display_name` | i18n_text | yes | | defaults to the party name |
| `bio` | rich_i18n_text | | | |
| `user_id` | id | | → LocalUser | a host may have no account; a host with an account edits their own profile (bio, media), not the provider's offerings |
| `media` | list<id> | | → Media | photo and gallery of the host |
| `is_default` | boolean | yes | | exactly one default host per provider |
| `status` | enum(active, inactive) | yes | | |
| `source_ref` | SourceRef | | | when the host comes from a plugin |

### LocalUser, RoleAssignment, AgentClient (hub only)
| Entity | Fields | Meaning |
|---|---|---|
| **LocalUser** | `id`, `identity_sub` (unique, from doge-identity), `display_name`, `verification_status` (as read at sign-in), `status`, `created_at`, `last_seen_at` | the hub's own user, created from a DOGE identity |
| **RoleAssignment** | `user_id`, `role` enum(participant, provider, moderator, admin), `granted_by`, `granted_at`, `revoked_at` | hub roles; `provider` is effective only together with an active PartyMember |
| **AgentClient** | `client_id` (from doge-identity), `party_id`, `display_name`, `scopes` list, `status`, `created_by` | an agent a provider delegated to; every write by an agent records its `client_id` |

## 3. Places

```mermaid
erDiagram
  VENUE |o--o| PARTY : "operated by"
  VENUE ||--o{ VENUE_CLAIM : "claimed through"
  PARTY ||--o{ VENUE_CLAIM : "claims"
  VENUE ||--o{ VENUE_LINK : "links"
  PARTY ||--o{ VENUE_LINK : "links"
  VENUE |o--o{ VENUE : "merged into"
  PARTY ||--o{ PROVIDER_ADDRESS : "owns"
```

### Venue
An autonomous public place with its own profile. Exists independently of events and providers.

| Field | Type | Req | Relation | Meaning |
|---|---|---|---|---|
| `id` | id | yes | | |
| `name` | i18n_text | yes | | |
| `description` | rich_i18n_text | | | |
| `address` | Address | yes | | street, postal code, city, area, country (ISO 3166-1) |
| `geo` | geo | yes | | |
| `timezone` | tz | yes | | from the location |
| `capacity` | integer | | | largest room |
| `accessibility` | list<enum(step_free, accessible_toilet, hearing_loop, …)> | | | |
| `media` | list<id> | | → Media | |
| `ownership_state` | enum(unclaimed, claim_pending, claimed) | yes | | |
| `operator_party_id` | id | | → Party (venue_operator) | set when `claimed` |
| `canonical_venue_id` | id | | → Venue | set when merged into another venue; the merged record stays as an alias |
| `created_by` | enum(hub, party) + `created_by_party_id` | yes | | who created the record |
| `status` | enum(active, closed, removed) | yes | | |

### VenueClaim
| Field | Type | Req | Relation | Meaning |
|---|---|---|---|---|
| `id` | id | yes | | |
| `venue_id` | id | yes | → Venue | |
| `claimant_party_id` | id | yes | → Party | must have the `venue_operator` capability |
| `evidence` | list<{type enum(domain, email, phone, document, profile_link), reference}> | yes | | |
| `state` | enum(pending, approved, rejected, withdrawn) | yes | | |
| `decision_id` | id | | → Decision | the review result |

### VenueLink
The two-sided link between a provider and a venue.

| Field | Type | Req | Relation | Meaning |
|---|---|---|---|---|
| `id` | id | yes | | |
| `provider_party_id` | id | yes | → Party | |
| `venue_id` | id | yes | → Venue | |
| `state` | enum(requested_by_provider, requested_by_venue, active, rejected, revoked) | yes | | |
| `confirmed_by_venue` | boolean | yes | | false while the venue is `unclaimed` |
| `requested_at`, `decided_at` | datetime | | | |
| `decided_by_user_id` | id | | → LocalUser | |

Rules:
- Either side may request; the other side confirms. While the venue is `unclaimed` the link is `active` with `confirmed_by_venue = false`.
- When a venue becomes `claimed`, all its unconfirmed links move to `requested_by_provider` and wait for the operator.
- On `rejected` or `revoked`, instances of that provider at that venue are flagged; the event is shown with the address only, without the venue profile and without "confirmed by the venue", and the provider is notified.
- Unique: one non-final link per (provider, venue).

### ProviderAddress
A provider's own, non-public address (for example a home studio).

| Field | Type | Req | Meaning |
|---|---|---|---|
| `id`, `party_id` | id | yes | |
| `address` | Address | yes | full address, never shown in the hub |
| `geo` | geo | yes | used for "near me" search only |
| `public_area` | text | yes | what the hub shows (district or city) |

The exact address is given by the provider site after booking.

### Location of an instance
| `location_type` | Uses | Shown in the hub |
|---|---|---|
| `venue` | `venue_id` | venue profile and address; "confirmed by the venue" if the link is confirmed |
| `provider_address` | `provider_address_id` | `public_area` only |
| `online` | `online_platform` (optional label, e.g. "Zoom") | "online"; the meeting link is never in the hub |
| `client_location` | `service_area` (city or district) | "at the client's place in …" |

### Venue matching for plugin data
The plugin sends a place as data (name, address, geo) without hub ids. The hub matches it to venues by distance and name similarity (vector and lexical): a match becomes a link suggestion in the provider cabinet; no match creates an `unclaimed` venue. After the link is active the hub returns the venue id, and later pushes may refer to it.

## 4. Offerings and time

```mermaid
erDiagram
  EVENT ||--o{ EVENT_INSTANCE : "occurs as"
  EVENT ||--o{ SLOT_TYPE_USE : "offers"
  SLOT_TYPE ||--o{ SLOT_TYPE_USE : "used by"
  SLOT_TYPE |o--o{ EVENT_INSTANCE : "generated from"
  EVENT_INSTANCE ||--|{ INSTANCE_HOST : "delivered by"
  HOST ||--o{ INSTANCE_HOST : "delivers"
  EVENT_INSTANCE ||--|| AVAILABILITY_SUMMARY : "has"
  EVENT ||--o{ EVENT_CLAIM : "claimed through"
```

### Event
One entity for both kinds (D-02).

| Field | Type | Req | Relation | Meaning |
|---|---|---|---|---|
| `id` | id | yes | | |
| `kind` | enum(event, service) | yes | | decides kind-specific rules below |
| `organiser_party_id` | id | | → Party | the provider who runs it; empty for community entries whose organiser is not in the hub |
| `organiser_name` | text | | | name of an organiser not in the hub |
| `submitted_by_party_id` | id | yes | → Party (provider) | who published the record: always a party with the `provider` capability (a solo provider or a member acting for a provider party) |
| `ownership_status` | enum(official, community) | yes | | `official` when the organiser published it or claimed it |
| `title` | i18n_text | yes | | |
| `summary` | i18n_text | | | one or two sentences for cards and embeddings |
| `description` | rich_i18n_text | | | |
| `spoken_languages` | list<BCP 47> | yes | | language of the event itself, not of the text |
| `audience` | {age_min, age_max, children_allowed, level enum(any, beginner, intermediate, advanced)} | | | for whom |
| `booking_mode` | enum(site, external_link, none) | yes | | D-04 |
| `booking_url` | text | when mode ≠ none | | provider site page or external link |
| `cover_media_id` | id | | → Media | |
| `publication_state` | enum(draft, published, unpublished, removed) | yes | | set by the source |
| `canonical_event_id` | id | | → Event | set when this record is a duplicate of another |
| `source_ref` | SourceRef | yes | | |
| `pii_masked` | boolean | yes | | true when personal data was masked in its text |
| `derived` | {price_min, price_max, is_free, currency, next_instance_at, next_available_at} | | | computed by the hub |
| `created_at`, `updated_at` | datetime | yes | | |

Community entries (`ownership_status = community`) can be submitted through the hub form only by members of a provider party (including a solo provider); participants without a provider party cannot submit offerings.

Kind-specific rules:

| | `event` | `service` |
|---|---|---|
| Instances | times set by the provider | slots generated from slot types |
| Instance capacity | group, N places | default 1 |
| Slot types | not used | at least one (SlotTypeUse) |
| Duration | per instance | from the slot type |

### SlotType
A provider-level template for generating service slots.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `id`, `party_id` | id | yes | |
| `name` | i18n_text | yes | e.g. "Consultation 60 min" |
| `duration_minutes` | integer | yes | |
| `buffer_before_minutes`, `buffer_after_minutes` | integer | | free time around a slot |
| `min_notice_minutes` | integer | | latest booking before start |
| `max_advance_days` | integer | | earliest booking ahead |
| `capacity` | integer | yes | default 1 |
| `default_host_ids` | list<id> | | → Host |
| `default_location` | Location | | |
| `status` | enum(active, inactive) | yes | |
| `source_ref` | SourceRef | yes | |

**SlotTypeUse**: (`event_id`, `slot_type_id`) — which slot types a service offers.

### EventInstance
One concrete occurrence (D-03).

| Field | Type | Req | Relation | Meaning |
|---|---|---|---|---|
| `id` | id | yes | | |
| `event_id` | id | yes | → Event | |
| `starts_at` | datetime | yes | | |
| `duration_minutes` | integer | yes | | `ends_at` is derived |
| `timezone` | tz | yes | | of the place; of the provider for online |
| `hosts` | list<InstanceHost> | yes | → Host | one or more; the default host if none is given |
| `slot_type_id` | id | for services | → SlotType | the template it came from |
| `location` | Location | yes | | §3 |
| `capacity` | integer | yes | | |
| `status` | enum(scheduled, cancelled) | yes | | cancelled instances stay visible as cancelled |
| `booking_url` | text | | | deep link to this slot on the site, if any |
| `source_ref` | SourceRef | yes | | |

**InstanceHost**: (`instance_id`, `host_id`, `is_lead`) — who delivers an instance; exactly one lead host per instance. All hosts must belong to the event's organiser party.

### AvailabilitySummary
Pushed by the plugin when bookings change (D-06). One per instance.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `instance_id` | id | yes | |
| `state` | enum(available, few_left, full, unknown) | yes | `unknown` for sources without bookings |
| `free_places` | integer | | only if the source gives it |
| `as_of` | datetime | yes | when the site computed it |
| `record_version` | integer | yes | ignored if older than the stored one |

The hub always shows "exact availability on the site".

## 5. Prices

```mermaid
erDiagram
  EVENT ||--o{ PRICE_OPTION : "event scope"
  SLOT_TYPE ||--o{ PRICE_OPTION : "slot type scope"
  EVENT_INSTANCE ||--o{ PRICE_OPTION : "instance override"
  PRICE_OPTION |o--o{ PRICE_OPTION : "fork of"
```

### PriceOption
One row of the price matrix. Payment always happens on the site; the hub only shows and filters.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `id` | id | yes | |
| `event_id` | id | yes | → Event |
| `scope` | enum(event, slot_type, instance) + `scope_id` | yes | where it applies; an instance option overrides the event option it forks |
| `parent_option_id` | id | | → PriceOption, for forks |
| `fork_type` | enum(variant, modifier, addon) | for forks | see below |
| `name` | i18n_text | yes | e.g. "Adult", "10-session pass" |
| `price_type` | enum(single, package, subscription, pay_what_you_want, free, deposit) | yes | |
| `unit` | enum(per_person, per_session, per_group, per_hour, per_course) | yes | |
| `amount_type` | enum(fixed, range, from) | unless free | |
| `amount` | money | unless free | fixed amount, range minimum or "from" amount |
| `amount_max` | money | for range | |
| `vat_included` | boolean | yes | the showcase shows the full price |
| `modifier` | {kind enum(percent, fixed), value, condition {type enum(date_window, group_size, promo, membership, other), params}} | for modifiers | |
| `audience_category` | enum(adult, child, student, senior, family, member, any) | yes | |
| `audience_condition` | i18n_text | | e.g. "with a valid student card" |
| `persons_min`, `persons_max` | integer | | |
| `sessions_included` | integer | for packages | |
| `period` | {unit enum(week, month, course), count} | for subscriptions | |
| `valid_from`, `valid_until` | datetime | | e.g. early bird |
| `sale_from`, `sale_until` | datetime | | |
| `status` | enum(draft, active, paused, sold_out, expired) | yes | |
| `comment` | i18n_text | | public comment |
| `position` | integer | yes | order in the list |
| `is_primary` | boolean | yes | shown on the card; one per event |
| `source_ref` | SourceRef | yes | |

Forks (derived prices):
- `variant` — another format, duration or level ("Adult, online").
- `modifier` — discount or surcharge with a condition ("Adult, early bird −20% until 1 March").
- `addon` — added on top of a base price ("mat rental").
- A fork inherits every field of its parent and overrides only what differs. Depth is at most two levels.

Derived for search (from `active` options, add-ons excluded): `price_min`, `price_max`, `is_free`, currency, primary price for the card.

## 6. Media

| Field | Type | Req | Meaning |
|---|---|---|---|
| `id` | id | yes | |
| `owner` | {type enum(event, venue, party, host), id} | yes | |
| `role` | enum(cover, card, gallery, logo) | yes | |
| `source_url` | text | | where the source offered it |
| `stored_path` | text | after download | hub's own copy (D-07) |
| `mime_type`, `width`, `height`, `bytes`, `sha256` | | after download | checked at ingest |
| `alt_text` | i18n_text | | |
| `credit` | text | | author or licence |
| `metadata_stripped` | boolean | yes | EXIF and other metadata removed |
| `review_state` | enum(pending, approved, rejected) | yes | image check by the hub's AI |

## 7. Taxonomy

```mermaid
erDiagram
  TAXONOMY_TERM |o--o{ TAXONOMY_TERM : "parent of"
  TAXONOMY_TERM ||--o{ TERM_ALIAS : "known as"
  TAXONOMY_TERM ||--o{ EVENT_TERM : "classifies"
  EVENT ||--o{ EVENT_TERM : "has"
  EVENT ||--o{ FREE_TAG : "tagged"
  FREE_TAG }o--o| TAXONOMY_TERM : "resolved to"
```

| Entity | Fields | Meaning |
|---|---|---|
| **TaxonomyTerm** | `id` (DOGE term id), `parent_id`, `labels` i18n_text, `vocabulary_version`, `status` enum(active, deprecated), `replaced_by_id`, `embedding` (hub) | the common DOGE vocabulary, also used for interests and skills in the portable profile; the hub keeps a copy. **Assumption:** the first version of the vocabulary is drafted with the hub until the DOGE process publishes it. |
| **TermAlias** | `term_id`, `label`, `language`, `normalised`, `origin` enum(vocabulary, resolution) | other names of a term in any language |
| **EventTerm** | `event_id`, `term_id`, `assigned_by` enum(source, resolution, moderation) | classification of an event |
| **FreeTag** | `id`, `event_id`, `label`, `language`, `normalised`, `embedding`, `state` enum(candidate, resolved, accepted, rejected), `resolved_term_id`, `decision_id` | a tag the source added outside the vocabulary |

Duplicate control for tags, on ingest from every source:
1. Normalise (case, lemma, transliteration).
2. Find the nearest terms and aliases by vector and by lexical similarity.
3. Above the upper threshold: resolve to the term automatically and add an alias. Between the thresholds: send to the hub's AI for a decision. Below the lower threshold: keep as a `candidate`.
4. Return the result to the source ("tag X resolved to term Y").
5. A new alias is compared with the term itself, never only with other aliases, so chains of similar words cannot merge unrelated terms.

Thresholds are part of the node policy.

## 8. Sync

| Entity | Fields | Meaning |
|---|---|---|
| **SourceRef** (embedded in every canon record) | `source` enum(plugin, mcp, hub), `source_party_id` (the party the source writes for: the site's party, the delegating party or the member's party), `site_id` (plugin only), `external_id`, `record_version`, `contract_version`, `submitted_via_client_id` (MCP), `received_at` | where a record came from; the only way to change it (D-05) |
| **Site** | `id`, `party_id`, `base_url`, `plugin_version`, `contract_versions` list, `status`, `last_push_at`, `last_reconciled_at` | a provider site connected to this hub |
| **HubConnection** | `site_id`, `site_key_id` (issued by doge-identity), `status` enum(active, revoked) | one site key per site per hub (D-10) |

Invariant: (`source`, `source_party_id`, `site_id`, `external_id`) is unique per entity type; an update with a lower or equal `record_version` is ignored.

## 9. Governance (hub only)

```mermaid
erDiagram
  CONTENT_VERSION ||--o{ DECISION : "decided on"
  POLICY_VERSION ||--o{ DECISION : "applied"
  DECISION ||--o{ APPEAL : "appealed"
  REPORT |o--o| DECISION : "resolved by"
  EVENT ||--o{ CONTENT_VERSION : "versions"
  EVENT ||--o{ EVENT_CLAIM : "claims"
```

### ContentVersion
Every accepted change of an event (and of its instances, prices, media, terms) creates a version.

| Field | Type | Meaning |
|---|---|---|
| `id`, `entity_type`, `entity_id` | | |
| `version` | integer | grows with every change in this hub |
| `source_record_version` | integer | from SourceRef |
| `snapshot` | canonical document | the record as accepted |
| `change_kind` | enum(minor, significant) | `significant`: booking link, category, title, a large part of the text, cover |
| `submitted_by` | {party_id, user_id, client_id} | |
| `created_at` | datetime | |

### PolicyVersion
| Field | Meaning |
|---|---|
| `id`, `effective_from` | |
| `files_hash` | hash of the hub server files that define the policy, prompts and thresholds |
| `summary` | what changed |

The policy itself (allowed and forbidden taxonomy branches, content rules, thresholds) lives in the hub's server files; what it allows is each hub's own choice.

### Decision
One record per decision of the hub's AI or a human.

| Field | Type | Meaning |
|---|---|---|
| `id` | id | |
| `decision_type` | enum(admission, moderation, media_review, tag_resolution, duplicate, venue_claim, venue_merge, event_claim, link_dispute, report) | |
| `subject` | {entity_type, entity_id, content_version_id} | what was decided on |
| `outcome` | enum(approved, rejected, needs_human, merged, resolved) | |
| `reasons` | list<{rule_id, text}> | policy rules applied, readable explanation for the source |
| `policy_version_id` | id | → PolicyVersion |
| `decided_by` | {kind enum(ai, human), model_id, user_id} | |
| `supersedes_id` | id | → Decision, for re-checks and appeals |
| `created_at` | datetime | |

Admission applies to every source, including the plugin; moderation applies to `mcp` and `hub` sources. A significant change, a new policy version or an appeal creates a new decision.

### Appeal, Report, EventClaim
| Entity | Fields | Meaning |
|---|---|---|
| **Appeal** | `id`, `decision_id`, `party_id`, `text`, `state` enum(open, upheld, overturned), `result_decision_id` | a party disputes a decision; reviewed by a human |
| **Report** | `id`, `subject` {entity_type, entity_id}, `reporter_user_id` (optional), `reason` enum(cancelled, wrong_info, illegal, impersonation, unsafe, spam, personal_data, other), `text`, `state` enum(open, resolved, dismissed), `decision_id` | complaint from a visitor or participant |
| **EventClaim** | `id`, `event_id`, `claimant_party_id`, `evidence`, `requested_outcome` enum(take_over, remove), `state` enum(pending, approved, rejected, withdrawn), `decision_id` | the real organiser claims a community entry: becomes its organiser (`ownership_status = official`) or has it removed |

### Duplicates
A duplicate event keeps its record and gets `canonical_event_id`; search shows only the canonical event. The canonical event is the `official` one if there is one, otherwise the earliest admitted one. Merges are `duplicate` decisions and can be appealed.

### Quota
| Field | Meaning |
|---|---|
| `subject` | {type enum(party, agent_client, site), id} |
| `kind` | enum(events_created, ingest_requests, media_bytes, ai_checks) |
| `period` | enum(hour, day, month) + `period_start` |
| `limit`, `used` | limits come from the node policy |

### Personal data masking
On ingest the hub looks for phone numbers, e-mail addresses and other personal data in text fields and masks them; `Event.pii_masked` is set and the masked fields are listed in the ContentVersion.

## 10. Participant (hub only)

| Entity | Fields | Meaning |
|---|---|---|
| **ProfileSnapshot** | `user_id`, `source` (profile reference), `taken_at`, `reputation` (opaque document as delivered by the profile process), `interest_term_ids`, `skill_term_ids` | copy of the portable profile at sign-in (D-14); the content of reputation metrics is defined by the portable profile process and is out of scope here |
| **Favourite** | `user_id`, `event_id`, `created_at` | |
| **Follow** | `user_id`, `target` {type enum(party, host, venue, term), id}, `created_at` | |

## 11. Life cycles

### Event in a hub

```mermaid
stateDiagram-v2
  [*] --> received: canon record arrives
  received --> rejected: admission rejected
  received --> in_moderation: admitted, source mcp or hub
  received --> visible: admitted, source plugin
  in_moderation --> visible: approved
  in_moderation --> rejected: rejected
  visible --> received: significant change or new policy
  visible --> hidden: unpublished, duplicate, party suspended
  hidden --> visible: republished or restored
  visible --> removed: removed by source or claim
  rejected --> received: appeal or new version
  removed --> [*]
```

An event is **visible** only when all hold: `publication_state = published`; the latest admission decision approved; moderation approved or not required; not a duplicate; the organiser party active.

### Other life cycles
| Entity | States |
|---|---|
| Venue ownership | `unclaimed` → `claim_pending` → `claimed` (back to `unclaimed` if the claim is rejected) |
| VenueLink | `requested_by_*` → `active` / `rejected`; `active` → `revoked` |
| EventInstance | `scheduled` → `cancelled`; past instances leave search automatically |
| PriceOption | `draft` → `active` ⇄ `paused`; `active` → `sold_out` / `expired` |
| FreeTag | `candidate` → `resolved` / `accepted` / `rejected` |
| Claim (venue, event) | `pending` → `approved` / `rejected` / `withdrawn` |

## 12. Invariants

1. Every instance is concrete: `starts_at`, `duration_minutes`, `timezone`, `location` and at least one host (exactly one lead) are always set; all hosts belong to the organiser party.
2. A `service` event has at least one slot type; each of its instances references one.
3. Each provider party has exactly one default host.
4. A record is changed only through its `source` (D-05).
5. No booking or client data exists in the hub (D-08); `provider_address.address` is never shown.
6. A venue has an `operator_party_id` if and only if it is `claimed`.
7. One `is_primary` active price option per event; fork depth at most 2.
8. `ownership_status = official` only when `organiser_party_id = submitted_by_party_id` or an approved EventClaim exists.
9. Every admission, moderation, merge and claim result is a Decision with reasons and a policy version.

## 13. Resolved questions

1. Community entries through the hub form: only members of provider parties, including solo providers (§4).
2. Several hosts per instance: yes, with one lead host (§4, InstanceHost); hosts promote themselves as part of the provider (§2).
3. Reputation metrics in the profile snapshot: out of scope, defined by the portable profile process (§10).
