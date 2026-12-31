# 06 · Risk register

**Status:** Draft · **Updated:** 2026-12-31
**Sources:** decisions agreed on 2026-12-31 (§2); the risks named in [01-SYSTEM.md](01-SYSTEM.md), [SEARCH.md](02-data-model/SEARCH.md), [REST.md](03-contracts/REST.md), [MCP.md](03-contracts/MCP.md), [04-PLUGIN-HUB-BRIDGE.md](04-PLUGIN-HUB-BRIDGE.md), [05-AUTH.md](05-AUTH.md) and [07-FEDERATION.md](07-FEDERATION.md).

What can go wrong with a hub, how bad it would be, what is done about it, and what must be closed before real people use it.

## 1. Scope
- **Covered:** the hub, its link with the plugin, the federation, and the hub's dependence on doge-identity and doge-connector.
- **Not covered:** risks inside doge-identity, doge-connector, the plugin and the contracts project. Those projects keep their own registers.
- **Public and private:** this file is public. It names risks and measures. **An open vulnerability with the details of an attack is never written here**, nor in a public issue, a commit message or a pull request. It goes to a private list outside this repository and appears here, without details, once it is fixed. **Assumption:** the product owner names the place of that list before the pilot (OPS-08).

## 2. Decisions

| # | Decision |
|---|---|
| K-01 | Likelihood and damage are `low`, `medium` or `high`. No scores and no formulas. |
| K-02 | Every risk has one gate: **pilot** (closed before the pilot), **launch** (closed before the open launch) or **watch** (accepted and watched). |
| K-03 | A risk with **high damage is accepted only by an explicit decision of the product owner**, with its date (§6). |
| K-04 | Owners are roles, not names. |
| K-05 | **Passkeys are on in the pilot.** Before the open launch an independent party reviews the hub's sign-in code and its use of `wax_`. |
| K-06 | **Important actions are signed in doge-connector**, inside MyDoge or, from a computer, after scanning a QR code. No important action skips the wallet signature, not even in the pilot (05-AUTH.md §7). |
| K-07 | Scraping of public search is limited and watched, not prevented: the data is public. |
| K-08 | Every hub has a **monthly AI budget**. Without AI, search works with words and filters. **AI never publishes a doubtful case**: it waits for a person. |
| K-09 | **At most 24 hours of data lost, back within 8 hours**: a daily copy outside Supabase and a trial restore every quarter. |
| K-10 | Legal questions are written down here and answered by a lawyer before the open launch (§5). |
| K-11 | The register is reviewed before every release, after every incident, and at least every quarter. |

**Status of a risk:** `open` – the measure is still to be worked out; `designed` – the measure is written in the documents, the code does not exist yet; `done` – built and tested; `accepted` – taken knowingly. A gate is passed when each of its risks is `done`. The hub has no code yet, so nothing is `done`.

**Owners:** product owner, hub developer, hub operator, stewards, and the teams of the plugin, doge-identity, doge-connector and contracts.

## 3. Register

L = likelihood, D = damage.

### 3.1 Security

