# 05 · Authentication and authorisation

**Status:** Draft · **Updated:** 2026-12-31
**Sources:** decisions agreed on 2026-12-21, 2026-12-24 and 2026-12-31 (§2); REQ-05 of doge-connector (DogeOS SDK and MyDoge); public help pages and documentation of MyDoge and DogeOS, read on 2026-12-31; [01-SYSTEM.md](01-SYSTEM.md) (D-11, D-12, D-17, the DOGE passport flow); [REST.md](03-contracts/REST.md), [MCP.md](03-contracts/MCP.md), [04-PLUGIN-HUB-BRIDGE.md](04-PLUGIN-HUB-BRIDGE.md) (who uses which token); [HUB-SCHEMA.md](02-data-model/HUB-SCHEMA.md) (tables); RFC 9396 (authorization details), RFC 7523 (`private_key_jwt`), WebAuthn Level 3 (passkeys), OpenID Connect Back-Channel Logout.

How people, sites and agents prove who they are to a hub, and what each may do. A person's profile in a hub is bound to their DOGE identity (wallet) and to nothing else: no e-mail, no password, no sign-in through a large platform.

**Two levels.** The **DOGE passport** belongs to the federation: the person's wallet signs in **doge-connector**, and anyone can check the signature. **doge-identity** belongs to the node: the operator runs it next to the hub, it checks that signature and turns it into a `sub`, sessions and tokens that are valid in this node only.

## 1. Scope

| In this document | Elsewhere |
|---|---|
| Registration through the DOGE passport; sign-in with a passkey or DOGE; recovery | The wallet challenge itself: doge-identity and doge-connector |
| Sessions; DOGEstonia confirmations of important actions | Endpoints: `REST.md`; tools: `MCP.md` |
| Tokens of sites and agents and how the hub checks them | Site connection flow: `04-PLUGIN-HUB-BRIDGE.md` |
| Roles of the hub and of parties | Moderation: DATA-MODEL §9 |
| The start-up self-check; requirements on doge-identity and doge-connector | Trust between hubs, registry, conformance: `07-FEDERATION.md` |

## 2. Decisions

| # | Decision |
|---|---|
| A-01 | **The DOGE passport is the only way in.** Supabase Auth holds the hub's users, but sign-up is closed and every method (e-mail, phone, password, external providers) is off. The hub creates a user through the admin API only after it has checked a doge-identity token. |
| A-02 | **Sign-in with a passkey or with DOGE**; **no e-mail**. **Recovery only with a DOGE signature**: signing in with DOGE always works and lets the person add a new passkey. The profile is bound to the DOGE identity. |
| A-03 | **Important actions need a DOGEstonia confirmation**, like Smart-ID: doge-connector shows the hub and the action, the person signs with the wallet, doge-identity returns a signed result. From a computer the person scans a QR code and compares a 4-digit code. Valid 10 minutes for actions of the same kind in the same session. |
| A-04 | **Minimal identity**: a pairwise `sub` per hub, verification level, time of the wallet signature; name and profile only with the person's consent. |
| A-05 | **Phoenix session** in an encrypted `HttpOnly`, `Secure`, `SameSite=Lax` cookie, backed by a revocable server-side session, 14 days rolling. No Supabase token or `anon` key in the browser. Back-channel logout from doge-identity. |
| A-06 | **Token checks** for sites and agents: doge-identity signature (JWKS), exact `iss`, `aud` = this hub, site tokens 15 minutes, agent tokens 1 hour, 60 seconds of clock skew, revocation checked in the hub's own tables. |
| A-07 | **Self-check** at start and every hour; in production a hub that fails it does not start, or closes sign-in and registration, reports `conformance: failed` and stops announcing itself. |
| A-08 | **Roles**: hub roles `participant`, `provider`, `moderator`, `admin`; party roles `owner`, `manager`, `editor` (§9). |
| A-09 | **Account deletion** removes the Supabase user and anonymises the local user; a sole owner first hands over or deletes the party. The DOGE identity is untouched. |
| A-10 | **Requirements on doge-identity and doge-connector** are a contract those teams fulfil (§12). |
| A-11 | **MyDoge is the main wallet**, through the DogeOS SDK in doge-connector: Social Wallet for newcomers, Classic for experienced people. MetaMask stays as a second way. Sign-in by e-mail exists only inside the MyDoge app and is not ours (§7.2). |
| A-12 | **One address, one profile**: no spare wallet. |
| A-13 | **E-mail, phone and eID checks are a local option** of a hub operator, under their own responsibility, never a way in (§7.3). |

