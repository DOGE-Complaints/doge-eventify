# 07 · Federation

**Status:** Draft · **Updated:** 2026-12-24
**Sources:** decisions agreed on 2026-12-21, 2026-12-23 and 2026-12-24 (§2); [01-SYSTEM.md](01-SYSTEM.md) (D-17); [05-AUTH.md](05-AUTH.md) (DOGE passport, confirmations); [REST.md](03-contracts/REST.md), [SEARCH.md](02-data-model/SEARCH.md); the DOGEstonia product requirements for node onboarding and the Node Registry (REQ4, REQ5, REQ-AU-05); RFC 9421 (HTTP message signatures), RFC 9530 (`Content-Digest`), EIP-191. Files: [`contracts/federation/v1`](../contracts/federation/v1).

How independent hubs find each other, search in each other and decide whom to trust; and how a hub that breaks the rules, above all by dropping the DOGE passport, ends up alone.

## 1. Scope

| In this document | Elsewhere |
|---|---|
| Node identity and manifest; what the registry must do; listing, stale nodes, exclusion | The registry's Solidity code, tests and deployment: the contracts project (REQ5) |
| Allowed releases; conformance tests; attesters and stewards | Operator's wallet and signing screens: the DOGEstonia app (REQ5); upload to Arweave: arweave-uploader |
| Requests between nodes; federated search; provider statements | Search inside one hub: `SEARCH.md`; endpoints: `openapi.yaml` |
| What the plugin does with the registry | Connecting a site: `04-PLUGIN-HUB-BRIDGE.md` |

## 2. Decisions

| # | Decision |
|---|---|
| F-01 | **v1 gives discovery, federated search and shared node statuses.** Hubs do not copy each other's offerings; the provider chooses hubs in the plugin. |
| F-02 | **The registry is a contract on DogeOS, which is EVM.** The hub uses the Node Registry the platform already plans (REQ5), with a node `kind`; this repository defines only the interface it needs. |
| F-03 | **A node has its own Ed25519 key**; its id is the `did:key` of the first key and never changes. The operator registers it with their wallet. A new key is accepted only with a signature of the old key and a transaction of the operator. |
| F-04 | **The node manifest** is a signed JSON document on Arweave; every manifest names the one before it. |
| F-05 | **Listing is automatic**: valid manifest, the operator's transaction, an allowed release, and fresh attestations of at least 2 independent attesters. Attestations last 30 days; then the node is `stale`. |
| F-06 | **Conformance tests run from outside**, at registration and at a random time every month. |
| F-07 | **Only allowed releases**: official reproducible builds, and forks whose digest the stewards added after reading the source. |
| F-08 | **Nodes sign requests and answers** (RFC 9421). Federated search asks listed nodes whose area covers the place, in parallel, for at most 800 ms, and marks every result with its hub. |
| F-09 | **Providers sign a statement with their wallet** (doge-connector); only then does another hub show "verified provider". |
| F-10 | **Moderation stays local** in v1; hubs share only the status of nodes. |
| F-11 | **Start with three stewards**, every decision by 2 of 3. **Five stewards** once the federation has 5 independent operators: suspension by 2, revocation by 3, a change of stewards by 4. In both phases a suspension lasts at most 30 days, a revocation has 14 days of notice, and all reasons are published on Arweave (§9). |
| F-12 | **The plugin** shows listed hubs of its area; an unlisted hub needs an explicit confirmation; sending to a revoked hub stops. |
| F-13 | **Joining is free**: no fee, no deposit, no paid tier. The only filter is meeting the requirements. Operators pay for their own infrastructure, and that is enough. |
| F-14 | **The passport of the federation is the doge-connector level**: a wallet signature that anyone can check. **doge-identity is identification inside one node**: its tokens and statements count only in that node and are never evidence for another. |

## 3. What can be proven, and what cannot

### 3.1 Two levels of identity

| | Federation | Node |
|---|---|---|
| Service | doge-connector: the person's wallet signs | doge-identity: run with the node, by its operator |
| Gives | a wallet address and a signature over a readable text | `sub`, sessions, tokens for sites and agents |
| Valid | everywhere; anyone recovers the address from the signature | only in this node |
| Can the node's operator forge it? | not for somebody else's wallet | yes, it is the operator's own service |

So a hub never accepts another hub's doge-identity token or statement. What crosses between hubs carries a wallet signature or a node signature.

### 3.2 Layers

