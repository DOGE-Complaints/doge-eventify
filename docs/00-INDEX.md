# doge-eventify — documentation index

**Status:** Draft (stage 0) · **Branch:** `Zeya888` · **Updated:** 2026-12-21

doge-eventify is a multi-provider hub for **events and services**. It is written in Elixir (Phoenix) on Supabase (cloud), one codebase for every hub. Providers publish their offerings from their own WordPress sites (plugin **eventify-me 2.0**) or through MCP. Visitors find offerings with vector search, and every booking happens **on the provider's site**. Identity comes from **doge-identity** (OAuth provider) and **doge-connector** (identity agent, web3 wallet).

The 2018 Laravel snapshot in branch `main` is a **reference only**; nothing here depends on its code.

## 1. Documents

| # | Document | What it answers | Status |
|---|---|---|---|
| 00 | [00-INDEX.md](00-INDEX.md) | map of the docs, glossary, writing rules | Draft |
| 01 | [01-SYSTEM.md](01-SYSTEM.md) | the whole system: components, boundaries, data ownership, key decisions, flows | Draft |
| 02a | [02-data-model/DATA-MODEL.md](02-data-model/DATA-MODEL.md) | the canonical model: entities, fields, relations, invariants, life cycles | Draft |
| 02b | [`02-data-model/HUB-SCHEMA.md`](02-data-model/HUB-SCHEMA.md) + [`schema.sql`](02-data-model/schema.sql) | the hub database in Supabase Postgres: every table, field, key, index and RLS policy | Draft |
| 02c | [`02-data-model/SEARCH.md`](02-data-model/SEARCH.md) | vector search: what is embedded, hybrid ranking, languages, filters, reindexing | Draft |
| 03a | [`03-contracts/CANON.md`](03-contracts/CANON.md) + [`contracts/canon/v1/`](../contracts/canon/v1/) | the canonical exchange contract: JSON Schema, versions, evolution rules, shared fixtures | Draft |
| 03b | [`03-contracts/REST.md`](03-contracts/REST.md) + [`openapi.yaml`](03-contracts/openapi.yaml) | plugin → hub ingest and the public search API | Draft |
| 03c | [`03-contracts/MCP.md`](03-contracts/MCP.md) + [`contracts/mcp/v1`](../contracts/mcp/v1) | MCP tools, scopes, moderation, limits | Draft |
| 04 | [`04-PLUGIN-HUB-BRIDGE.md`](04-PLUGIN-HUB-BRIDGE.md) | every point where plugin and hub can drift apart or be attacked, with the defence | Draft |
| 05 | [`05-AUTH.md`](05-AUTH.md) | doge-identity as OAuth provider, doge-connector as identity agent, the DOGE passport flow, local users and roles, MCP auth | Draft |
| 06 | [`06-RISK-REGISTER.md`](06-RISK-REGISTER.md) | risks with likelihood, damage, measure, owner and gate; recovery, AI budget, questions for a lawyer | Draft |
| 07 | [`07-FEDERATION.md`](07-FEDERATION.md) + [`contracts/federation/v1`](../contracts/federation/v1) | node registry, node manifest (Arweave) and smart contract, trust between hubs, conformance and exclusion | Draft |

**Reading order:** 00 → 01 → 02a → 03a → 04 → 05; the other documents are reference material.
**Out of scope:** the plugin's own MySQL schema (owned by the plugin project), the portable profile's data model (a separate process on DOGE OS and Arweave), the internals of doge-identity and doge-connector (this repo states only what the hub requires from them).

## 2. Glossary

Each term means exactly this in every document. Identifiers in `code` are the names used in schemas and contracts.

### Offerings and time