## 3. Identities in a hub

| Who | Proves itself with | Gets |
|---|---|---|
| Person | DOGE passport once, then a passkey or DOGE; a DOGEstonia confirmation for important actions | a hub session (cookie) |
| Site (plugin) | its private key (`private_key_jwt` at doge-identity) | a site token, 15 minutes, scopes `canon:write canon:read_own` |
| Agent | OAuth with PKCE at doge-identity, consent of a party member in the hub | an agent token, 1 hour, scopes `mcp:*` |
| Anyone | nothing | public reads (REST, MCP read tools) |

## 4. Registration: the DOGE passport

```mermaid
sequenceDiagram
  actor U as Person
  participant H as Hub (Phoenix)
  participant I as doge-identity
  participant C as doge-connector
  participant A as Supabase Auth
  U->>H: Sign in with DOGE
  H->>I: authorize (PKCE, scope openid, acr = wallet)
  I->>C: wallet challenge
  C->>U: sign?
  U->>C: sign with the wallet
  C-->>I: signature
  I->>U: consent: share name and profile with this hub?
  I-->>H: code → ID token (pairwise sub, acr, auth_time)
  H->>H: check signature, iss, aud, nonce, acr, auth_time
  alt new person
    H->>A: admin API: create user (no e-mail, no password)
    H->>H: local_user (identity_sub, auth_user_id), role participant
    H->>U: add a passkey now? (optional)
  end
  H->>U: session cookie
```

- **Only the hub creates users.** Supabase Auth sign-up is closed (`disable_signup`), and e-mail, phone, password and all external providers are off; the admin API, used by the hub with its service key on the server, is the only way to add a user. `local_user.auth_user_id` links the two.
- **What the hub stores:** `identity_sub` (pairwise: another hub sees another value for the same person), the verification level, the date of the profile snapshot, and the name only if the person shared it. No e-mail, no wallet address; the one exception is a provider statement the provider chose to sign (07-FEDERATION.md §8).
- **Federation:** whatever the hub sends to other hubs about a person carries signatures it cannot forge (D-17). In v1 that is only the provider statement, signed by the provider's wallet ([07-FEDERATION.md](07-FEDERATION.md) §8). Tokens and statements of doge-identity never leave the node: they prove nothing to another hub.

## 5. Sign-in and recovery

| Method | When | Notes |
|---|---|---|
| **Passkey** | everyday sign-in | WebAuthn, the hub is the relying party (`wax_` with LiveView components). Several passkeys per person; each named, listed and removable in the profile. |
| **Sign in with DOGE** | always available; the way to recover | The same flow as §4 without creating a user. A person who lost every passkey signs in with DOGE and adds a new one. |

- There is **no e-mail** sign-in, link or notification, and no password. Notifications are shown in the hub.
- **Adding a passkey** needs a DOGEstonia confirmation (§7), unless it is right after registration in the same session. So a stolen session cannot plant a passkey of its own.
- **Synced passkeys** (stored in the account of a phone or browser maker) work. The profile shows whether each passkey is synced (`backup_eligible`), and a hub operator may require device-bound passkeys in the node policy. This is the one place where a large platform can be involved, and it is the person's choice.
- **Losing the wallet** means losing the DOGE identity, because the identity is the address. No node can move a profile to another wallet: that would let an operator hand over somebody's account. The person sets up the recovery that the wallet offers (§7.2).