| Id | Risk | L | D | Measure | Owner | Gate | Status |
|---|---|---|---|---|---|---|---|
| SEC-01 | A mistake in passkey sign-in lets a stranger in; `wax_` has had no independent security review | low | high | version pinned, wrapped in the hub's own module; important actions still need the wallet; independent review (K-05) | hub developer | launch | open |
| SEC-02 | Registration opens without the passport through a wrong Supabase setting | medium | high | sign-up closed; self-check at start and every hour; outside tests T-1 and T-2 (05-AUTH.md §11, 07-FEDERATION.md §6.2) | hub developer | pilot | designed |
| SEC-03 | A stolen session acts for a person | medium | high | encrypted `HttpOnly` cookie, revocable sessions, wallet confirmation of important actions (05-AUTH.md §6, §7) | hub developer | pilot | designed |
| SEC-04 | A person is tricked into signing somebody else's request, for example through a copied QR code | medium | high | the signed text names the hub, the action and its details; control code; one-time request of 2 minutes; the result goes only to the browser that started it; what remains is attention (05-AUTH.md §7) | hub developer, doge-identity, doge-connector | pilot | designed |
| SEC-05 | The database is read past the application | low | high | row level security on every table without policies, no rights for `anon` and `authenticated`, no key in the browser | hub developer | pilot | designed |
| SEC-06 | Server secrets leak: service key, database password, node key, AI keys | medium | high | only in the host's secret store; secret scan before each commit; rotation procedure tried once before the pilot | hub operator | pilot | open |
| SEC-07 | A plugin key is stolen from a provider's site and writes false offerings | medium | medium | key pair, 15-minute tokens for one hub, rotation, revocation at once (04-PLUGIN-HUB-BRIDGE.md §4) | plugin | pilot | designed |
| SEC-08 | Someone connects a site or claims an organisation that is not theirs | medium | medium | domain proof, passport and role, wallet confirmation (04-PLUGIN-HUB-BRIDGE.md §3) | hub developer | pilot | designed |
| SEC-09 | Provider text carries script into the page of a visitor | medium | high | text escaped, allowed markup only, strict content security policy | hub developer | pilot | open |
| SEC-10 | Images hide malware, huge sizes or personal metadata | medium | medium | type and size checked, image re-encoded, metadata removed (DATA-MODEL.md §6) | hub developer | pilot | designed |
| SEC-11 | The hub is made to call internal addresses | low | high | only two kinds of outgoing calls to foreign addresses besides media: the challenge file and checked nodes; public addresses only, no redirects, time and size limits, the same rules for media (04 §3, 07 §7.3) | hub developer | pilot | designed |
| SEC-12 | Instructions hidden in an offering steer the hub's AI or a visitor's agent | high | medium | content is data; AI output must fit a schema; AI has no tools and no rights; provider text only in data fields for agents (MCP.md §8) | hub developer | pilot | designed |
| SEC-13 | Mass copying of public search | high | low | 30 requests per minute per IP, limited depth of results, alert on spikes (K-07) | hub operator | watch | accepted |
| SEC-14 | Flooding makes the hub slow or unavailable | medium | medium | rate limits and quotas (REST.md §12, MCP.md §7), protection in front of the host | hub operator | launch | open |
| SEC-15 | A harmful change arrives in a library or in the build | low | high | locked versions, automated vulnerability check, reproducible build, signed list of releases (07-FEDERATION.md §6.1) | hub developer | launch | designed |
| SEC-16 | Someone takes over the e-mail or social account behind a person's Social Wallet and with it the DOGE identity | medium | high | two-factor protection asked for at registration (05-AUTH.md §7.2); a person can report it and the hub closes sessions, site keys and agents | hub developer, product owner | pilot | open |

### 3.2 Drift between plugin and hub

| Id | Risk | L | D | Measure | Owner | Gate | Status |
|---|---|---|---|---|---|---|---|
| DRIFT-01 | A write is lost, applied twice or arrives in the wrong order | high | medium | idempotency key, `record_version`, queue, pending documents (04 §5, §6) | hub developer, plugin | pilot | designed |
| DRIFT-02 | A visitor sees a cancelled event or a wrong price or time | medium | high | daily manifests, drift reports, hiding after two reports (04 §7); report button on the card | hub developer, plugin | pilot | designed |
| DRIFT-03 | Plugin and hub understand the canon differently: two languages, two implementations | medium | medium | shared schemas and examples run in both projects; sandbox connection (04 §11) | hub developer, plugin | pilot | designed |
| DRIFT-04 | Old plugins stay in use after a contract change | high | medium | `contract_notice`, sunset date, `426` (04 §10) | plugin | launch | designed |

### 3.3 Dependencies

| Id | Risk | L | D | Measure | Owner | Gate | Status |
|---|---|---|---|---|---|---|---|
| DEP-01 | doge-identity does not yet provide what the hub needs: OpenID Connect, wallet sign-in, keys of sites, confirmations | high | high | requirements I-1…I-9 (05-AUTH.md §12); the pilot starts when the part listed in §4 works | doge-identity | pilot | open |
| DEP-02 | Signing inside MyDoge is not built yet: SDK, listing of the page, iPhone and Android | high | high | REQ-05 of doge-connector; direct contact with the MyDoge team; until then the flow is tested with MetaMask on a computer | doge-connector | pilot | open |
| DEP-03 | doge-connector lists its platforms by hand and so decides who may run a hub | high | medium | hubs taken from the registry (05-AUTH.md C-4); by hand only for the pilot | doge-connector | launch | open |
| DEP-04 | Anubis MCP is young: missing features, breaking changes | medium | medium | version pinned, own wrapper; REST does not depend on it | hub developer | pilot | designed |
| DEP-05 | The AI provider fails, changes a model or raises prices | high | medium | adapters; budget and fallback (K-08, SEARCH.md §5) | hub operator | pilot | designed |
| DEP-06 | Supabase or the application host is down | medium | medium | recovery outside Supabase within 8 hours (K-09); providers' sites keep taking bookings | hub operator | pilot | designed |
| DEP-07 | DogeOS or Arweave cannot be reached, or the network changes before its mainnet | medium | medium | one hub works without them; statuses kept 24 hours, then only federated search stops (07-FEDERATION.md §5.4) | hub operator | launch | designed |
| DEP-08 | MyDoge changes its rules, delists doge-connector or stops | low | high | a second way with MetaMask; MyDoge offers a recovery phrase for both wallets, so the address can be taken to another wallet: to be tested | product owner, doge-connector | launch | open |