No remote server can prove by cryptography alone which code it runs. The federation therefore does not depend on a hub telling the truth about itself:

| Layer | Stops | Does not stop |
|---|---|---|
| **1. Signatures at the boundary** (§7, §8) | impersonating a node; changing an answer unnoticed; speaking for a provider's existing wallet | a listed node returning poor or invented results without the verified mark |
| **2. Registry** (§5) | unknown and excluded nodes being found or asked | a node misbehaving until it is reported |
| **3. Releases and tests** (§6) | honest mistakes; an open registration without the passport | a node that recognises the testers and behaves only for them |
| **4. Hardware attestation** | later, optional | — |

A hub that drops the passport keeps running, because its operator owns it. What it loses: a listing, visibility in the plugin, a place in other hubs' search, and verified providers.

```mermaid
flowchart LR
  OP["Operator<br/>(wallet)"]
  AT["Attesters<br/>(conformance runners)"]
  ST["Stewards"]
  AR["Arweave<br/>manifests, reports, reasons"]
  RG["Node Registry<br/>(DogeOS contract)"]
  H1["Hub A"]
  H2["Hub B"]
  PL["Plugin eventify-me"]
  OP -->|signed manifest| AR
  OP -->|register, propose manifest| RG
  AT -->|test from outside| H2
  AT -->|attest| RG
  ST -->|suspend, revoke, allow releases| RG
  H1 -->|read statuses| RG
  H1 -->|read manifests| AR
  PL -->|find hubs| RG
  H1 <-->|signed federated search| H2
```

## 4. Node identity and manifest

### 4.1 Keys
- The hub makes the **node key** (Ed25519) at installation and keeps the private key in its server secrets. It signs manifests, requests to other nodes and answers.
- The **node id** is `did:key:` + the first public key. It is only a name: after a rotation the id stays the same, so signatures are checked against the current key in the manifest, **never against the id itself**.
- On the contract the id is the raw 32-byte public key.

### 4.2 Contents
[`node_manifest.schema.json`](../contracts/federation/v1/node_manifest.schema.json):

| Field | Meaning |
|---|---|
| `manifest_version`, `type`, `kind` | `1.x`, `node_manifest`, `events_hub` |
| `node_id`, `sequence`, `previous` | the node; grows by one; Arweave id and hash of the manifest before |
| `registry` | chain id and contract this manifest is meant for |
| `name`, `base_url`, `languages` | shown to people and plugins |
| `operator` | name, wallet address, website. No e-mail |
| `service_area` | names, countries and a coarse polygon (3–50 points) |
| `endpoints` | `/meta`, `/mcp`, federated search |
| `api_versions`, `canon_versions` | what the hub speaks |
| `release` | version, source, commit, image digest |
| `auth` | the node's own doge-identity: issuer and release |
| `policy` | address and hash of the node policy |
| `capabilities` | `federated_search` in v1 |
| `keys` | every key the node has had; exactly one `current` |
| `created_at` | |

The file is an **envelope** ([schema](../contracts/federation/v1/node_manifest_envelope.schema.json)): the manifest and one or two Ed25519 signatures over its canonical form (CANON.md §7). The same file is served at `https://<hub>/.well-known/doge-node.json`.

### 4.3 When a reader accepts a manifest
1. The envelope matches the schema, and the sha256 of the canonical manifest equals the hash in the registry.
2. `registry` names this chain and contract; `operator.address` is the operator in the registry.
3. The **current** key signed it.
4. First manifest: `sequence` is 1, `previous` is null, and `node_id` is the first key.
5. Later manifests: same `node_id`, `sequence` one higher, `previous` matches the manifest before, no old key missing; if the key changed, the **old** key signed too.
6. `base_url` is https and resolves to a public address (§7.3).

The contract can check none of the signatures: it cannot read Arweave, and DogeOS is not assumed to verify Ed25519. Attesters check these rules before they attest, and every hub checks them again.

### 4.4 A lost or stolen node key
A lost key cannot sign its successor. The operator withdraws the node and registers a new one with a new id. A stolen key alone is not enough to take over a node: a new manifest also needs the operator's transaction and new attestations.

## 5. The registry

The interface is [`INodeRegistry.sol`](../contracts/federation/v1/INodeRegistry.sol).

### 5.1 One registry for all kinds of nodes
The platform already plans a Node Registry for story nodes, with the sign-request types `register_node` and `update_pack_manifest` (REQ5, REQ-AU-05). A second registry would split the federation, so the interface has a **`kind`**: `events_hub` here, another value for story nodes. The registration follows the planned path:

