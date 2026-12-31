# 01 · System

**Status:** Draft · **Updated:** 2026-12-21
**Sources:** decisions agreed in the architecture discussion (2026-12-16/17); [`doge-wallet-connector`](https://github.com/DOGE-Complaints/doge-wallet-connector) `dev` @ `e250068` (platform challenge contract, platform catalog); [`doge-identity-service`](https://github.com/DOGE-Complaints/doge-identity-service) `dev` @ `e87c4fc` (Supabase Auth, `GET /me`, OAuth server); Supabase docs on third-party auth. Terms: [00-INDEX.md §2](00-INDEX.md#2-glossary).

This document describes the whole system at the level of components, boundaries and data ownership. Fields, contracts and risks are in the documents it links to.

## 1. What the system does

- **Providers** publish events and services: from their own WordPress site (plugin eventify-me 2.0), through an AI agent (MCP), or with a web form in the hub.
- **Visitors** find offerings in one or more **hubs** with vector search and open the provider's site to book.
- **Booking happens only on the provider site.** The hub is a read-only projection for search and showcase.
- **People are recognised by their DOGE identity.** doge-connector proves the wallet to anyone (the DOGE passport, federation level), the node's own doge-identity turns that proof into tokens (node level), and each hub creates its own local user with its own roles (the DOGE passport flow).

## 2. Context

```mermaid
flowchart TB
  V["Visitor / participant"]
  P["Provider"]
  A["AI agent"]

  subgraph PS["Provider site (provider-owned)"]
    WP["eventify-me 2.0<br/>offerings, instances, bookings,<br/>client data"]
  end

  subgraph HUB["doge-eventify hub (one or more, each run by an operator)"]
    H["search, showcase, provider cabinet,<br/>REST ingest, MCP server"]
  end

  subgraph DOGE["DOGEstonia identity layer"]
    C["doge-connector<br/>identity agent, wallet signing"]
    I["doge-identity<br/>OAuth provider, tokens, site keys"]
    PP[("portable profile<br/>DOGE OS contract + Arweave JSON")]
  end

  P -->|edits offerings| WP
  P -->|web form, keys, agents| H
  A -->|MCP, delegated token| H
  V -->|search| H
  H -.->|link to book| WP
  V -->|book| WP
  WP -->|push changes| H
  WP -->|sign in to book| I
  H -->|sign in, validate tokens| I
  I -->|wallet challenge| C
  I -.->|read| PP
```

Solid line = a call or data flow; dotted line = a link or a read of data owned elsewhere.

## 3. Components

| Component | Role | Owns (source of truth) | Run by |
|---|---|---|---|
| **eventify-me 2.0** (plugin) | Provider's catalogue and booking on the provider's WordPress site. Generates instances from availability windows and slot types. Pushes changes to every connected hub. | the provider's plugin offerings, instances, slot types, bookings, client contact data, capacity | the provider (plugin developed in its own project) |
| **doge-eventify hub** | Aggregates offerings of many providers, search and showcase, links to provider sites. Takes offerings from plugins, agents and its own web form. Never takes bookings. | offerings created in the hub (`source = hub`) and through MCP (`source = mcp`); local users and their roles; the search index | a hub operator (DOGEstonia runs the first one) |
| **doge-identity** | Identification inside one node. OAuth provider: sign-in for hubs and for booking on provider sites, tokens for agents, site keys for plugins, verification status. Platform side of the wallet challenge. Reads the portable profile and hands it to the hub. | the node's accounts, verification, token and key issuance and revocation | the hub operator, one per node |
| **doge-connector** | The passport level of the federation: proves control of a wallet by signing a challenge of a node's doge-identity (MyDoge through the DogeOS SDK, MetaMask as a second way); anyone can check the signature. | nothing persistent (signing only) | DOGEstonia |
| **Portable profile** | Reputation metrics and a taxonomy of interests and skills that travel with the person. Smart contract on DOGE OS, JSON on Arweave. Its data model, collection and reading are a separate process. | the profile itself | DOGEstonia (separate process) |

### 3.1 Inside the hub

```mermaid
flowchart LR
  subgraph IN["Inputs"]
    WP["plugin push<br/>(site key)"]
    AG["agent<br/>(MCP, agent token)"]
    UI["provider cabinet<br/>(web form)"]
  end

  subgraph APP["Hub application (Elixir / Phoenix)"]
    ING["ingest API<br/>validate against canon,<br/>versions, idempotency"]
    MCP["MCP server"]
    WEB["web app (LiveView)<br/>search, showcase, cabinet"]
    PUB["public API<br/>search, offering card"]
    IDX["indexer (Oban jobs)<br/>embeddings, search fields"]
    MED["media fetcher<br/>download, check, store"]
  end

  subgraph SB["Supabase project of this hub"]
    DB[("Postgres<br/>offerings, instances,<br/>users, roles, sync log")]
    VEC[("pgvector<br/>embeddings")]
    ST[("Storage<br/>media copies")]
  end

  WP --> ING
  AG --> MCP --> ING
  UI --> WEB --> ING
  ING --> DB
  ING -.-> MED --> ST
  ING -.-> IDX --> VEC
  PUB --> DB
  PUB --> VEC
  WEB --> PUB
```

All three inputs go through the same ingest path and the same canon validation, so an offering looks the same whatever its source. Indexing and media download run after the write (dotted), so a slow image or embedding call never blocks ingest.

## 4. Data ownership

| Data | Source of truth | Copy in the hub | Never in the hub |
|---|---|---|---|
| Plugin offerings, instances, slot types | provider site | full copy of the canonical fields (text, time, place, price, taxonomy) | — |
| Media of plugin offerings | provider site | hub's own copy in Storage, downloaded at ingest | — |
| Offerings from MCP or the hub form | hub | — (the hub is the source) | — |
| Availability | provider site | availability summary pushed by the plugin ("has free places", "next free slot"); shown with "exact availability on the site" | per-booking data |
| Bookings, client names, e-mails, phones, comments | provider site | — | **yes, never** |
| Account, verification status | doge-identity | identity subject (`sub`) and the status read at sign-in | credentials |
| Portable profile | DOGE OS + Arweave | profile snapshot with source and date | — |
| Local user, roles, favourites, follows | hub | — (the hub is the source) | — |
| Search index (embeddings) | hub | — (derived, can be rebuilt) | — |

## 5. Decisions

| # | Decision | Why |
|---|---|---|
| D-01 | doge-eventify is written from scratch in **Elixir (Phoenix)** on Supabase: web front end (LiveView), REST, MCP, ingest, AI calls and background jobs in one application, no Python. One codebase in this repository serves every hub; each operator deploys it. The 2018 Laravel snapshot (branch `main`) is a reference only. | Phase 2 is a new product, not an upgrade. One language for the whole hub keeps models and checks in one place; the BEAM fits many connections and background work. |
| D-02 | One `event` entity for events and services, discriminator `kind = event \| service`. | One model for search, contracts and the plugin; kind decides which fields apply. |
| D-03 | An instance is always concrete (date, start, duration, place). Availability windows exist only in the UI; generated instances keep a reference to their slot type. | Booking, search and sync work on concrete slots; no recurrence rules to keep in step on two sides. |
| D-04 | Booking happens only on the provider site; the hub links to it (`booking_mode = site`). Offerings without a site use `external_link` or `none`. | One owner per slot: no double booking, client data stays with the provider. |
| D-05 | One writer per record: an offering is changed only through its `source` (`plugin`, `mcp` or `hub`). The hub form is a source of its own. | No edit conflicts; the source of truth is always clear. |
| D-06 | The plugin pushes an availability summary when bookings change; the hub never calls provider sites. The one exception: a single fetch of a challenge file when a site connects or changes its address ([04-PLUGIN-HUB-BRIDGE.md](04-PLUGIN-HUB-BRIDGE.md) §3). | No outbound requests to thousands of third-party sites (SSRF, load, uptime); the site has the final word anyway. |
| D-07 | The hub keeps a copy of offering text and its own copy of media (downloaded and checked at ingest). | Embeddings and the showcase need the text; the showcase must work when a site is down; downloads happen in one controlled place. |
| D-08 | No booking or client personal data in the hub. | Data minimisation; the provider is the controller of its clients' data. |
| D-09 | Contract first: one versioned canon (JSON Schema) is followed by the plugin, the REST ingest, MCP and the hub form. | The plugin (PHP) and the hub (Elixir) are separate implementations; the canon and its shared fixtures are the guard against drift. |
| D-10 | Many hubs: a plugin can connect to several hubs (a list in its settings, one site key per hub); any operator can run a hub. | Providers are not tied to one operator; DOGE identity works the same in every hub. |
| D-11 | The DOGE passport is the wallet signature made in doge-connector and is valid in the whole federation. doge-identity is run by each node for itself: the OAuth provider for the hub and for booking on provider sites; it implements the platform side of the wallet challenge; its tokens are valid in its node only. A hub validates the tokens of its own doge-identity and keep local users and roles. A person registers only through the DOGE passport, then signs in with a passkey or DOGE; no e-mail; recovery by a DOGE signature; important actions need a DOGEstonia confirmation ([05-AUTH.md](05-AUTH.md)). | One identity for all places; each place decides its own roles. |
| D-12 | An agent is not a role: it acts for a provider with a delegated agent token (narrower scopes, agent client id). | No duplicated permissions; every agent action is attributable. |
| D-13 | Participant features in v1: sign-in with the DOGE passport, favourites, follows (providers, topics), recommendations from the profile taxonomy. No reviews. | The hub cannot confirm attendance without a new flow of client data from sites; reviews wait for confirmation through the portable profile. |
| D-14 | The portable profile lives on DOGE OS (smart contract) and Arweave (JSON); the hub stores only a dated snapshot. Its design is a separate process. | Out of this project's focus; the hub only consumes it. |
| D-15 | Each hub has its own Supabase cloud project, separate from doge-identity's project. **Assumption:** the hub application is hosted on Railway like the other DOGEstonia services. | Separate data and keys per service; any operator can reproduce the setup. |
| D-16 | Libraries of the hub: Phoenix LiveView (web), Oaskit + JSV (OpenAPI 3.1, JSON Schema 2020-12 validation of the canon), Anubis MCP (MCP server, Streamable HTTP), Ecto + pgvector + geo_postgis (database), Oban (background jobs and schedules), ReqLLM plus the hub's own adapters (AI and embedding providers, chosen by each hub owner). | Every part of the hub has a maintained Elixir library; young libraries (Anubis MCP) are pinned and wrapped in the hub's own modules. |
| D-17 | Federation trust is checked at the boundary: whatever a hub sends to other hubs carries signatures it cannot forge (wallet signatures made in doge-connector, signatures of the node key; never tokens of a node's own doge-identity). A node registry (manifest on Arweave, smart contract on DOGE OS) lists the nodes; reproducible builds, a start-up self-check and external conformance tests make deviations visible; hardware attestation is a later, optional tier. | No remote server can be proven to run given code by cryptography alone; a hub that skips the DOGE passport step can only isolate itself. Detail in `07-FEDERATION.md`. |

## 6. Main flows

Each flow is described in detail in the document named in the last column.

| Flow | Short description | Detail |
|---|---|---|
| Publish from the plugin | Provider saves an offering or generates slots → plugin pushes the change with its external id and record version to each connected hub → hub validates, stores, re-indexes. | REST, BRIDGE |
| Availability update | A booking on the site changes free places → plugin pushes a new availability summary. | REST, BRIDGE |
| Reconciliation | Periodically the plugin sends a manifest of its records, versions and hashes; the hub asks for what it missed and reports what is missing as drift, never deleting on its own (CANON C-05). | REST, BRIDGE |
| Publish through MCP | Agent with a delegated token creates or changes an offering of its provider → same ingest → moderation where required. | MCP |
| Publish from the hub form | Provider creates an offering without a site in the hub cabinet (`source = hub`, `booking_mode` = `external_link` or `none`). | DATA-MODEL, REST |
| Search and go to booking | Visitor searches → hub ranks offerings (vector + full text + filters) → offering card → "book" opens the provider site. | SEARCH, REST |
| Sign in with the DOGE passport | Person chooses "connect DOGE identity" → doge-identity issues a wallet challenge → doge-connector signs it → doge-identity verifies and returns identity and profile → hub creates or updates the local user, snapshot and roles. | AUTH |
| Booking on a provider site | Visitor books on the site and signs in with doge-identity (OAuth); onboarding through doge-connector if the person has no DOGE identity yet. | AUTH |

### 6.1 DOGE passport flow

```mermaid
flowchart TB
  S1["Identity created once<br/>onboarding at any place, e.g. booking on a provider site"]
  S2["Connect DOGE identity<br/>in a hub, a new web2 place"]
  S3["Same wallet signs the challenge<br/>doge-connector, challenge from doge-identity"]
  S4["Verified identity and portable profile<br/>doge-identity reads DOGE OS + Arweave"]
  S5["Local user and roles<br/>the hub stores a dated profile snapshot"]
  S1 --> S2 --> S3 --> S4 --> S5
```

### 6.2 Many hubs

```mermaid
flowchart LR
  subgraph SITES["Provider sites"]
    W1["site A<br/>eventify-me 2.0"]
    W2["site B<br/>eventify-me 2.0"]
  end
  subgraph HUBS["Hubs"]
    H1["hub 1<br/>operator X"]
    H2["hub 2<br/>operator Y"]
  end
  I1["doge-identity<br/>of hub 1"]
  I2["doge-identity<br/>of hub 2"]
  C["doge-connector<br/>DOGE passport"]
  W1 -->|site key for hub 1| H1
  W1 -->|site key for hub 2| H2
  W2 -->|site key for hub 1| H1
  H1 -->|validate tokens| I1
  H2 -->|validate tokens| I2
  I1 -->|wallet challenge| C
  I2 -->|wallet challenge| C
```

A site holds one site key per hub it publishes to. Each hub has its own local users; the same DOGE identity is recognised in every hub.

## 7. Requirements on other systems

Stated here as requirements; details are in AUTH and BRIDGE.

| System | The hub requires |
|---|---|
| doge-identity | OAuth / OIDC provider with discovery and asymmetric signing keys (JWKS), so hubs and Supabase can validate its tokens; the platform side of the wallet challenge for doge-connector; issue and revoke site keys and agent tokens; return identity, verification status and the portable profile to a hub; confirmations of important actions with a signed result, and back-channel logout. Full list: [05-AUTH.md](05-AUTH.md) §12. |
| doge-connector | Sign a doge-identity challenge for sign-in to a hub and for onboarding on provider sites (doge-identity listed in its platform catalog); signing of important actions inside MyDoge, from a computer through a QR code with a control code, like Smart-ID ([05-AUTH.md](05-AUTH.md) §7). |
| eventify-me 2.0 | Follow the canon; push changes and availability summaries; run reconciliation; keep one site key per hub; never send client data. |
| Portable profile process | A readable profile (reputation, taxonomy) for a DOGE identity, with a version or date. |

## 8. Open questions

1. ~~Which hub operator approves new operators and how a plugin discovers hubs.~~ Answered: a node registry with automatic listing on verifiable conditions and removal by the federation stewards on evidence (D-17, `07-FEDERATION.md`). A manual list in plugin settings stays possible.
2. ~~Whether offerings from the hub form need moderation like agent offerings.~~ Answered: moderation applies to `mcp` and `hub` sources (DATA-MODEL §9).
3. Hosting of the hub application (D-15 assumption).
4. Which node's doge-identity a provider site uses for booking when the site publishes to several hubs. **Assumption:** the provider chooses one of its hubs for this in the plugin.
