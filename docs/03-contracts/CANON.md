# 03a · Canon: the exchange contract

**Status:** Draft · **Updated:** 2026-12-21
**Sources:** decisions agreed on 2026-12-21 (§2); [DATA-MODEL.md](../02-data-model/DATA-MODEL.md) (entities); [HUB-SCHEMA.md](../02-data-model/HUB-SCHEMA.md) (storage); [SEARCH.md §5.2](../02-data-model/SEARCH.md#52-ai-parsing-on-by-default) (search filters). Schemas: [`contracts/canon/v1/`](../../contracts/canon/v1/); checked with `jsonschema` 4.26 (§11).

The canon is the format in which the provider plugin, MCP agents and the hub's own form send offerings to a hub, and in which the hub answers. It is defined by JSON Schema 2020-12 files; this document explains them. §12 is generated from the schemas and must not be edited by hand.

Drift between the plugin and the hub is the most vulnerable point of the system, so the canon is **strict**: a document either matches the schema of the version it declares, or it is rejected with a reason.

## 1. Scope

| In the canon | Not in the canon |
|---|---|
| Offerings, instances, slot types, hosts, places as data, availability, tombstones, manifests, receipts, search filters | Parties and their members: created in the hub through the DOGE passport sign-in (`05-AUTH.md`) |
| Value formats, version rules, write semantics, error codes | Transport, endpoints, authentication, rate limits (`REST.md`, `MCP.md`) |
| The format of a manifest | When and how reconciliation runs, and what happens on drift ([04-PLUGIN-HUB-BRIDGE.md](../04-PLUGIN-HUB-BRIDGE.md)) |

## 2. Decisions

| # | Decision |
|---|---|
| C-01 | **Versions `MAJOR.MINOR`.** A minor only adds optional fields or enum values; a major breaks compatibility. The hub accepts the current major and the previous one for **6 months** after a new major. |
| C-02 | **Strict validation** against the schema of the declared version: an unknown field is an error. No extension fields (`x-…`) in documents. |
| C-03 | **Separate resources**: offering (with prices, terms, tags, media); instances in batches; slot type; host; place as data inside a location; availability as its own small message. |
| C-04 | **Full replace**: every document is the whole state of a resource; the hub replaces the record when `record_version` is higher than the stored one. |
| C-05 | **Explicit tombstones** remove resources. A **manifest** lists what a source holds; a resource missing from a manifest is reported as drift, never deleted by the hub. |
| C-06 | **References by the source's own `external_id`.** Places travel as data; a hub `venue_id` may be added after the venue link is active. A reference to a resource not yet received makes the document **pending**, not rejected. |
| C-07 | **Value formats:** money as decimal strings with an ISO 4217 currency; moments RFC 3339 with offset plus an IANA zone; text as language maps with `original_language`; long text in a Markdown subset, HTML rejected; media by URL with limits. |
| C-08 | **Receipts** with a result per resource: status, hub id, errors with JSON Pointer paths, references still pending, decisions of the hub. Shared by REST and MCP. |
| C-09 | **Schemas live in this repository**, in `contracts/canon/v1/`, with examples and a checker. The hub (Elixir, in this repository) validates documents with JSV against these same files; the plugin uses the same files. A separate package follows when a third consumer appears. |
| C-10 | **Search filters** are part of the canon, shared by MCP and the REST search endpoint. |

## 3. Resources

```mermaid
flowchart LR
  offering["offering<br/>event or service<br/>+ price options, terms,<br/>tags, cover, gallery"]
  batch["instance_batch<br/>instances of one offering"]
  slot["slot_type"]
  host["host"]
  place["place (data)<br/>inside a venue location"]
  avail["availability<br/>summaries of instances"]
  tomb["tombstone"]
  man["manifest"]
  rec["receipt (hub → source)"]
  filt["search_filters (caller → hub)"]
  batch -->|offering| offering
  batch -->|slot_type| slot
  batch -->|hosts| host
  batch -->|location| place
  offering -->|slot_types| slot
  offering -->|"price scope"| slot
  offering -->|"price scope"| batch
  slot -->|default_hosts| host
  avail -->|instance| batch
  tomb -.->|removes| offering
  tomb -.-> batch
  tomb -.-> slot
  tomb -.-> host
  man -.->|lists| offering
```

Arrows are references by `external_id` (or data, for places).

| Resource | Schema | DATA-MODEL entity | Hub table |
|---|---|---|---|
| offering | `offering.schema.json` | Event, PriceOption, EventTerm, FreeTag, Media (cover, gallery), SlotTypeUse | `offering.event`, `pricing.price_option`, `taxonomy.event_term`, `taxonomy.free_tag`, `media.media`, `offering.slot_type_use` |
| instance (in `instance_batch`) | `instance_batch.schema.json` | EventInstance, InstanceHost, Location | `offering.event_instance`, `offering.instance_host` |
| slot_type | `slot_type.schema.json` | SlotType | `offering.slot_type` |
| host | `host.schema.json` | Host | `party.host` |
| place | `place.schema.json` | Venue (as data), matched by the hub | `place.venue`, `place.venue_link` |
| availability | `availability.schema.json` | AvailabilitySummary | `offering.availability_summary` |
| tombstone | `tombstone.schema.json` | — | sets `publication_state` and `hub_state` to `removed` |
| manifest | `manifest.schema.json` | — | compared with stored versions |
| receipt | `receipt.schema.json` | Decision (summary) | `governance.decision` |
| search_filters | `search_filters.schema.json` | — | `search.*` |

## 4. Identity of a document

Who wrote a document is **never taken from the document**. The hub derives it from the credentials of the request:

| Source | Credential (see `05-AUTH.md`) | `source` | `source_party_id` | `site_id` |
|---|---|---|---|---|
| Provider plugin | site key of this site for this hub | `plugin` | party of the site | the site |
| MCP agent | delegated agent token | `mcp` | delegating party | — |
| Hub form | signed-in member session | `hub` | the member's party | — |

The key of a resource is (`resource type`, `source`, `source_party_id`, `site_id`, `external_id`). A document whose `external_id` already belongs to another source or party is rejected with `NOT_OWNER` (D-05). Derived in the hub, not sent:
- `ownership_status`: `official` when `organiser.type = self`, `community` when `external`;
- `submitted_by_party_id`;
- `submitted_via_client_id` for MCP;
- `hub_state` and every governance field.

## 5. Versions

### 5.1 What a version change means

| Change | Kind |
|---|---|
| New optional field; new enum value; a limit made wider; a new resource type | **minor** |
| Field removed or renamed; optional made required; a limit made narrower; enum value removed; meaning of a field changed | **major** |
| Wording of descriptions, new examples | none |

### 5.2 Rules
1. Every document carries `contract_version`; the hub validates it against the schema of exactly that version.
2. A field added in a minor carries the annotation `"x-since": "1.N"` in the schema. The hub's validator removes fields newer than the declared minor before validating, so a document declaring 1.0 with a 1.1 field fails as an unknown field. (Schema annotations are not document fields; C-02 is about documents.)
3. The hub supports every minor of the current major and, for 6 months after a new major is published, of the previous major. An unsupported version is rejected with `CONTRACT_VERSION_UNSUPPORTED`.
4. The plugin reports the versions it can write when it connects (`sync.site.contract_versions`); the hub lists what it accepts (`REST.md`). A plugin must write the highest version both support.
5. Schema files of a major live in `contracts/canon/v<MAJOR>/`; a new major is a new folder, the old one is kept until its support ends.

## 6. Values

### 6.1 Text
- Plain text: a language map `{"et": "…", "ru": "…"}` with at least one language; keys are BCP 47 tags; values are non-empty and contain no markup (`<` followed by a letter, `!`, `/` or `?` is rejected).
- Every document with text has one `original_language`: the language the source wrote in. No machine translation in v1.
- `spoken_languages` is the language of the offering itself, not of its text.

### 6.2 Numbers, money, time, places
- **The canon has no fractional numbers.** Every JSON number is an integer. Money and coordinates are decimal strings: `"15.00"`, `"59.4370000"`. This keeps rounding out of prices and makes the hash of §7.3 unambiguous.
- Money: up to two decimals and an ISO 4217 currency on the same price option. `vat_included` is required; the showcase shows the full price.
- Moments: RFC 3339 with an offset (`2027-03-27T09:00:00+02:00` or `…Z`); moments without an offset are rejected. Every instance also carries its IANA time zone; durations are whole minutes.
- Coordinates: WGS 84 latitude and longitude, at most 7 decimals.

### 6.3 Markdown subset (`rich_i18n_text`)
Allowed: paragraphs, line breaks, **bold**, *italic*, bullet and numbered lists (one nesting level), links with `https` targets, headings of levels 3 and 4. Everything else is rejected with `MARKDOWN_UNSUPPORTED`: HTML, images, tables, code blocks, links with other schemes, footnotes. The schema rejects HTML; the hub's parser checks the rest. Rejecting rather than silently cleaning shows the source exactly what to fix.

### 6.4 Media
- An image is a reference: `url` (https), optional `sha256`, `alt_text`, `credit`. The hub downloads it, checks it, removes metadata and stores its own copy (D-07).
- Limits: jpeg, png, webp or avif; at most 10 MB; at least 600 px on the short side. A failure gives `MEDIA_FETCH_FAILED` or `MEDIA_REJECTED` for that image; the rest of the document is still accepted.
- An image is downloaded again only when its `url` or `sha256` changes.

### 6.5 Locations
| `type` | Sends | Shown by the hub |
|---|---|---|
| `venue` | a `place`: name, address, point, time zone, optional room and hub `venue_id` | venue profile (DATA-MODEL §3) |
| `provider_address` | full address, point, `public_area`, time zone | `public_area` only |
| `online` | optional platform label; a URL is rejected | "online" |
| `client_location` | `service_area` | "at the client's place in …" |

## 7. Write semantics

### 7.1 Full replace and versions
- A document is the **complete** state of its resource. Fields left out are empty, not "unchanged".
- The hub applies a document only if its `record_version` is higher than the stored one; otherwise the result is `ignored_stale`. Repeating a request is therefore safe, and delivery order does not matter.
- **Parts of an offering** (price options, terms, tags, cover, gallery, the slot type list) are replaced together with it: a price option missing from the new version is removed. Price options are identified by their `external_id` inside the offering so that forks and instance overrides can refer to them.
- **Instances** in a batch are independent resources; each has its own `record_version` and its own result. A batch is only transport (at most 500 instances).
- **Availability** has its own counter; an older summary is ignored. It never changes the instance itself.

### 7.2 References
- References use the source's `external_id`: instance → offering, slot type, hosts; offering → slot types; price scope → slot type or instance; slot type → hosts.
- A reference to a resource the hub has not received yet gives `pending_reference`. The document is stored and linked as soon as the resource arrives; until then it is not visible. It stays hidden 72 hours, then the source gets `reference_expired`; it is dropped after 30 days ([04-PLUGIN-HUB-BRIDGE.md](../04-PLUGIN-HUB-BRIDGE.md) §6).
- Hosts must belong to the source's party; a host of another party gives `HOST_NOT_IN_PARTY`.

### 7.3 Tombstones and manifests
- A **tombstone** removes a resource; its `record_version` must be higher than the last one. The row stays in the hub as removed (HUB-SCHEMA §7.1). The `external_id` of a removed resource is never reused: a later document with it gives `TOMBSTONED`.
- Removing an offering removes its instances; cancelling an instance (`status = cancelled`) keeps it visible as cancelled.
- A **manifest** lists, per resource type, every `external_id` the source holds, with its `record_version` and the `sha256` of the last document sent. The hub compares only after all pages of one `generated_at` have arrived.
- **Hash:** sha256 of the UTF-8 bytes of the document serialised with keys sorted, no insignificant whitespace and no escaping of non-ASCII characters. Because the canon contains only integer numbers, this equals RFC 8785 (JSON Canonicalization Scheme). For instances the hash covers the instance object, not the batch. Reference implementations must give identical bytes: the hub (Elixir) sorts map keys recursively before encoding (Elixir maps do not guarantee key order); the repository check uses `json.dumps(doc, sort_keys=True, separators=(",", ":"), ensure_ascii=False)`. A shared example with its expected hash belongs to the examples (to be added with the hub code).
- A resource missing from a manifest is **not deleted**; it is reported as drift. What follows is defined in [04-PLUGIN-HUB-BRIDGE.md](../04-PLUGIN-HUB-BRIDGE.md) §7.

## 8. Receipts

### 8.1 Statuses

| Status | Stored | Visible | Meaning |
|---|---|---|---|
| `accepted` | yes | when the rest of the life cycle allows | applied |
| `ignored_stale` | no change | unchanged | `record_version` not higher than stored |
| `pending_reference` | yes | no | waits for the listed resources |
| `in_review` | yes | no | waits for admission or moderation (DATA-MODEL §11) |
| `rejected` | no | — | see `errors` |

Decisions on the version (admission, moderation, tag resolution, media review, duplicate, venue match) are listed with their reasons, so the source sees why a record is not shown. Later decisions on the same version reach the source through `REST.md` (status endpoint) and `MCP.md`.

### 8.2 Error codes

| Code | When |
|---|---|
| `SCHEMA_VIOLATION` | the document does not match the schema; `path` points to the field |
| `CONTRACT_VERSION_UNSUPPORTED` | the declared version is not accepted |
| `UNKNOWN_TYPE` | `type` is not a canon resource |
| `NOT_OWNER` | the `external_id` belongs to another source or party |
| `TOMBSTONED` | the `external_id` was removed before |
| `MARKDOWN_UNSUPPORTED` | rich text uses something outside §6.3 |
| `AGE_RANGE`, `AMOUNT_RANGE`, `DATE_RANGE`, `PERSONS_RANGE` | a minimum above its maximum, an end before its start |
| `FORK_PARENT_MISSING`, `FORK_DEPTH` | a fork's parent is absent or is itself a fork |
| `PRIMARY_PRICE_CONFLICT` | more than one active primary price option |
| `SLOT_TYPE_REQUIRED` | an instance of a service without a slot type, or with one the offering does not list |
| `HOST_NOT_IN_PARTY` | a host of another party |
| `TIMEZONE_UNKNOWN` | the zone is not in the hub's IANA list |
| `MEDIA_FETCH_FAILED`, `MEDIA_REJECTED` | an image could not be downloaded or failed the checks (the document is still accepted) |
| `QUOTA_EXCEEDED` | a quota of the node policy is used up (DATA-MODEL §9) |
| `ADMISSION_REJECTED`, `MODERATION_REJECTED` | with the decision and its reasons |

Codes are stable within a major; new codes are a minor change.

## 9. Search filters
`search_filters` is the request of SEARCH.md §5.2: text, time window, place, kind, price, audience, spoken languages, online, terms, availability, sort, UI language, page. With `explicit = true` (the default for callers who send filters directly) time and place are hard filters that are never relaxed (SEARCH.md §6.1).

## 10. Rules the schema cannot express
The hub checks these after schema validation; each has an error code in §8.2.

| Rule | Code |
|---|---|
| `age_min ≤ age_max`, `amount ≤ amount_max`, `persons_min ≤ persons_max`, `valid_from < valid_until`, `sale_from < sale_until`, `time.from < time.to` | range codes |
| A fork's parent exists in the same offering and is a root option | `FORK_PARENT_MISSING`, `FORK_DEPTH` |
| At most one active primary price option | `PRIMARY_PRICE_CONFLICT` |
| Instances of a service name one of the offering's slot types | `SLOT_TYPE_REQUIRED` |
| Hosts and slot types belong to the source's party | `HOST_NOT_IN_PARTY`, `NOT_OWNER` |
| Markdown subset | `MARKDOWN_UNSUPPORTED` |
| Time zone known | `TIMEZONE_UNKNOWN` |

## 11. Files and checks

```
contracts/canon/
  v1/
    common.schema.json        value types
    offering.schema.json      offering + price_option
    instance_batch.schema.json
    slot_type.schema.json
    host.schema.json
    place.schema.json
    availability.schema.json
    tombstone.schema.json
    manifest.schema.json
    receipt.schema.json
    search_filters.schema.json
    examples/valid/*.json     one or more valid documents per type
    examples/invalid-cases.json  a valid example with one change that must be rejected
  tools/
    check.py                  checks schemas and examples (needs jsonschema >= 4.18)
    docgen.py                 writes §12 of this document
```

Schema ids are URNs, `urn:doge:canon:v1:<name>`, so they never depend on a domain.

```bash
python3 -I contracts/canon/tools/check.py v1
```

```bash
python3 -I contracts/canon/tools/docgen.py v1 docs/03-contracts/CANON.md
```

Current result: 11 schemas, 12 valid examples accepted, 31 invalid cases rejected. The invalid cases cover: unknown field, HTML, money as a number or with three decimals, moments without offset, unsupported major, slot types missing or misplaced, booking link rules, prices of a published offering, fork rules, free and range amounts, packages and subscriptions, lead host count, meeting links, private address without public area, coordinates as numbers or out of range, empty batches and language maps, language tags, tombstones, receipts and search limits.

**Plan for consumers:** the hub loads these files at start and validates every document with JSV (JSON Schema 2020-12, through Oaskit for REST and directly for MCP). When the Elixir project of the hub appears in this repository, `check.py` is replaced by a mix task that uses JSV, so CI and the hub validate with one library. Until then `check.py` (Python `jsonschema`) is the repository's check; it is tooling, not part of the hub. The plugin uses the same files in its own repository (its choice how). A change to a schema without an example, or an example that no longer passes, fails the build.

## 12. Field reference

<!-- BEGIN GENERATED: contracts/canon/tools/docgen.py -->

Generated by `contracts/canon/tools/docgen.py` from `contracts/canon/v1/*.schema.json`. Do not edit by hand: change the schema, run the checker, re-run the generator.

Req = required. `name?` in a value type = optional field. Paths: `a.b` nested object, `a[].b` list item, `a(x).b` the variant `x` of a one-of field.

#### offering — Offering

An event or a service with its prices, classification and media (DATA-MODEL §4–7). Instances are sent separately (instance_batch).

| Field | Type | Req | Meaning and limits |
|---|---|---|---|
| `contract_version` | `contract_version` | yes |  |
| `type` | `"offering"` | yes |  |
| `external_id` | `external_id` | yes |  |
| `record_version` | `record_version` | yes |  |
| `kind` | enum: `event`, `service` | yes | event: times set by the provider; service: slots generated from slot types. |
| `organiser` | one of: `self`, `external` | yes | self: the source's party runs it (official entry). external: someone not in the hub runs it (community entry). |
| `organiser(external).name` | string | yes | length ≥ 1; length ≤ 200 |
| `organiser(external).website_url` | `https_url` |  |  |
| `title` | `i18n_text` | yes | Name of the offering. |
| `summary` | `i18n_text` |  | One or two sentences for cards and search. |
| `description` | `rich_i18n_text` |  | Full description. |
| `original_language` | `language` | yes | Language the texts were written in. |
| `spoken_languages` | list of `language` | yes | Languages spoken at the offering itself, not of the text. Items ≥ 1 |
| `audience` | object |  | For whom. |
| `audience.age_min` | integer |  | ≥ 0; ≤ 120 |
| `audience.age_max` | integer |  | ≥ 0; ≤ 120 |
| `audience.children_allowed` | boolean |  |  |
| `audience.level` | enum: `any`, `beginner`, `intermediate`, `advanced` |  |  |
| `booking` | one of: `site`, `external_link`, `none` | yes | Where booking happens (D-04): the provider site, an external link or nowhere. |
| `booking(site/external_link).url` | `https_url` | yes |  |
| `publication_state` | enum: `draft`, `published`, `unpublished` | yes | Set by the source. Removal is a tombstone, not a state. |
| `slot_types` | list of `external_id` |  | Slot types a service offers, by external id. Required for services, absent for events. Items ≤ 50 |
| `cover` | `media_ref` |  | Cover image. |
| `gallery` | list of `media_ref` |  | Further images, in order. Items ≤ 20 |
| `terms` | list of string |  | DOGE vocabulary term ids. Items ≤ 20; items pattern `^[a-z0-9][a-z0-9._\-]{0,63}$` |
| `tags` | list of object |  | Free tags outside the vocabulary; the hub resolves them (DATA-MODEL §7) and reports the result in the receipt. Items ≤ 20 |
| `tags[].label` | string | yes | length ≥ 1; length ≤ 60 |
| `tags[].language` | `language` | yes |  |
| `price_options` | list of `price_option` | yes | The price matrix. At least one option when published. Items ≤ 100 |

#### offering › price_option

One row of the price matrix (DATA-MODEL §5). Payment always happens on the site.

| Field | Type | Req | Meaning and limits |
|---|---|---|---|
| `external_id` | `external_id` | yes |  |
| `scope` | one of: `offering`, `slot_type`, `instance` | yes | Where the option applies. slot_type and instance refer to source external ids; an instance option overrides the option it forks. |
| `scope(slot_type).slot_type` | `external_id` | yes |  |
| `scope(instance).instance` | `external_id` | yes |  |
| `parent` | `external_id` |  | external_id of the option this one forks; the parent must be a root option. |
| `fork_type` | enum: `variant`, `modifier`, `addon` |  | variant: another format; modifier: discount or surcharge with a condition; addon: added on top. |
| `name` | `i18n_text` | yes | E.g. "Adult", "10-session pass". |
| `price_type` | enum: `single`, `package`, `subscription`, `pay_what_you_want`, `free`, `deposit` | yes |  |
| `unit` | enum: `per_person`, `per_session`, `per_group`, `per_hour`, `per_course` | yes |  |
| `amount_type` | enum: `fixed`, `range`, `from` |  | fixed amount, range from amount to amount_max, or "from" amount. |
| `amount` | `amount` |  |  |
| `amount_max` | `amount` |  |  |
| `currency` | `currency` |  |  |
| `vat_included` | boolean | yes | The showcase shows the full price; must be true for consumer prices. |
| `modifier` | object |  | For fork_type modifier. |
| `modifier.kind` | enum: `percent`, `fixed` | yes |  |
| `modifier.value` | string | yes | Signed: "-20" is a 20 % discount or 20 currency units off. Pattern `^-?(0\|[1-9][0-9]{0,9})(\.[0-9]{1,2})?$` |
| `modifier.condition` | object | yes |  |
| `modifier.condition.type` | enum: `date_window`, `group_size`, `promo`, `membership`, `other` | yes |  |
| `modifier.condition.description` | `i18n_text` |  |  |
| `audience_category` | enum: `adult`, `child`, `student`, `senior`, `family`, `member`, `any` | yes |  |
| `audience_condition` | `i18n_text` |  | E.g. "with a valid student card". |
| `persons_min` | integer |  | ≥ 1 |
| `persons_max` | integer |  | ≥ 1 |
| `sessions_included` | integer |  | For packages. ≥ 1 |
| `period` | object |  | For subscriptions. |
| `period.unit` | enum: `week`, `month`, `course` | yes |  |
| `period.count` | integer | yes | ≥ 1 |
| `valid_from` | `datetime` |  |  |
| `valid_until` | `datetime` |  |  |
| `sale_from` | `datetime` |  |  |
| `sale_until` | `datetime` |  |  |
| `status` | enum: `draft`, `active`, `paused`, `sold_out`, `expired` | yes |  |
| `comment` | `i18n_text` |  | Public comment. |
| `position` | integer | yes | Order in the list. ≥ 0 |
| `is_primary` | boolean | yes | Shown on the card; at most one active primary option per offering. |

#### instance_batch — Instance batch

Concrete occurrences of one offering (D-03), sent in batches. The batch is only transport: every instance is its own resource with its own external_id and record_version. Removing an instance is a tombstone; cancelling keeps it visible as cancelled.

| Field | Type | Req | Meaning and limits |
|---|---|---|---|
| `contract_version` | `contract_version` | yes |  |
| `type` | `"instance_batch"` | yes |  |
| `offering` | `external_id` | yes | external_id of the offering. |
| `instances` | list of `instance` | yes | items ≥ 1; items ≤ 500 |

#### instance_batch › instance

Item of `instance_batch`.

| Field | Type | Req | Meaning and limits |
|---|---|---|---|
| `external_id` | `external_id` | yes |  |
| `record_version` | `record_version` | yes |  |
| `starts_at` | `datetime` | yes | Start with offset. |
| `duration_minutes` | integer | yes | The end is derived. ≥ 1; ≤ 43200 |
| `timezone` | `timezone` | yes | Time zone of the place; of the provider for online. |
| `slot_type` | `external_id` |  | external_id of the slot type; required for services. |
| `location` | `location` | yes |  |
| `hosts` | list of object |  | Who delivers it; the default host if absent. Exactly one lead. Items ≥ 1; items ≤ 20 |
| `hosts[].host` | `external_id` | yes | external_id of the host. |
| `hosts[].is_lead` | boolean | yes |  |
| `capacity` | integer | yes | Places in total. ≥ 1 |
| `status` | enum: `scheduled`, `cancelled` | yes |  |
| `booking_url` | `https_url` |  | Deep link to this instance on the site. |

#### host — Host

Who delivers instances: a teacher, a master, a guide. Always part of the source's party (DATA-MODEL §2). The default host is created by the hub; a source sends hosts only for teams.

| Field | Type | Req | Meaning and limits |
|---|---|---|---|
| `contract_version` | `contract_version` | yes |  |
| `type` | `"host"` | yes |  |
| `external_id` | `external_id` | yes |  |
| `record_version` | `record_version` | yes |  |
| `display_name` | `i18n_text` | yes | Public name. |
| `bio` | `rich_i18n_text` |  | Public profile text. |
| `original_language` | `language` | yes | Language the texts were written in. |
| `photo` | `media_ref` |  | Portrait. |
| `status` | enum: `active`, `inactive` | yes | Inactive hosts are not shown. |

#### slot_type — Slot type

Provider-level template from which service slots are generated (DATA-MODEL §4). The source generates the slots and sends them as instances.

| Field | Type | Req | Meaning and limits |
|---|---|---|---|
| `contract_version` | `contract_version` | yes |  |
| `type` | `"slot_type"` | yes |  |
| `external_id` | `external_id` | yes |  |
| `record_version` | `record_version` | yes |  |
| `name` | `i18n_text` | yes | E.g. "Consultation 60 min". |
| `original_language` | `language` | yes | Language the texts were written in. |
| `duration_minutes` | integer | yes | Length of one slot. ≥ 1; ≤ 10080 |
| `buffer_before_minutes` | integer |  | Free time before a slot. ≥ 0; ≤ 1440 |
| `buffer_after_minutes` | integer |  | Free time after a slot. ≥ 0; ≤ 1440 |
| `min_notice_minutes` | integer |  | Latest booking before the start. ≥ 0 |
| `max_advance_days` | integer |  | Earliest booking ahead. ≥ 1 |
| `capacity` | integer | yes | Places per slot; 1 for one-to-one services. ≥ 1 |
| `default_hosts` | list of `external_id` |  | Hosts by external id; the default host if empty. Items ≤ 50 |
| `default_location` | `location` |  | Location used when a slot does not give one. |
| `status` | enum: `active`, `inactive` | yes | Inactive slot types generate no new slots. |

#### place — Place

A public venue sent as data, without hub ids. The hub matches it to its venues (DATA-MODEL §3); after the venue link is active the source may add venue_id.

| Field | Type | Req | Meaning and limits |
|---|---|---|---|
| `venue_id` | `hub_id` |  | Hub venue id, returned in a receipt after the link became active. |
| `name` | `i18n_text` | yes | Name of the venue. |
| `original_language` | `language` | yes | Language the texts were written in. |
| `address` | `address` | yes | Public address of the venue. |
| `geo` | `geo` | yes | Point of the entrance or building. |
| `timezone` | `timezone` | yes | Time zone of the venue. |
| `room` | string |  | Room or hall inside the venue. Length ≤ 100 |
| `website_url` | `https_url` |  | Site of the venue, used for matching. |

#### availability — Availability summary

Pushed by the plugin when bookings change (D-06). The hub always adds "exact availability on the site".

| Field | Type | Req | Meaning and limits |
|---|---|---|---|
| `contract_version` | `contract_version` | yes |  |
| `type` | `"availability"` | yes |  |
| `items` | list of object | yes | items ≥ 1; items ≤ 1000 |
| `items[].instance` | `external_id` | yes | external_id of the instance. |
| `items[].state` | enum: `available`, `few_left`, `full`, `unknown` | yes |  |
| `items[].free_places` | integer |  | Only if the site gives it. ≥ 0 |
| `items[].as_of` | `datetime` | yes | When the site computed it. |
| `items[].record_version` | `record_version` | yes | Own counter of the summary; older summaries are ignored. |

#### tombstone — Tombstone

The source removed a resource. The hub marks it removed and keeps the row and its source key (HUB-SCHEMA §7.1). A tombstone is final for that external_id.

| Field | Type | Req | Meaning and limits |
|---|---|---|---|
| `contract_version` | `contract_version` | yes |  |
| `type` | `"tombstone"` | yes |  |
| `resource_type` | enum: `offering`, `instance`, `slot_type`, `host` | yes |  |
| `external_id` | `external_id` | yes |  |
| `record_version` | `record_version` | yes | Higher than the last version of the resource. |
| `deleted` | `"True"` | yes |  |
| `deleted_at` | `datetime` |  |  |

#### manifest — Manifest

What the source holds for one resource type, for reconciliation. A resource missing from a manifest is never deleted by the hub; it is reported as drift (04-PLUGIN-HUB-BRIDGE.md).

| Field | Type | Req | Meaning and limits |
|---|---|---|---|
| `contract_version` | `contract_version` | yes |  |
| `type` | `"manifest"` | yes |  |
| `resource_type` | enum: `offering`, `instance`, `slot_type`, `host` | yes |  |
| `generated_at` | `datetime` | yes | Moment of the snapshot; all pages of one manifest share it. |
| `page` | object | yes | Pages of one manifest; the hub compares only after receiving all of them. |
| `page.index` | integer | yes | ≥ 1 |
| `page.count` | integer | yes | ≥ 1; ≤ 10000 |
| `entries` | list of object | yes | items ≤ 5000 |
| `entries[].external_id` | `external_id` | yes |  |
| `entries[].record_version` | `record_version` | yes |  |
| `entries[].sha256` | string | yes | Hash of the canonical form of the last sent document (CANON.md §7.3); for instances, of the instance object. Pattern `^[0-9a-f]{64}$` |

#### receipt — Receipt

The hub's answer to a write: one result per resource. Shared by REST and MCP.

| Field | Type | Req | Meaning and limits |
|---|---|---|---|
| `contract_version` | `contract_version` | yes |  |
| `type` | `"receipt"` | yes |  |
| `request_id` | `hub_id` | yes | Id of the request, also in the hub logs. |
| `received_at` | `datetime` | yes |  |
| `results` | list of object | yes |  |
| `results[].resource_type` | enum: `offering`, `instance`, `slot_type`, `host`, `availability`, `tombstone`, `manifest` | yes |  |
| `results[].external_id` | `external_id` | yes |  |
| `results[].status` | enum: `accepted`, `ignored_stale`, `pending_reference`, `in_review`, `rejected` | yes | accepted: stored and visible or waiting for nothing; ignored_stale: record_version not higher than stored; pending_reference: stored, waits for a referenced resource; in_review: stored, waits for admission or moderation; rejected: not stored. |
| `results[].hub_id` | `hub_id` |  |  |
| `results[].record_version` | `record_version` |  | Version the hub now holds. |
| `results[].errors` | list of object |  |  |
| `results[].errors[].code` | string | yes | Stable error code (CANON.md §8.2). Pattern `^[A-Z][A-Z0-9_]+$` |
| `results[].errors[].path` | string |  | JSON Pointer to the field. |
| `results[].errors[].message` | string | yes |  |
| `results[].pending_references` | list of object |  |  |
| `results[].pending_references[].resource_type` | enum: `offering`, `instance`, `slot_type`, `host` | yes |  |
| `results[].pending_references[].external_id` | `external_id` | yes |  |
| `results[].decisions` | list of object |  | Decisions of the hub on this version (admission, moderation, tag resolution, media review, venue match). |
| `results[].decisions[].decision_id` | `hub_id` | yes |  |
| `results[].decisions[].decision_type` | enum: `admission`, `moderation`, `media_review`, `tag_resolution`, `duplicate`, `venue_match` | yes |  |
| `results[].decisions[].outcome` | enum: `approved`, `rejected`, `needs_human`, `merged`, `resolved`, `suggested` | yes |  |
| `results[].decisions[].reasons` | list of object |  |  |
| `results[].decisions[].reasons[].rule_id` | string |  |  |
| `results[].decisions[].reasons[].text` | string | yes |  |
| `results[].decisions[].details` | object |  | E.g. the term a tag was resolved to, or the suggested venue id. |

#### search_filters — Search filters

A search request (SEARCH.md §5.2). Produced by query parsing in the web front end; sent directly by MCP and REST callers.

| Field | Type | Req | Meaning and limits |
|---|---|---|---|
| `contract_version` | `contract_version` | yes |  |
| `type` | `"search_filters"` | yes |  |
| `text` | string |  | Words for lexical and vector search. Length ≤ 300 |
| `time` | object |  | explicit = true makes it a hard filter that is never relaxed (SEARCH.md §6.1). |
| `time.from` | `datetime` | yes |  |
| `time.to` | `datetime` | yes |  |
| `time.explicit` | boolean |  |  |
| `place` | object |  | A point and radius, or a name the hub resolves. explicit = true makes it a hard filter. |
| `place.name` | string |  | length ≤ 100 |
| `place.point` | `geo` |  |  |
| `place.radius_m` | integer |  | ≥ 100; ≤ 100000 |
| `place.explicit` | boolean |  |  |
| `kind` | enum: `event`, `service` |  |  |
| `price` | object |  |  |
| `price.max` | `amount` |  |  |
| `price.currency` | `currency` |  |  |
| `price.free` | boolean |  |  |
| `audience` | object |  |  |
| `audience.age` | integer |  | ≥ 0; ≤ 120 |
| `audience.level` | enum: `any`, `beginner`, `intermediate`, `advanced` |  |  |
| `spoken_languages` | list of `language` |  | Languages spoken at the offering. |
| `online` | boolean |  | true: online only; false: in person only; absent: both. |
| `terms` | list of string |  | DOGE term ids; descendants match too. Items ≤ 20; items pattern `^[a-z0-9][a-z0-9._\-]{0,63}$` |
| `available_only` | boolean |  | Hide instances reported full. |
| `sort` | enum: `relevance`, `date` |  | Default: relevance with text, date without. |
| `ui_language` | `language` |  |  |
| `page` | object |  |  |
| `page.size` | integer |  | ≥ 1; ≤ 50 |
| `page.cursor` | string |  | length ≤ 500 |

#### common — value types

| Type | Definition | Meaning |
|---|---|---|
| `contract_version` | string; pattern `^1\.[0-9]+$` | Canon version the document follows: MAJOR.MINOR. |
| `external_id` | string; length ≥ 1; length ≤ 128; pattern `^[A-Za-z0-9._:\-]+$` | Id given by the source; unique per source, party and site for one resource type. |
| `record_version` | integer; ≥ 1 | Grows with every change at the source. The hub ignores a document whose version is not higher than the stored one. |
| `hub_id` | string; pattern `^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$` | Id assigned by the hub (UUID). |
| `language` | string; pattern `^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$` | BCP 47 language tag, e.g. et, ru, en, pt-BR. |
| `i18n_text` | object | Plain text by language: {"et": "…", "ru": "…"}. At least one language; no markup. |
| `rich_i18n_text` | object | Text by language in the canon Markdown subset (CANON.md §6.3). HTML is rejected. |
| `datetime` | string; pattern `^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}(:[0-9]{2}(\.[0-9]+)?)?(Z\\|[+\-][0-9]{2}:[0-9]{2})$` | RFC 3339 moment with an offset, e.g. 2027-03-27T10:00:00+02:00. |
| `timezone` | string; pattern `^[A-Za-z_]+(/[A-Za-z0-9_+\-]+)+$\\|^UTC$` | IANA time zone name, e.g. Europe/Tallinn. |
| `amount` | string; pattern `^(0\\|[1-9][0-9]{0,9})(\.[0-9]{1,2})?$` | Decimal amount as a string with a dot and at most two decimals, e.g. "15.00". |
| `currency` | string; pattern `^[A-Z]{3}$` | ISO 4217 code. |
| `https_url` | string; length ≤ 2048; pattern `^https://[^\s]+$` | Absolute https URL. |
| `geo` | object: `lat`, `lon` | WGS 84 point. Coordinates are decimal strings so that the canon has no fractional numbers (CANON.md §6.2). |
| `address` | object: `street`, `postal_code`?, `city`, `area`?, `country_code` | Postal address. |
| `media_ref` | object: `url`, `sha256`?, `alt_text`?, `credit`? | An image the hub downloads, checks and stores (D-07). Limits: CANON.md §6.4. |
| `location` | one of: `venue`, `provider_address`, `online`, `client_location` | Where an instance takes place (DATA-MODEL §3). |

<!-- END GENERATED -->

## 13. Assumptions and open items

| Item | Status |
|---|---|
| Provider addresses: the canon sends the full address as DATA-MODEL requires, although search needs only the point and `public_area`. Sending less would reduce the personal data the hub holds | Open: a change to DATA-MODEL and HUB-SCHEMA if accepted |
| Transport, request size limits, idempotency keys | `REST.md`, `MCP.md` |
| How long a reference may stay pending; reconciliation schedule; what happens on drift | Done: [04-PLUGIN-HUB-BRIDGE.md](../04-PLUGIN-HUB-BRIDGE.md) §5–§7 |
| Credentials behind §4 | `05-AUTH.md` |
| The first version of the DOGE vocabulary (term id format `^[a-z0-9][a-z0-9._-]{0,63}$`) | Assumption, drafted with the hub (DATA-MODEL §7) |