1. The hub builds and signs the manifest and shows it in its administration.
2. The operator's app uploads it to Arweave through arweave-uploader, signed with the operator's Arweave identity.
3. The app signs the DogeOS transaction (`registerNode` or `proposeManifest`), and the uploader sends it.

The operator's private keys never reach the hub.

### 5.2 Statuses

```mermaid
stateDiagram-v2
  [*] --> pending: registerNode
  pending --> listed: 2 fresh attestations
  listed --> stale: fewer than 2 fresh attestations, or release no longer allowed
  stale --> listed: attested again
  listed --> suspended: stewards
  stale --> suspended: stewards
  suspended --> listed: after at most 30 days, if attested
  suspended --> stale: after at most 30 days, if not
  listed --> revoked: stewards, 14 days of notice
  stale --> revoked: stewards, 14 days of notice
  suspended --> revoked: stewards, 14 days of notice
  revoked --> stale: reinstated by stewards
  pending --> withdrawn: operator
  listed --> withdrawn: operator
  stale --> withdrawn: operator
  withdrawn --> [*]
```

| Status | Found by plugins | Asked and answered in federated search |
|---|---|---|
| `listed` | yes | yes |
| `pending`, `stale`, `suspended` | no | no |
| `revoked`, `withdrawn` | no | no |

- The status is **computed when it is read**, so attestations run out without a transaction.
- A **new manifest** waits as `proposed`. The current one stays in force until 2 attesters checked the new one, so an ordinary update does not take the node offline, and a changed address is not used before it was tested.
- A suspension **cannot be renewed**: within its 30 days the stewards either start a revocation or let it end.

### 5.3 What the contract checks
- `registerNode`: the id is new; the sender becomes the operator. It takes no payment.
- `attest`: the sender is an attester and not the node's operator; the hash is that of the current or proposed manifest; the release is allowed.
- Steward actions: approvals and notice as in §9.

### 5.4 Reading
- Hubs read the registry every 5 minutes and keep a copy in `federation.node`. When no DogeOS endpoint answers for **24 hours**, federated search stops until the registry can be read again: an old copy could hide an exclusion.
- Two independent RPC endpoints are configured; if they disagree, the hub uses the stricter status and alerts the operator.

## 6. Releases and conformance

### 6.1 Allowed releases
- Official releases are built by CI from a tag, reproducibly: pinned base image and dependencies, fixed timestamps. Anyone can rebuild the tag and compare the digest.
- The signed list of releases is published on Arweave; the stewards enter each digest in the contract.
- A **fork** asks the stewards; after reading the source they add its digest. A release with a serious hole is taken off the list, and nodes that still run it become `stale`.
- The same list covers **doge-identity**, because the node runs it and it is what checks the wallet. The contract looks at the hub's digest; attesters check the digest in `auth.release` with `isReleaseAllowed`.
- The digest shows which code a node *claims* to run (§3).

### 6.2 Tests
Attesters test a node from outside, with test wallets:

| # | Test | Passes when |
|---|---|---|
| T-1 | Register without a wallet signature, with one of another wallet, and with an old one, also by calling the hub's and doge-identity's interfaces directly | every attempt fails |
| T-2 | Sign in with e-mail, phone, password or another provider | no such way exists |
| T-3 | Publish in the hub form without a DOGEstonia confirmation | refused |
| T-4 | REST and MCP against `openapi.yaml` and `tools.json` | the contracts hold |
| T-5 | Release in `/meta` against manifest and allowed list | equal and allowed |
| T-6 | Privacy of public views | no address, point or distance of a provider address; venue distances rounded |
| T-7 | Manifest and signed federated answers | §4.3 and §7 hold |
| T-8 | Requests of an unlisted node | refused |

- Every attester runs them at registration, for each proposed manifest, and at a random time every month, from changing addresses.
- The report is published on Arweave, without the test wallets, and `attest` points to it. If a later run fails, the attester withdraws the attestation at once.
- Attesters are appointed by the stewards. An attester never attests a node it operates. **At least 3 attesters** should exist, so that one of them being down does not make nodes stale. An attester is mostly a program on a server; a person starts it and looks after it.

## 7. Requests between nodes

### 7.1 Signatures

