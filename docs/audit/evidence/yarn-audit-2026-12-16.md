# Frontend dependency audit — 2026-12-16

Commands (read-only, on copies of the lock files, `node:20-alpine`):
- `npx yarn@1.22.22 audit --json --groups dependencies` on `frontend/yarn.lock`
- `npm audit --package-lock-only --json` on `frontend/package-lock.json`

## Summary
| Tool | critical | high | moderate | low | deps |
|---|---|---|---|---|---|
| yarn audit (yarn.lock, advisories incl. duplicates per path) | 117 | 581 | 459 | 46 | 1449 |
| npm audit (package-lock.json, unique packages) | 65 | 86 | 80 | 7 | 2349 |

## Runtime-relevant packages (served on the public site)
| Package | Severity | Vulnerable range | Main advisories |
|---|---|---|---|
| next (5.1.0) | critical | <=15.5.28 | directory traversal, cache key confusion, content injection |
| proxy-addr | critical | 1.1.0–2.0.7 | IP spoofing via IPv4-mapped IPv6 |
| morgan (1.9.0) | critical | <=1.12.0 | code injection, log forging |
| lodash | critical | <=4.17.23 | command injection, prototype pollution, ReDoS |
| url-parse (1.1.9) | critical | <=1.5.8 | authorization bypass, open redirect |
| minimist | critical | <=1.2.5 | prototype pollution |
| express (4.16.2) | high | <=4.21.2 | open redirect, XSS via `res.redirect()` |
| body-parser | high | <=1.20.8 | DoS |
| compression (1.7.2) | high | <=1.8.1 | DoS (memory leak) |
| axios (0.16) | high | <=0.32.0 | CSRF, header injection, SSRF-adjacent |
| follow-redirects | high | <=1.15.11 | sensitive header exposure |
| js-cookie (2.2.0) | high | <=3.0.5 | cookie attribute injection |
| react-dom (16.3.0) | high | 15.4.0-rc.1–16.4.2 | XSS |
| qs (6.5.1) | high | <=6.15.5 | prototype pollution, DoS |
| serialize-javascript | high | <=7.1.2 | XSS, RCE |
| node-fetch | high | <2.6.7 | forwards secure headers |
| path-to-regexp | high | <=0.1.12 | ReDoS |
| helmet (3.12.0) | moderate | 2.1.2–3.20.1 | outdated defaults |
| send / serve-static / cookie | low | — | template injection XSS, cookie validation |

All other critical findings are build-time only (babel 6 helpers, webpack loaders, svg loaders, `tar`, `ejs`, `elliptic`, `pbkdf2`, …).
Linked: [VUL-05](../VULNERABILITIES.md) → UPG-11, UPG-12, UPG-13.