| Term | Meaning |
|---|---|
| **Offering** (`event` entity) | What a provider offers. One entity for both kinds; the name `event` is kept from Eventify. |
| **Kind** (`kind`) | Discriminator of an offering: `event` (a group activity at set times, many participants) or `service` (individual sessions booked in slots). Kind decides which fields apply. |
| **Instance** (`event_instance`) | One concrete occurrence of an offering: a start date and time with a duration, at one place. Always concrete: there are no recurrence rules in the model. |
| **Slot** | An instance of a `service` offering. Usually capacity 1; once booked it is no longer available. |
| **Slot type** (`slot_type`) | A provider-level template: duration and constraints (for example buffer, minimum notice, capacity). It helps to generate instances, and each generated instance keeps a reference to the slot type it came from (to show the session type and to allow regeneration). Changing a slot type does not change instances already made. |
| **Availability window** | A UI-only input for generation: a closed date period plus weekday time windows (for example Tue 14–17, Wed 10–15). The UI turns window × slot type into instances; the backend stores only the instances. |
| **Capacity** | How many bookings an instance accepts. Counted on the provider site. |
| **Availability summary** | What the hub knows about free places: an aggregate pushed by the plugin (for example "has free slots", "next free slot"). It can be stale; the provider site has the final word. |
| **Place** | Where an instance happens: a venue, the provider's own address (only the area is public), online, or at the client's location. |
| **Host** | Who delivers an instance (for example a hairdresser in a salon, a teacher in a children's centre). An instance has one or more hosts, one of them the lead. Every provider has a default host — the provider itself — so a solo business never sets it up. Hosts have public profiles and promote themselves as part of the provider. |
| **Price option** | One row of an offering's price matrix: type, unit, amount, audience, validity, status, comment. Payment happens on the site. |
| **Fork** (of a price) | A price derived from another one: a `variant` (format, duration, level), a `modifier` (discount or surcharge with a condition) or an `addon`. |
| **Taxonomy** | Categories and tags that classify offerings (and, in the portable profile, people's interests and skills). |

### Parties and systems

| Term | Meaning |
|---|---|
| **Party** | A person or organisation acting in a hub. Has one or both capabilities: `provider` and `venue_operator`. |
| **Provider** | A party with the `provider` capability: offers events or services. Its owner has a verified DOGE identity. |
| **Venue** | An autonomous public place with its own profile, independent of events and providers. Can be `unclaimed` or claimed by a venue operator. |
| **Venue operator** | A party with the `venue_operator` capability that has claimed one or more venues. |
| **Claim** | A request by a party to be recognised as the owner of a venue or of an event published by someone else; decided by the hub. |
| **Venue link** | The two-sided link between a provider and a venue: requested by one side, confirmed by the other. |
| **Organiser** | The provider who actually runs an event. An event is `official` when the organiser published or claimed it, `community` when someone else published it. |
| **Provider site** | The provider's WordPress site running eventify-me 2.0. It is the source of truth for the provider's offerings and the **only place where booking happens**. |
| **Plugin** | eventify-me 2.0, the WordPress plugin on a provider site. |
| **Hub** | doge-eventify: one deployment for many providers. It aggregates offerings, runs search and the showcase, and links visitors to provider sites. It never takes bookings. There can be several hubs run by different operators; a plugin can publish to several of them. |
| **Hub operator** | Whoever runs a hub deployment (DOGEstonia runs the first one). |
| **Provider cabinet** | The provider's area in a hub: site keys, agents, profile, and a web form for offerings without a site. |
| **Visitor** | Anyone who searches the hub. Needs no account to search. |
| **Participant** | A visitor who signed in to the hub with a DOGE identity. Takes part in offerings and can leave reviews and build reputation. |
| **Agent** | An AI client that reads or writes offerings through the hub's MCP server. It is not a separate kind of user: it acts on behalf of a provider with a delegated agent token. |
| **doge-identity** | Identification **inside one node**, run by the node's operator: checks the wallet signature, acts as OAuth provider for the hub and for booking on provider sites, issues and revokes tokens and site keys. Its tokens mean nothing to other nodes. |
| **doge-connector** | The **passport level of the federation**: the person proves control of their wallet by signing; anyone can check the signature. |

### Publishing and sync

| Term | Meaning |
|---|---|
| **Source** (`source`) | Where an offering came from and the only way it can be changed: `plugin`, `mcp` or `hub` (the provider cabinet's web form). |
| **Booking mode** (`booking_mode`) | How a visitor books: `site` (link to the provider site), `external_link` (a link given by the provider), `none` (information only). Offerings without a provider site never get `site`. |
| **Publication state** | Whether an offering is visible in the hub (for example draft, published, unpublished, removed). Unpublish and delete are different events. |
| **Admission** | The hub's decision whether an offering fits this hub's node policy. Applies to every source, including the plugin; each hub decides for itself. |
| **Moderation** | The hub's review of offerings from `mcp` and `hub` sources (trust and quality). |
| **Node policy** | The rules of one hub (allowed and forbidden topics, content rules, thresholds), kept in the hub's server files and applied by the hub's AI. Versioned. |
| **Decision** | The recorded result of admission, moderation, a merge or a claim: outcome, reasons, policy version, decided by AI or a human. |
| **Report** | A complaint about an offering, venue or party from a visitor or participant. |
| **Canonical event** | The one record shown in search when several records describe the same event; the others are kept as its duplicates. |
| **Free tag** | A tag outside the DOGE vocabulary; on ingest it is resolved to a term, accepted, or rejected. |
| **External id** (`external_id`) | The id of a record on its source (for example the plugin's id). Together with the source and provider it identifies the record in the hub. |
| **Record version** (`record_version`) | A number that grows with every change at the source. The hub ignores an update older than what it already has. |
| **Push** | The plugin sends a change to the hub when it happens. |
| **Reconciliation** | A periodic full comparison between a provider site and the hub that repairs missed pushes. |
| **Canon** | The canonical exchange contract: one versioned set of JSON Schemas that the plugin, the REST API and MCP all follow. |
| **Contract version** | The semver version of the canon that a message is written in. |
| **Drift** | Any divergence between the plugin and the hub: in schema, meaning, data or behaviour. |

### Identity

| Term | Meaning |
|---|---|
| **DOGE identity** | A person's web3 identity created once through doge-connector onboarding, in any context (for example while booking on a provider site). |
| **DOGE passport flow** | Bringing an existing DOGE identity into a new web2 place: sign with the same wallet, receive the portable profile, get a local user and roles. |
| **Portable profile** | The person's accumulated profile that travels between places: reputation metrics and a taxonomy of interests and skills. Stored via a smart contract on DOGE OS with JSON on Arweave; described here only as an input. |
| **Profile snapshot** | The copy of portable-profile data the hub keeps, with its source and date. |
| **MyDoge** | The main wallet app of the DOGE passport, run by its own company. doge-connector runs inside it and signs through the DogeOS SDK. It has two wallets with different addresses, Social and Classic. |
| **Local user** | The hub's own user record, created from a DOGE identity and linked to it by the identity subject (`sub`). |
| **Role** | What a local user may do in the hub: `anonymous` (not signed in), `participant`, `provider`, `moderator`, `admin`. A user can hold several roles (a provider is also a participant). Assigned by the hub. |
| **Site key** | A credential issued by doge-identity to one provider site for one hub, so the plugin can push to that hub. A site has one key per hub. |
| **Agent token** | An OAuth token that a provider delegates to an agent: it carries the provider's identity, a narrower set of scopes and the agent's client id. Rights come from the provider's role cut down by the scopes; the client id marks what the agent did (audit, moderation). |
| **Scope** | A permission written into a token (for example read offerings, write offerings). For agents scopes narrow what the provider's role allows; they never add rights. |

## 3. Writing rules

- **Language:** English. Glossary terms are used exactly as defined here; a new term is added to this glossary first.
- **Header of every document:** status (`Draft` / `Agreed`), date, the sources it was written from.
- **Facts and assumptions:** facts carry a source (a decision in this discussion, a file in another repository, an external document). Anything not yet confirmed is marked **Assumption:** and listed in the document's open questions.
- **Requirements on other systems:** what the hub needs from doge-identity, doge-connector or the plugin is written as a requirement ("the hub requires…"), not as a description of how those systems work today.
- **Tables of fields:** `| Field | Type | Null | Default | Key / relation | Meaning |`. Legend: **PK** primary key, **FK** foreign key enforced by the database (with ON DELETE), *logical* — relation not enforced by the database.
- **Risk ids:** `SEC-xx` security, `DRIFT-xx` drift between plugin and hub, `DEP-xx` dependencies, `FED-xx` federation, `OPS-xx` content and operation, `LAW-xx` law and personal data. Numbered in `06-RISK-REGISTER.md` and never reused. An open vulnerability is never described in this public repository.
- **Diagrams:** Mermaid in the markdown (GitHub renders it). Every diagram is checked by rendering it with mermaid-cli. Solid line = enforced relation or synchronous call; dotted line = logical relation or asynchronous flow.
- **Secrets:** no keys, tokens, passwords or real personal data anywhere in the docs; examples use `example.test` domains and obvious placeholders.