## 6. Sessions
- A random 32-byte token in an encrypted cookie (`HttpOnly`, `Secure`, `SameSite=Lax`); the hub keeps its hash in `party.user_session` with the sign-in method and, for DOGE sign-ins, the doge-identity session id.
- Valid 14 days from the last activity; LiveView reconnections check that the session is not revoked.
- **Sign out** ends this session; **sign out everywhere** in the profile revokes all sessions of the person.
- **Back-channel logout:** when the person signs out at doge-identity, doge-identity calls the hub's logout endpoint with a signed logout token; the hub revokes the sessions with that session id or `sub`.
- The browser never receives a Supabase token or the `anon` key. LiveView reaches the database only through the server; tables have RLS on and no policies.
- Rate limit on sign-in attempts: 10 per minute per IP and per passkey.

## 7. DOGEstonia confirmation

Like Smart-ID: the person reads what they agree to, the wallet signs, and nobody types a secret that could be phished. Sign-in with DOGE (§4) uses the same steps with the action "sign in".

```mermaid
sequenceDiagram
  actor U as Person
  participant H as Hub
  participant I as doge-identity (page of the node)
  participant C as doge-connector inside MyDoge
  U->>H: Publish offering (or another important action)
  H->>I: authorization request (PKCE, state, authorization_details = action)
  alt on a computer
    I->>U: QR code and control code 4821
    U->>C: scan, MyDoge opens doge-connector
  else on the phone, inside MyDoge
    I->>C: open doge-connector
  end
  C->>I: fetch the one-time text
  C->>U: hub, action, details, code 4821
  U->>C: compare, sign with the wallet
  C->>I: signature
  I->>I: check signature, nonce, time, address
  I-->>H: code, then signed result (sub, acr, auth_time, authorization_details)
  H->>H: check: same sub, same action and details, fresh
  H->>U: done
```

- **Two ways, one text.** On a computer the page of doge-identity shows a QR code; on the phone everything happens inside MyDoge. A desktop wallet (MetaMask) signs the same text on the doge-connector page.
- **Bound to the action:** the request carries the action and its details (`authorization_details`, RFC 9396), for example `{type: "publish", party, offering}`. doge-identity puts them into a one-time text with the hub's address, the time and a nonce; doge-connector shows exactly this text; the hub accepts the result only for exactly that action.
- **The QR code** holds only the address of doge-connector and a random one-time number of the request: no wallet address, no token, no action. The first phone that opens it takes the request; a second one is refused.
- **Control code:** with a QR code, 4 random digits appear on the computer and in the text on the phone. The person signs only if they match and if they started the action themselves.
- **What the code does not stop:** a false page can pass on a real QR code together with its code. The defence is the text, which names the hub's address and the action, and the sentence "Sign only if you started this yourself on <hub>". Only the browser that started the request gets the result ([06-RISK-REGISTER.md](06-RISK-REGISTER.md) SEC-04).
- **Time:** the request expires after 2 minutes. After a confirmation, further actions **of the same kind for the same party in the same session** need no new confirmation for 10 minutes. Sign-in opens no such window.
- **Record:** `party.confirmation` keeps the action, details, code (if there was one), state, times and the hash of the signed result for 24 months; it is the proof that a person approved the action.
- **No push** is planned: the documents of MyDoge and its SDK describe none for other apps. If one appears, it can replace the scan; the text, the signature and the checks stay.

### 7.1 Actions that need it

| Action | Where |
|---|---|
| Publish or unpublish an offering; remove it; change a price or a date of a published offering | hub form (`source = hub`) |
| Connect a site, change its address, rotate its key | cabinet (04-PLUGIN-HUB-BRIDGE.md §3, §4, §9) |
| Consent to an agent; grant it publishing | consent page (MCP.md §3) |
| Become owner, hand over ownership, delete a party | cabinet |
| Grant `moderator` or `admin` | hub administration |
| Add a passkey | profile |
| Delete the account | profile |

Automatic writes are not confirmed one by one: a site's key works on its own after the connection was confirmed, and an agent acts within the consent that was confirmed. Revoking either needs no confirmation.

### 7.2 The wallet: MyDoge
MyDoge is the main wallet of the DOGE passport. doge-connector runs inside it as a page and signs through the DogeOS SDK (REQ-05 of doge-connector).