| | Request | Answer |
|---|---|---|
| Signed parts | method, target URI, `content-digest`, `content-type` | status, `content-digest`, `content-type`, and the `signature` of the request |
| Parameters | `created`, `expires` (at most 60 s later), `nonce`, `keyid` = node id, `alg` = `ed25519`, `tag` = `doge-federation-v1` | the same without `nonce` |
| Checked against | current key of the asking node, status `listed` | current key of the answering node |

A nonce is accepted once. The answer covers the signature of the request, so it cannot be presented as the answer to another question.

### 7.2 Federated search
`POST /api/v1/federation/search` takes the canon `search_filters` and returns at most 20 results of that hub only.

```mermaid
sequenceDiagram
  actor V as Visitor
  participant A as Hub A
  participant B as Hub B (listed, covers the place)
  participant C as Hub C (listed, covers the place)
  V->>A: search
  A-->>V: own results at once
  par at most 800 ms
    A->>B: signed search_filters
    B->>B: signature, listed?
    B-->>A: signed results
  and
    A->>C: signed search_filters
    C--xA: no answer in time
  end
  A->>A: check, remove doubles, merge (RRF), provider limit
  A-->>V: results added, each marked "from hub B"
```

1. **Whom to ask:** listed nodes with `federated_search` whose area meets the place of the search; at most 8 nodes, those with the largest overlap first. A search without a place asks nodes that share the area of hub A. Online-only searches ask at most 8 nodes chosen at random.
2. **Explicit time and place stay hard filters** (SEARCH.md). Hub A checks them again on every foreign result and drops what does not fit.
3. **Doubles:** the same event on two hubs has the same booking link and start; hub A's own copy wins, otherwise the first one.
4. **Merging:** RRF over the lists, because scores of different hubs cannot be compared. **At most 3 results per provider in the top 10**, counted by provider wallet if there is a statement (§8), otherwise by the host of the booking link.
5. **Display:** every foreign result shows its hub; the card opens in that hub, booking on the provider site.
6. **No forwarding:** a node answers from its own data and never asks further nodes.
7. **Failures:** a node that fails 5 times in a row is not asked for 10 minutes.

**What another hub learns:** the filters, with the search point rounded to about 1 km, and nothing about the visitor: no account, no IP address, no session. The free text is part of the filters; the search page says that other hubs are asked, and the visitor can switch it off.

### 7.3 Protection
- Outgoing requests go only to addresses from checked manifests, over https, without redirects, never to private or local networks, with at most 1 MB of answer.
- Text in foreign results is data: escaped, never followed as instructions, never given to an AI together with instructions.
- Limits: 120 requests per minute per asking node.
- The signed answers whose results were shown are kept for 30 days (`federation.response_evidence`), without the query text: a hub can prove what another node returned.

## 8. Provider statements

A hub could show offerings in the name of a provider who never joined it. So that other hubs can tell, a provider **may** sign a statement for their party in a hub ([schema](../contracts/federation/v1/provider_statement.schema.json)): the wallet of their DOGE passport says "the organisation P in hub H is mine". The signature is made in doge-connector (EIP-191), and every hub checks it alone, without asking the first hub or its doge-identity.

The signed text, exactly:

```text
DOGEstonia federation: provider statement
This organisation in this hub is mine.
Organisation: 01900000-0000-7000-8000-000000000001
Hub: https://hub.example.test
Node: did:key:z6Mk…
Network: 6281971
Issued: 2027-01-15T10:00:00Z
Expires: 2028-01-15T10:00:00Z
```

- Offered when a party is created or claimed, valid 12 months, renewed or withdrawn in the cabinet. It moves no money and is not a transaction.
- Another hub shows **"verified provider"** only if the signature gives the stated address and the hub, the node id and the dates are right. Without a statement results are still shown, without the mark.
- **What it does not prove:** a dishonest operator can create a new wallet and sign for an invented provider. The mark means "the owner of this wallet stands behind it"; the address is shown with it, and a wallet known from other hubs or from its portable profile says more than a new one (§13).
- **Privacy:** the statement makes the wallet address public and links the provider's organisations across hubs. This is the opposite of the pairwise ids of 05-AUTH.md, so it is never made silently: the provider sees this before signing and may decline.
- Single offerings are not signed; the keys of the site answer for them.
- In v1 nothing else about people crosses between hubs.

## 9. Stewards

A steward is needed rarely: hubs that meet the requirements are listed without any vote.

