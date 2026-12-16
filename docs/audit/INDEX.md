# Audit index — doge-eventify

Three axes, one file each, cross-linked by ID:

| Axis | File | IDs | Open / total |
|---|---|---|---|
| Vulnerabilities | [VULNERABILITIES.md](VULNERABILITIES.md) | `VUL-NN` | 23 logged (2 critical dependency findings accepted for the demo) |
| Anomalies | [ANOMALIES.md](ANOMALIES.md) | `AN-NN` | 35 logged |
| Upgrade needs | [UPGRADES.md](UPGRADES.md) | `UPG-NN` | 22 logged, ordered plan for REQ-EVF-02 |
| Deploy log | [DEPLOY-LOG.md](DEPLOY-LOG.md) | — | Railway, environment `tallinn-demo` |
| Architecture | [../architecture/README.md](../architecture/README.md) | — | data model and backend service map; source of VUL-17…23, AN-26…35 |
| Evidence | [evidence/](evidence/) | — | raw `composer audit` JSON, `yarn`/`npm audit` summary |

## Rules for entries
- One finding per row: ID, component, what, **evidence** (command, file:line, log id), status, links.
- IDs are never reused; a closed item keeps its row with status `fixed`.
- Link direction: `VUL/AN → UPG` (fixed by), `↔` (related). Every UPG lists what it closes (`← VUL/AN`).
- New entries are added during any work on the repo; `REVIVAL-LOG.md` stays the chronological story and refers to IDs.

## Top items now
1. **VUL-01** — keys from the 2018 code are real: revoke at Google, Facebook, GitHub, VK, Mollie if those accounts still exist.
2. **VUL-04 / VUL-05** — 3 + 117 critical dependency advisories; acceptable only for a demo with synthetic data → UPG-03, UPG-11.
3. **VUL-06** — public admin demo login; data can be changed by anyone → re-seed when needed (AN-19).
4. **VUL-09** — public debug e-mail route.
5. **VUL-17 / VUL-19** — public endpoint leaks creator e-mails; anyone can open registration sessions on any event (fix in UPG-21 before real data).