### 3.4 Federation

| Id | Risk | L | D | Measure | Owner | Gate | Status |
|---|---|---|---|---|---|---|---|
| FED-01 | Two of the first three stewards agree to misuse their power | low | high | published reasons, 14 days of notice for revocation and upgrades, operators can leave; five stewards later (07-FEDERATION.md §9) | stewards | watch | accepted |
| FED-02 | A hub runs changed code and lies about it | medium | medium | signatures at the boundary, outside tests, exclusion; it cannot be ruled out (07-FEDERATION.md §3) | stewards | watch | accepted |
| FED-03 | A hub invents a provider with a new wallet | medium | medium | the mark shows the wallet address and says only who signed; the statement repeated on the provider's site is a proposal (07-FEDERATION.md §13) | stewards | launch | open |
| FED-04 | There are no three people to be stewards and attesters | medium | medium | without them no hub is listed; one hub still works alone | product owner | launch | open |
| FED-05 | A mistake in the registry contract lets someone take over or block it | low | high | independent audit before mainnet, notice before upgrades, keys of stewards on separate devices | contracts | launch | open |
| FED-06 | The node key or the operator's wallet is lost | medium | medium | withdraw and register again (07-FEDERATION.md §4.4); a lost operator wallet leaves a node nobody can update, it becomes `stale` within 30 days | hub operator | launch | designed |

### 3.5 Content and operation

| Id | Risk | L | D | Measure | Owner | Gate | Status |
|---|---|---|---|---|---|---|---|
| OPS-01 | Illegal, dangerous or fraudulent offerings appear | medium | high | node policy, AI check before showing for `mcp` and `hub`, doubtful cases to a person, reports from visitors, a site can be suspended (DATA-MODEL.md §9) | hub operator | pilot | designed |
| OPS-02 | The AI rejects honest providers or lets harm through | high | medium | reasons shown, appeal to a person, monthly sample of decisions checked by a person | hub operator | pilot | open |
| OPS-03 | AI costs run away | medium | medium | monthly budget with a warning at 80 % (K-08), quotas per agent | hub operator | pilot | designed |
| OPS-04 | Data is lost by a mistake or a failure | low | high | daily encrypted copy outside Supabase, quarterly trial restore (K-09, §4.2) | hub operator | pilot | designed |
| OPS-05 | A restore brings back people who deleted their account | medium | medium | the list of deletions is kept apart from the copies and applied again after every restore (§4.2) | hub developer | pilot | designed |
| OPS-06 | Nobody notices a failure | medium | medium | outside check of `/meta`, alerts for queue length, failed jobs, drift, budget and self-check | hub operator | pilot | open |
| OPS-07 | A person loses the wallet and with it the account | medium | high | clear words at registration: set up recovery in MyDoge (05-AUTH.md §7.2); a provider's organisation has at least two members where possible | product owner | watch | accepted |
| OPS-08 | A found vulnerability has nowhere to be reported in private | medium | medium | private list and a reporting address, `SECURITY.md` in this repository | product owner | pilot | open |
| OPS-09 | The knowledge of the system sits with one person | high | medium | documents in this repository; installation tried by a second person | product owner | launch | open |

### 3.6 Law and personal data

| Id | Risk | L | D | Measure | Owner | Gate | Status |
|---|---|---|---|---|---|---|---|
| LAW-01 | A provider statement publishes a wallet address and links organisations across hubs | medium | medium | voluntary, clear notice before signing (07-FEDERATION.md §8); question 1 in §5 | product owner | launch | open |
| LAW-02 | Personal data on Arweave or DogeOS cannot be deleted | medium | high | nothing about visitors or participants goes there; reports and evidence are cleaned first; question 2 | product owner | launch | open |
| LAW-03 | A request for deletion or a copy of the data is not answered fully | medium | medium | account deletion (05-AUTH.md §10), retention table (HUB-SCHEMA.md §7.4); question 3 | hub operator | launch | designed |
| LAW-04 | Duties of a public platform are missed: notices, complaints, who is behind an offering | medium | medium | reports, reasons and appeals exist; question 4 | product owner | launch | open |
| LAW-05 | Data goes to AI providers outside the EU | high | medium | personal data masked, privacy notice names the provider, an open model is possible (SEARCH.md §11); question 5 | hub operator | launch | designed |
| LAW-06 | The Tallinn demo shows entries of providers who did not ask for it | medium | medium | facts, a short own summary and a link; removal on request; question 6, answered **before the demo** (SEARCH.md §10) | product owner | pilot | open |
| LAW-07 | A hub operator collects e-mail, phone or eID data without need or protection | medium | medium | off by default, stays in doge-identity of the node, operator answers for it (05-AUTH.md §7.3); question 7 | hub operator | launch | designed |

