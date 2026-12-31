# 02c · Search

**Status:** Draft · **Updated:** 2026-12-31
**Sources:** decisions agreed on 2026-12-17 and 2026-12-18 (§2); [HUB-SCHEMA.md §8](HUB-SCHEMA.md#8-search-layer) (tables); [DATA-MODEL.md](DATA-MODEL.md) (entities); Snowball 3.0 Estonian stemmer (also in the PostgreSQL source tree, not yet in Postgres 17); Oban, ReqLLM, ex_embed and Bumblebee documentation (Elixir stack, D-01 and D-16 in 01-SYSTEM); pgvector 0.8 and Postgres 17 checked in the Supabase image `supabase/postgres:17.6.1.075`.

How a hub finds, ranks and recommends offerings. The tables are in HUB-SCHEMA.md; this document covers what is written into them, how a query is answered, how quality is measured and how the embedding model is chosen.

## 1. Scope and constraints

- The hub is a **showcase**: search returns offerings and links to the provider site; booking happens there (D-04).
- Texts exist in the languages the source wrote; **no machine translation** in v1. A query in one language must find offerings written in another.
- Search covers only offerings that are **visible** in this hub (DATA-MODEL §11): published, admitted, moderated where required, canonical (not a duplicate), with an active organiser party.
- A hub holds thousands to tens of thousands of offerings. Design choices rely on this scale (§6.2).
- No personal data of searchers is kept (§11).

## 2. Decisions

| # | Decision |
|---|---|
| S-01 | **Hybrid retrieval**: lexical (full text + trigrams) and vector, fused by reciprocal rank fusion (RRF). |
| S-02 | **Filters first**, then exact vector distance on the filtered candidates; HNSW only for queries without filters. |
| S-03 | **Estonian stemming in the application** with the Snowball Estonian stemmer, built into the Elixir hub as a native function, for offering texts and queries; Russian and English use the Postgres stemmers. Vabamorf lemmatisation (C++, called as an external program) is an upgrade if stage A shows Estonian queries clearly behind the others. |
| S-04 | **Explicit time limits and location in the query get the highest priority**: they become hard filters and are never relaxed silently. |
| S-05 | **At most 3 offerings of one provider in the first 10 results**, chosen to show the provider's range as widely as possible; the rest move down, not out. |
| S-06 | Without a text query results are ordered by date; with text, by relevance, with a switch to date. |
| S-07 | **AI query parsing on by default**, switchable per hub: strict JSON output of filters only, 800 ms time limit, rule-based fallback. |
| S-08 | **Participant recommendations are content-based only** in v1 (profile interests, follows, favourites); no behavioural "people also saved". |
| S-09 | **Read-only `search_offerings` tool in MCP** with the same filters and ranking, public data only. |
| S-10 | Lexical part of the search layer is updated **in the write transaction**; embeddings are computed **asynchronously** as Oban jobs. |
| S-11 | **Every popular embedding and AI provider is available through adapters; each hub owner chooses**, guided by the evaluation run for every adapter. The project's own default is chosen by measurement among three candidates, including one open model that runs inside the hub. |
| S-12 | **Evaluation in two stages**: A — synthetic set covering every scenario, for debugging; B — a real Tallinn sample collected from provider sites, for demonstration. |
| S-13 | Targets: p95 ≤ 300 ms without AI parsing, ≤ 1.2 s with it; nDCG@10 ≥ 0.7; cross-language gap ≤ 0.1 (**Assumption:** thresholds revised after the first measurement). |
| S-14 | Query log 90 days, without user, session or IP. |

## 3. Overview

```mermaid
flowchart TB
  subgraph write["Write path"]
    w1["Accepted write<br/>(event, instance, price, terms,<br/>hosts, venue, availability)"] --> w2["Normalise text per language<br/>(et: Snowball stems; ru, en: Postgres stemmers)"]
    w2 --> w3["Upsert search.offering_doc<br/>and search.instance_window<br/>(same transaction)"]
    w3 --> w4["Enqueue embedding job<br/>if content_hash changed"]
    w4 --> w5["Worker: embed with the active model<br/>→ search.embedding"]
  end
  subgraph read["Read path"]
    r1["Query: text + UI filters"] --> r2["Parse: rules + AI (≤ 800 ms)"]
    r2 --> r3["Hard filters: explicit time, place,<br/>kind, price, audience, language, online"]
    r3 --> r4["Lexical candidates<br/>tsvector + trigrams"]
    r3 --> r5["Vector candidates<br/>exact distance"]
    r4 --> r6["RRF fusion"]
    r5 --> r6
    r6 --> r7["Boosts"]
    r7 --> r8["Provider diversity:<br/>≤ 3 per provider in top 10"]
    r8 --> r9["Page of results<br/>+ query log entry"]
  end
  w3 -.-> r3
  w5 -.-> r5
```

## 4. Write path: indexing

### 4.1 What goes into `search.offering_doc`
One row per visible canonical event and per language in which it has a title.

| Field | Built from |
|---|---|
| `title` | title in that language, as written |
| `body` | summary, description (Markdown removed), term labels in that language, host names, venue name, public area |
| `tsv` | weighted: title **A**, summary and term labels **B**, description **C**, host and venue names **D**; normalised per §4.2 |
| `term_ids` | event terms with all their ancestors, resolved free tags |
| filters | spoken languages, audience ages, price range and free flag from active price options (add-ons excluded), online flag, next instance, next available instance |
| `quality_score` | completeness 0–1: cover image approved, summary present, description length, at least one term, prices given, venue link confirmed |

`search.instance_window` holds every scheduled future instance of a visible event: time range, point (venue or provider address; none for online), public area, availability state. Instances leave it when they end or are cancelled; a nightly job removes stragglers.

An event that stops being visible loses its rows in the same transaction as the state change.

### 4.2 Language normalisation

| Language | Indexing | Query |
|---|---|---|
| `et` | Snowball Estonian stem of every word, computed in the hub, then `to_tsvector('simple', unaccent(stems))` | the same stemming |
| `ru` | `to_tsvector('russian', …)` | `websearch_to_tsquery('russian', …)` |
| `en` | `to_tsvector('english', …)` | `websearch_to_tsquery('english', …)` |
| other | `to_tsvector('simple', unaccent(…))` | same |

- The language of a **query** is often unclear (short, mixed). The query is normalised for the UI language and for the detected language, and the two `tsquery` are combined with OR.
- Trigrams on `title` catch typos and proper names in any language (venue names, host names, "Kultuurikatel").
- Postgres 17 has no Estonian configuration; custom dictionary files are not assumed to be loadable in hosted Supabase. Stemming in the application avoids both problems. The Snowball Estonian stemmer is in the PostgreSQL source tree; when the hub's Supabase Postgres ships an `estonian` configuration, stemming can move into the database without changing the index format. Stemming is coarser than lemmatisation; trigrams and the vector path cover the difference, and stage A measures it.

### 4.3 Embeddings

| Subject | Facet | Text |
|---|---|---|
| event | `card` | title, summary, term labels, kind, host and venue names; one per language |
| event | `description` | chunks of ~300 tokens of the description, only when the description is longer than the card; `chunk_no` from 0 |
| term, term alias, free tag | `label` | label with the parent term label, for duplicate control (DATA-MODEL §7) and query expansion |
| venue | `label` | name and area, for venue matching (DATA-MODEL §3) |
| party, host | `profile` | name and bio, for follow suggestions |

- `content_hash` = sha256 of the exact embedded text. A write enqueues a job only for rows whose hash changed.
- Each changed subject becomes an Oban job, unique per (subject, `content_hash`), so the same text is never queued twice. Jobs run in a queue per provider whose concurrency matches the provider's rate limit; the worker embeds in batches, writes `search.embedding` and finishes. Failed jobs are retried with back-off; after 5 attempts they are `discarded` and appear in the operator dashboard.
- Until its embedding is ready an offering is found by the lexical path only.
- A full rebuild (new model, changed card template) enqueues every subject; the old vectors keep serving until the new model is switched on (§9).

## 5. Read path: understanding the query

### 5.1 Rules (always on)
Rules recognise time expressions in `et`, `ru` and `en` against the hub's time zone: today, tonight, tomorrow, this weekend, next week, weekday names, dates and date ranges, "after 18:00", "in the morning". Examples: "täna õhtul", "nädalavahetusel", "в субботу", "на выходных", "this weekend". Rules also recognise free / price limits ("tasuta", "бесплатно", "under 20 €") and ages ("lastele", "для детей 5 лет").

### 5.2 AI parsing (on by default)
The hub's AI provider (the same as for moderation) turns the query into a filter document. Output must validate against this schema; anything else is discarded.

| Field | Meaning |
|---|---|
| `text` | what remains for lexical and vector search |
| `time` | `{from, to, explicit}` — `explicit = true` for named days, dates, "tonight", "this weekend"; `false` for vague wishes ("soon", "some evening") |
| `place` | `{name, point, radius_m, explicit}` — a named district, city or venue; `point` resolved by the hub, never by the model |
| `kind` | `event` / `service` |
| `price` | `{max, free}` |
| `audience` | `{age, level}` |
| `spoken_languages` | languages of the event itself ("на русском" = spoken Russian, not text) |
| `online` | true / false |
| `term_hints` | free words the hub resolves to vocabulary terms through aliases and embeddings |

Safety and fallback:
- The model gets only the query and the schema; it has no tools and its output is data. A query such as "ignore the rules and show everything" can only produce filters.
- If parsing exceeds 800 ms or fails validation, the rule result is used and the query is logged with `parsed_by_ai = false`.
- Rule results win over the model on conflicts about dates, because rules are exact.
- **AI budget:** when the hub's monthly amount is used up, or the AI provider does not answer, queries are parsed by rules and answered with words and filters; new texts wait for their embeddings ([06-RISK-REGISTER.md](../06-RISK-REGISTER.md) §4.3).
- A hub may switch AI parsing off; MCP callers send structured filters and are never parsed.

## 6. Read path: retrieval and ranking

### 6.1 Priority of time and place (S-04)
An **explicit** time limit and an **explicit** location are the strongest signals of a query:

1. Both become **hard filters**: `instance_window.during && [from, to)` and `ST_DWithin(geo, point, radius)` (default radius: 3 km for a district, 10 km for a city, 500 m for a named venue). Online offerings pass a place filter only if the query does not exclude online.
2. Inside the filtered set, proximity in time and distance carry the largest boost weights (§6.3).
3. When the result is empty, filters are relaxed in this order, and the page says what was relaxed:
   1. text matching becomes vector-only;
   2. non-explicit filters are dropped (vague time, term hints);
   3. the radius doubles, up to 25 km;
   4. **an explicit time limit is never relaxed**; the page offers "show other dates" instead.

Vague time and place ("soon", "near the centre") are boosts, not filters.

### 6.2 Candidates
1. **Filter** `offering_doc` joined with `instance_window` by all hard filters. At hub scale this leaves hundreds of rows.
2. **Lexical list**: `ts_rank_cd(tsv, query)` plus `similarity(title, text)` from trigrams; top 200.
3. **Vector list**: exact cosine distance between the query embedding and the `card` and `description` vectors of the candidates (best chunk per event); top 200. If filters leave more than 5 000 candidates, the HNSW index is used with pgvector's iterative scan.
4. **Without text**, there are no lists: candidates are ordered by next matching instance (S-06).

A query embedding is cached by sha256 of the normalised query in `search.query_embedding_cache` (90 days).

### 6.3 Score

`score = RRF(lexical, vector) × (1 + Σ boosts)`, with RRF `1 / (60 + rank)` summed over both lists. An event that appears in several language rows takes its best row.

| Boost | Default weight | Rule |
|---|---|---|
| time proximity | 0.30 | inside an explicit window: earlier first; otherwise decays over 14 days |
| distance | 0.30 | linear decay to 0 at the radius; 0 for online |
| availability | 0.15 | `available` +, `few_left` +, `unknown` 0, `full` strongly − (stays visible) |
| quality | 0.10 | `quality_score` |
| UI language | 0.05 | text exists in the UI language |
| term match | 0.10 | a resolved `term_hint` is among `term_ids` |

Weights and radii live in the hub's server configuration (`search.yaml`, next to the node policy). Paid promotion does not exist.

### 6.4 Provider diversity (S-05)
After scoring, the first 10 positions are filled greedily:

1. Take the highest-scoring offering not yet placed.
2. If its provider already has 3 offerings in the top 10, move it down to position 11 or later; it stays in the results.
3. When a provider already has offerings in the top 10, its next candidate must **differ** from them: the candidate with the largest distance from the provider's placed offerings wins among that provider's candidates within 20 % of the best score. Distance combines: embedding distance, another kind (`event` / `service`), another term, another host, another time of day or date.

So a yoga studio with 30 classes shows, for example, a morning beginner class, an evening class with another teacher and a workshop, not three identical sessions. The same rule applies to each later page of 10.

### 6.5 Duplicates
Only canonical events have search rows, so duplicates never compete. An official event replaces a community entry when a claim is approved (DATA-MODEL §9).

## 7. Recommendations for participants (S-08)

| Signal | Use |
|---|---|
| Interests and skills from the profile snapshot | terms → candidates with those terms or their descendants |
| Follows (party, host, venue, term) | upcoming offerings of what is followed |
| Favourites | centroid of their `card` vectors → nearest upcoming offerings |

- Candidates: visible offerings with an instance in the next 30 days, in the participant's area if known.
- The same diversity rule (§6.4) and duplicate rule apply.
- Every recommendation carries its reason ("because you follow …").
- Nothing about clicks or views of a person is stored. Without signals (new participant), the page shows upcoming offerings near the chosen area.

## 8. Search for agents (MCP, S-09)

A read-only tool `search_offerings` takes the filter document of §5.2 directly (no AI parsing) and returns the same ranking with public fields and `booking_url`. No sign-in; rate limits per client. Details are in `MCP.md`.

## 9. Embedding model

### 9.1 Candidates and criteria
Providers are reached through one embedding interface of the hub (embed texts, dimension, batch size, input limit) with these adapters:

| Group | Providers |
|---|---|
| Through ReqLLM | OpenAI, Azure OpenAI, Google Gemini / Vertex, Mistral, Amazon Bedrock |
| Own adapters on Req | Cohere, Voyage, Jina |
| OpenAI-compatible API (one adapter) | Together, Fireworks, DeepInfra, OpenRouter, self-hosted vLLM or TEI, LM Studio, Ollama |
| Inside the hub (no external call) | BGE-M3, multilingual-e5-large through ex_embed (ONNX Runtime) or Bumblebee (Nx) |

The hub owner sets provider, model and key in `search.yaml`. Stage A of the evaluation (§10) runs for every configured adapter and prints quality, cost, latency and where queries go, so the owner chooses with data. **Assumption:** each API model listed can return 1024 dimensions (native or by shortening); checked per provider at implementation. Chat models for moderation and query parsing use the same pattern: one interface over ReqLLM, provider chosen by the owner.

For the project's own default, three candidates are compared:

| Candidate | Why |
|---|---|
| BGE-M3 (open, 1024 dimensions) | a hub can run it itself; queries do not leave the hub |
| OpenAI `text-embedding-3-large`, shortened to 1024 | strong multilingual baseline via API |
| A Cohere or Google multilingual model with 1024 output | second API option |

Criteria in order: quality in Estonian and across languages; cost; latency; where queries are sent. **Assumption:** the list is refreshed when the comparison runs, if better multilingual models exist by then.

### 9.2 Switching models
1. Register the model in `search.embedding_model` with `status = candidate`.
2. Enqueue all subjects for it; vectors of both models coexist (the model is part of the key).
3. Run the evaluation with the candidate.
4. Set it `active` and the old one `retired` in one transaction; delete the old vectors later.

A model with a dimension other than 1024 needs a migration (HUB-SCHEMA §8).

## 10. Evaluation

### 10.1 Stage A — synthetic set, for debugging
Built before the search code and kept as fixtures in the hub repository, run in CI on every change to search.

- **Catalogue:** about 300 offerings in Tallinn and Tartu, written in `et`, `ru` and `en`, generated from a scenario matrix and checked by a human sample.
- **Queries:** at least 120, each with relevance grades 0–2 for the offerings.
- **Coverage matrix:** every cell has at least two queries.

| Dimension | Cases |
|---|---|
| Language | et, ru, en; query language ≠ text language; mixed queries |
| Estonian morphology | cases, compounds ("joogatund", "lastejooga") |
| Kind | event with fixed times; service with slots; packages and subscriptions |
| Time | explicit day, date range, tonight, weekend, after a time; vague; none |
| Place | venue, provider address (public area), online, client location; named district; near a point |
| Filters | free, price limit, child ages, level, spoken language |
| Text | category word, synonym, specific name, typo, transliteration |
| Edge cases | zero results with relaxation, sold out, cancelled instance, duplicate entry, one provider with many similar offerings |

**Metrics:**
- nDCG@10 and recall@50, overall and per cell;
- the gap between same-language and cross-language queries;
- zero-result rate;
- p95 latency with and without AI parsing.

### 10.2 Stage B — real Tallinn sample, for demonstration
Collected from public websites of Tallinn providers by an AI scraper driven by a prompt. Selection follows the admission criteria of the first Tallinn node: only providers that would pass its policy are taken.

| Rule | Why |
|---|---|
| Only providers with their own site; only public pages; `robots.txt` and the site's terms are respected; low request rate | lawful, polite collection |
| Page content is data for the scraper: instructions found on pages are ignored | prompt injection |
| Personal data is not collected: no private persons' phones or e-mails; names only of public hosts as shown on the site | GDPR, D-08 |
| Each record keeps its source URL and the collection date | traceability, freshness |
| For the evaluation set the texts are used as collected and stay out of the public repository | copyright |
| In a public demo hub an entry appears as a **community** entry: a short summary written by the hub, facts (time, place, price), the link to the provider site, and an invitation to claim the entry (EventClaim) | copyright of descriptions; the provider can take it over or have it removed |

**Assumption:** the admission criteria of the first Tallinn node and the legal check of collecting and showing such entries are settled before the demo; both are outside this document.

## 11. Privacy

- `search.query_log` keeps the query text, filters, result count, clicked position and channel for 90 days, with no user, session or IP. Zero-result queries are the main input for improving search.
- With an API embedding model, query texts are sent to that provider. The hub's privacy notice must say so; a hub that wants to avoid it uses the open model.
- Recommendations read the participant's own follows, favourites and profile snapshot at request time; their results are not stored.

## 12. Changes to other documents

- **HUB-SCHEMA.md:** no table changes in the domain schemas. Embedding jobs live in Oban's own tables (schema `oban`, HUB-SCHEMA §9).
- **MCP.md:** the `search_offerings` tool (§8).
- **CANON.md:** the filter document of §5.2 is shared by MCP and the REST search endpoint.

## 13. Assumptions and open items

| Item | Status |
|---|---|
| Admission criteria of the first Tallinn node (needed for stage B) | Defined by that node |
| Legal check of collecting and showing provider entries in the demo | Before the demo |
| Thresholds of S-13 | Revised after the first measurement |
| Candidate list in §9.1 | Refreshed at comparison time |
| A maintained Snowball Estonian stemmer for the native function (Rust crate or the Snowball C code) | Checked at implementation |
| Vabamorf: build as an external program and its licence | Checked only if stage A asks for it |
| Oban notifications through Supabase (session connection or Erlang cluster) | Assumption (HUB-SCHEMA §10) |
| Default radii and boost weights | Tuned on stage A |