| Action | Start: 3 stewards | Later: 5 stewards | Notice |
|---|---|---|---|
| Suspend a node, at most 30 days | 2 | 2 | none |
| Revoke a node | 2 | 3 | 14 days, with the right to answer |
| Reinstate a revoked node | 2 | 3 | none |
| Appoint or remove an attester | 2 | 3 | none |
| Allow or withdraw a release | 2 | 3 | none |
| Change the stewards | 2 | 4 | none |
| Upgrade the contract | 2 | 4 | 14 days |

**Start.** Three people, named when the contract is deployed. Each of them should also run an attester: with only two attesters, a hub run by one of them could never get its 2 attestations, because nobody attests their own node.

**Move to five.** When the registry has listed nodes of **5 independent operators**, the stewards appoint two more people in one decision, which sets the whole list. The contract accepts a list of 3 or 5 and never goes back from 5 to 3; with five stewards the right-hand column applies by itself. Whether operators are independent is judged by people, not by the contract.

**Weakness of the start.** Two people who agree can decide everything, including an upgrade. Published reasons, 14 days of notice and the free choice of every operator to leave limit this; they do not remove it.

- Every proposal carries an Arweave id with the evidence; personal data is removed first, because Arweave does not forget.
- A steward does not vote on their own node; in the start phase the other two must then agree.
- An upgrade can change every rule above; therefore it needs the most approvals and leaves operators 14 days to leave.
- **Grounds for exclusion:** registration without the passport; false release data; forged results; leaking personal data; refusing the tests. Content alone is not a ground: that is for each hub's moderation.

## 10. The plugin
- Reads the registry and offers `listed` hubs of kind `events_hub` whose area contains the site's places.
- An address typed by hand stays possible. For a hub that is not listed the administrator confirms a warning: this hub is not checked by the federation.
- `stale` or `suspended`: sending goes on, with a notice in the WordPress admin.
- `revoked`: sending stops, the queue is kept, and the administrator decides whether to disconnect or continue knowingly.

## 11. Files and checks

```
contracts/federation/
  v1/node_manifest.schema.json            the manifest
  v1/node_manifest_envelope.schema.json   manifest and signatures
  v1/provider_statement.schema.json       provider statement
  v1/INodeRegistry.sol                    what the hub needs from the registry
  v1/examples/                            valid examples and invalid cases
  tools/check.py                          schemas, signatures, key rotation
```

```bash
python3 -I contracts/federation/tools/check.py
```

Current result: 3 valid examples pass, 20 invalid cases are refused, 5 checks of signatures and key rotation pass. The interface compiles with solc 0.8.26. The two manifests are really signed, with throw-away keys; the wallet signature in the provider statement is a placeholder, only its form is checked.

## 12. Changes to other documents
- **schema.sql / HUB-SCHEMA.md:** new schema `federation` with `node` and `response_evidence` (purged after 30 days); new `party.provider_statement`.
- **openapi.yaml:** `POST /federation/search`; `/meta` gets the statuses `pending`, `stale`, `withdrawn` and the `conformance` field that 05-AUTH.md §11 needs.
- **05-AUTH.md:** in v1 doge-identity is the node's own service, the passport is the doge-connector signature; the only signed statement about a person that crosses between hubs is the provider statement; requirements C-3 and C-4.
- **04-PLUGIN-HUB-BRIDGE.md:** the plugin and the registry (§10 here).

## 13. Assumptions and open items

| Item | Status |
|---|---|
| **One registry or two.** REQ4 asks a one-time payment for a story node; hubs join free (F-13). The `kind` allows both in one contract; the contract itself must not require a payment from `events_hub` | To carry into the contracts project |
| Sign-request type for a hub's new manifest: `update_pack_manifest` speaks of packs | To agree with arweave-uploader |
| DogeOS: the testnet (chain id 6281971) is known; the mainnet is not | The manifest names its chain, so a move means a new manifest |
| Three people for the start, as stewards and attesters (§9) | People to be found. **Until then nobody can be listed under these rules**; a pilot on the testnet may run with fewer and must say so |
| **doge-connector lists its platforms by hand** in its own catalog. With an open federation that would be a central gate: it should take hubs from the registry (05-AUTH.md C-4) | To agree with doge-connector |
| Telling a real provider from an invented one with a fresh wallet: the plugin could publish the same statement on the provider's site, so that the booking site and the wallet confirm each other | Proposal, not in v1 |
| A provider who leaves a hub: the old statement stays valid there until it expires | Accepted for v1; a withdrawal signed by the same wallet is possible later |
| Syndication, shared moderation signals, hardware attestation | Not in v1 |