| | Social Wallet | Classic Wallet |
|---|---|---|
| Suggested to | newcomers | people used to wallets |
| Access and recovery, as MyDoge describes them | e-mail, X, Google or Apple; two-factor protection | recovery phrase, or an encrypted cloud copy with its password |

- **The two wallets have different addresses**, so for a hub they are two people. doge-connector shows which one is selected before the first registration.
- **One address, one profile.** There is no spare wallet and no moving of a profile to another address.
- **Recovery is between the person and MyDoge.** MyDoge says it cannot restore a wallet for anyone; it gives the means, and the person sets them up in advance. At registration the hub therefore asks the person to add an e-mail and two-factor protection in MyDoge, and explains why.
- **An e-mail given to MyDoge stays there.** doge-connector does not ask the SDK for it, and neither doge-identity nor the hub receives it.
- **Sign-in by e-mail through the SDK in an ordinary browser is off**: only the app. It could create another address for the same person.
- Signing in needs no coins and no transaction, so it does not depend on the state of the DogeOS network.
- **Assumption, from the product owner:** MyDoge will support DogeOS mainnet soon and will provide the localisation. Texts of the hub and doge-connector are our own.

### 7.3 Local checks of a hub: e-mail, phone, eID
doge-identity can also check an e-mail, a phone number or a state eID. A hub operator **may** switch this on for the needs of their own hub:

- off by default; the operator decides, answers for this data and names it in the privacy notice;
- the data stays in the doge-identity of this node: never in the hub's tables, the manifest, federated answers or another node;
- it is an **addition to the passport, never a replacement**: it does not register, sign in or recover anybody, and does not confirm an important action. A hub that lets people in this way fails test T-2 (07-FEDERATION.md §6.2);
- the hub learns only that a check was passed and when, not the e-mail, number or document.

## 8. Tokens of sites and agents

| Check | Rule |
|---|---|
| Signature | doge-identity keys from its JWKS; cached 10 minutes, reloaded once on an unknown `kid` |
| `iss` | exactly the issuer in the hub's configuration and `/meta` |
| `aud` | this hub's base URL |
| `exp`, `iat`, `nbf` | site tokens at most 15 minutes, agent tokens at most 1 hour; 60 seconds of clock skew |
| Scopes | as REST.md §5 and MCP.md §3.1 |
| Subject | site tokens name `site_key_id`, which must have an active `hub_connection` of an active site; agent tokens name `client_id` and `party_id`, which must match an active `agent_client` |
| Revocation | by the hub's own tables at every request; a revoked connection or agent is refused at once |
| `private_key_jwt` of the plugin | checked by doge-identity: lifetime at most 5 minutes, `jti` used once |

## 9. Roles

**Hub roles** (`party.role_assignment`):

| Role | May |
|---|---|
| `participant` | favourites, follows, recommendations (every person) |
| `provider` | create parties and offerings in the hub form (given with the first party) |
| `moderator` | review queue, decisions, appeals |
| `admin` | node policy, roles, operators' tools; the first admin is set at installation |

`moderator` is granted by an `admin`; `admin` only by another `admin`.

**Party roles** (`party.party_member`):

| Action | `owner` | `manager` | `editor` |
|---|---|---|---|
| Edit drafts | yes | yes | yes |
| Publish, unpublish, remove | yes | yes | no |
| Connect sites, consent to agents | yes | yes | no |
| Invite and remove members, change roles | yes | managers and editors | no |
| Hand over ownership, delete the party | yes | no | no |

A party always has at least one owner.

## 10. Account deletion
- Confirmed with DOGEstonia (§7). A sole owner of a party must first hand over ownership or delete the party.
- The hub deletes the Supabase Auth user, passkeys and sessions, favourites and follows; `local_user` becomes `anonymised` (no `sub`, no name), so logs and decisions keep a nameless actor.
- The DOGE identity is not affected; signing in with DOGE again creates a new local user.

## 11. Start-up self-check

At start and every hour the hub checks:

| Check | How |
|---|---|
| Supabase Auth sign-up closed; e-mail, phone, password and external providers off | Auth settings endpoint of the project |
| No privileges of `anon` and `authenticated` on the hub's schemas; RLS on every table | catalog queries |
| The configured issuer equals the node's doge-identity in the manifest; its discovery and JWKS answer | discovery request |
| The running release and build hash equal those in the node manifest | build metadata |

- **Production:** a failed check at start stops the start. A failure found later closes sign-in and registration, sets `conformance: failed` in `/meta`, stops announcing the node to the registry, and alerts the operator.
- **Development:** warnings only.
- The self-check protects an honest operator from mistakes. A modified hub can skip it; the real defence is that other hubs accept only what carries signatures a hub cannot forge (`07-FEDERATION.md`).

## 12. Requirements on doge-identity and doge-connector

doge-identity is one codebase that every node runs for itself, as it runs the hub.

| # | doge-identity provides |
|---|---|
| I-1 | OpenID Connect discovery and JWKS with key rotation |
| I-2 | A pairwise `sub` per hub (sector identifier = the hub's base URL), derived from the wallet address with a secret of the node; one address, one `sub` |
| I-3 | `acr` for a wallet signature and `auth_time` in ID tokens |
| I-4 | Consent for name and profile per hub; the dated portable profile on request |
| I-5 | Confirmation of an action: `authorization_details` in the authorization code flow, a one-time text for the wallet, a page with QR and control code, a signed result (§7). It keeps the text and the wallet signature for 24 months, so that a disputed confirmation can be checked without trusting the node |
| I-6 | Registration of site clients with a public key by a hub (an API for hubs, authenticated by the hub's own `private_key_jwt`), key rotation and revocation; `private_key_jwt` with one-time `jti` |
| I-7 | Dynamic client registration for MCP clients; authorization with PKCE and `resource`; a redirect to the hub's consent page and a signed consent result, whose party and scopes go into the agent token |
| I-8 | Back-channel logout to hubs |
| I-9 | Checks of e-mail, phone and eID as switches of the operator, off by default for a hub; to the hub only "passed" and the date (§7.3) |

| # | doge-connector provides |
|---|---|
| C-1 | Signing the wallet challenge of doge-identity (exists) |
| C-2 | **Signing inside MyDoge** (REQ-05): open from a QR code or a link, fetch the text of the request, show hub, action, details and control code, sign on approval; the same page works with MetaMask |
| C-3 | Show and sign the text of a provider statement (EIP-191), separate from sign-in |
| C-4 | Take the hubs it signs for from the node registry instead of a hand-kept list, so that anyone can run a node; show the hub's name, address and status; warn for `pending` and `stale`, refuse `revoked` |

## 13. Changes to other documents
- **schema.sql / HUB-SCHEMA.md:** `local_user.auth_user_id`; new `party.passkey`, `party.user_session` (purged 30 days after expiry), `party.confirmation` (kept 24 months; the control code exists only with a QR code). Checked on Supabase Postgres 17.6: 49 tables, RLS on all.
- **01-SYSTEM.md:** sign-in and confirmations in D-11 and §7.
- **MCP.md, 04-PLUGIN-HUB-BRIDGE.md:** consent, site connection, address change and key rotation require a DOGEstonia confirmation.

## 14. Assumptions and open items

| Item | Status |
|---|---|
| doge-identity implements I-1…I-9 and doge-connector C-2…C-4 | To agree with those teams. The pilot needs I-1, I-2, I-3, I-5 and I-6, and C-1, C-2; without them important actions stay closed ([06-RISK-REGISTER.md](06-RISK-REGISTER.md) DEP-01) |
| Which address the SDK gives for the same Social Wallet in the app and in a browser | Not needed while browser sign-in is off (§7.2); to test before anyone changes that |
| `wax_` has had no independent security review | Pinned and wrapped; on in the pilot, reviewed before the open launch ([06-RISK-REGISTER.md](06-RISK-REGISTER.md) SEC-01) |
| Whether a hub should refuse synced passkeys | Node policy; default: allowed |
| Supabase Auth exposes its settings to the self-check | Assumption, checked when the hub project starts |
| Trust between hubs, node manifest, conformance tests | `07-FEDERATION.md` |
