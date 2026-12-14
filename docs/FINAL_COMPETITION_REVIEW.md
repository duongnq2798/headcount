# Independent competition review — Headcount (2026-12-14, day 1 of 22)

Reviewed as a demanding Pi Next judge. Scores are a self-assessment of the **current build**, not a prediction. A 10 would need evidence from real users on Mainnet; none exists yet, so nothing scores 10.

| # | Dimension | Score | Evidence today | What raises it |
|---|---|---:|---|---|
| 1 | Mainnet compliance | 7 | Pi-only auth and payments, server-verified; no redirects; data minimisation; privacy and terms pages; compliance table (`MAINNET_COMPLIANCE.md`) | KYC, Mainnet registration, domain verification, a real payment, listing approval |
| 2 | Pi ecosystem utility | 8 | Pi identity is the product (sybil-resistant polls); Pi payment is the anti-spam mechanism. Fails the "remove Pi" test, as intended | Partner with real Pi communities: polls they actually use |
| 3 | Innovation | 7 | Sealed-until-you-vote plus one vote per account plus PiNet-readable results across platforms. Individually these exist elsewhere; the combination on Pi is new | Organisation pages, verified question series, developer feedback widgets |
| 4 | Technical completeness | 8 | Full U2A lifecycle with idempotency, recovery and reconciliation; 33 tests; production build probed | First live Testnet and Mainnet payment; cron in production; real notifications |
| 5 | Technical quality | 8 | Clear service layer, injectable Pi platform, DB-enforced invariants, typed schemas | Shared rate-limit store, CSP, e2e tests in a real browser |
| 6 | UI/UX | 7 | Distinct ballot-paper identity, hold-to-stamp ritual, designed empty, error and draft states; checked at 375 px and desktop | Pi Browser device testing, 768 px pass, real screenshots, Lighthouse on the deployed site |
| 7 | Accessibility | 7 | Contrast tests, keyboard path for the signature action, live regions, focus management, reduced motion | axe scan, screen-reader pass on Android |
| 8 | Ease of navigation | 8 | Three-item nav; first screen answers what, why trust, how to start | Test with 5 real first-time users |
| 9 | Long-term utility | 7 | Recurring need (communities ask questions every week); revenue per poll | Recurring polls, community spaces, developer integrations |
| 10 | Uniqueness | 7 | No general-purpose polling app found in the ecosystem (search not exhaustive) | Check the in-browser App Directory to confirm |
| 11 | User acquisition potential | 7 | Every poll is a shareable link with a preview card; creators bring their own audience | Seed with 3–5 real Pi community organisers |
| 12 | Retention potential | 6 | Results reveal at close plus a notification; profile of votes | A "next question" loop for communities; weekly recurring polls |
| 13 | Community engagement potential | 7 | A product whose content is community questions | Run real community polls during the judging window |
| 14 | Demo quality | 5 | Script ready (`SUBMISSION_CHECKLIST.md`); not recorded | Record on a real phone in Pi Browser |
| 15 | Overall readiness | 6 | Code-complete MVP on localhost | Everything in the owner-action list below |

## Critical path (fix before submission)

1. **Deploy and run a real Testnet payment in the Pi Sandbox / Pi Browser.** Only real SDK behaviour can confirm the callback timing and the `PiBrowser` user-agent detection. If the UA check fails, set `NEXT_PUBLIC_PI_SANDBOX` or switch detection to SDK feature checks.
2. **Mainnet registration, domain verification, incoming wallet, listing request.** This is the longest external wait, and the PiNet subdomain depends on listing.
3. **Real users.** Recruit organisers of 3–5 Pi communities (for example local Vietnamese Pi groups) to run genuine polls. Never seed fake votes.
4. **Record the demo** from real footage.

## Weaknesses a judge will spot

- "Polls" sound simple. Answer: the hard part, trustworthy counting, is exactly what Pi uniquely enables, and the build shows it end to end.
- Results are per-account, not per-verified-human. We say so on `/about` instead of over-claiming.
- No real traction at the time of writing.

## Second app?

No. Per `PRODUCT_SELECTION.md`, only reconsider if Headcount is live, listed and the video is drafted by about Dec 30.