## 4. What the gates need

### 4.1 Gates

| Gate | Risks |
|---|---|
| **pilot** | SEC-02, SEC-03, SEC-04, SEC-05, SEC-06, SEC-07, SEC-08, SEC-09, SEC-10, SEC-11, SEC-12, SEC-16, DRIFT-01, DRIFT-02, DRIFT-03, DEP-01, DEP-02, DEP-04, DEP-05, DEP-06, OPS-01, OPS-02, OPS-03, OPS-04, OPS-05, OPS-06, OPS-08, LAW-06 |
| **launch** | SEC-01, SEC-14, SEC-15, DRIFT-04, DEP-03, DEP-07, DEP-08, FED-03, FED-04, FED-05, FED-06, OPS-09, LAW-01, LAW-02, LAW-03, LAW-04, LAW-05, LAW-07 |
| **watch** | SEC-13, FED-01, FED-02, OPS-07 |

**The pilot** is one hub, with invited providers, outside the federation. From doge-identity it needs I-1, I-2, I-3, I-5 and I-6 (05-AUTH.md §12); agents (I-7) and logout (I-8) may follow later, and until then agents only read.

### 4.2 Copies and recovery
- **Every day** an Oban job starts a copy of the database and of stored media, encrypted, to storage of another company than the database host. The schemas `search` and `oban` are left out: search is rebuilt.
- Copies are kept for 30 days. The key to open them is kept apart from them, together with the node key and the list of deletions.
- **After a restore:** apply the deletions again, run `util.purge_expired()`, rebuild search, and ask every plugin for a full reconciliation. Offerings from sites come back from the sites; those made in the hub or through MCP exist only in the hub and are what the copy is for.
- **Every quarter** a copy is restored into an empty project. Time and gaps are written down; above 8 hours or 24 hours of loss OPS-04 is `open` again.

### 4.3 AI budget
- The operator sets a monthly amount. At 80 % the operator is warned.
- At 100 % AI stops until the next month or a higher amount. Queries are parsed by rules and answered with words and filters; new texts wait for their embeddings; decisions wait for a person instead of being made without a check.

## 5. Questions for a lawyer

These are questions, not legal conclusions.

1. Is a voluntary statement with a public wallet address a valid consent, and what happens when the provider withdraws it?
2. May an operator's name and wallet address, attesters' reports and stewards' reasons be stored on Arweave, which cannot delete?
3. Who is the controller for each kind of data: hub operator, provider, DOGEstonia? Are the periods in the retention table right?
4. Which duties of an online platform apply to a hub that shows offerings but takes no bookings or payments?
5. What is needed to send texts and search queries to AI providers outside the EU?
6. May the demo collect and show facts from public websites of providers, and in what form?
7. When a hub operator switches on checks of e-mail, phone or eID: what must they do, and does DOGEstonia share the responsibility for the software? Is a wallet address or a `sub` personal data when the e-mail is only with MyDoge?

## 6. Accepted risks

| Id | Damage | Accepted | Watched by |
|---|---|---|---|
| SEC-13 | low | 2026-12-31 (K-07) | traffic per IP and network, every month |
| FED-01 | high | 2026-12-24, with the start of three stewards (F-11) | every steward decision; ends with five stewards |
| FED-02 | medium | 2026-12-23, with the four trust layers | outside tests every month |
| OPS-07 | high | 2026-12-21, no e-mail and recovery only by DOGE signature (A-02) | number of people who report a lost wallet |

## 7. Working with the register
- A new risk gets the next free number of its group. Numbers are never reused; a closed risk stays with the status `done`.
- **Before a release** the developer and the operator go through the risks of the gate. **After an incident** the risk is added or corrected within a week, with what was learned and without details that would help an attacker. **Every quarter** the product owner reviews the whole register.
- Moving a risk to a later gate, or accepting it, is a decision with a date in §6.

## 8. Changes to other documents
- **05-AUTH.md:** §7, confirmations from a computer and inside MyDoge.
- **SEARCH.md:** the monthly AI budget and what happens without AI.
- **REST.md:** one search goes at most 200 results deep.
- **00-INDEX.md:** the groups `DEP`, `FED`, `OPS` and `LAW` next to `DRIFT` and `SEC`.
