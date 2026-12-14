# Product Selection — Decision Record

| Field | Value |
|---|---|
| Decision | Build **Headcount** (working name) as the single Pi Next Hackathon 2026 entry |
| Date | 2026-12-14 |
| Decided by | Solo developer |
| Status | Accepted |
| Inputs | `PI_ECOSYSTEM_RESEARCH.md`, `OPPORTUNITY_ANALYSIS.md`, `IDEA_EVALUATION.md` |
| Deadline | January 5, 2027, 11:59 PM PST (January 6, 07:59 UTC) |
| Domain | [TO BE FILLED] — must not start with "pi" |

---

## 1. The decision

Headcount is a poll app where every vote is a real person: **one Pi account, one vote**.

- Anyone can read a poll, in Pi Browser or in any browser via PiNet.
- Voting is free and requires Pi sign-in. The database enforces one vote per Pi account per poll.
- Creating a poll costs a small Pi posting fee (default 0.5 π, configurable), paid U2A. The fee filters spam and funds the service.
- An optional Boost (default 2 π) features a poll in the "Featured" rail for 24 hours.
- Results stay hidden until you vote or the poll closes. This prevents bandwagoning and gives people a reason to vote and to come back.
- Polls run from 1 hour to 7 days, public (in the feed) or unlisted (link only).
- When a poll you created or voted in closes, you get an in-app notification: "Results are in."

Architecture: Pi Mainnet Ecosystem web app — Next.js App Router + TypeScript, Postgres via Drizzle ORM, official Pi SDK + Platform API, server-side session cookie set after `/v2/me` verification.

---

## 2. Why this idea

| Reason | Evidence |
|---|---|
| Pi identity is the product, not a bolt-on | Sybil resistance from one-account-per-person is something Web2 poll tools cannot offer (OPPORTUNITY_ANALYSIS §3) |
| Fully Mainnet-compatible today | Only U2A payments; Pi auth only; no redirects; minimal data (S4, S6) |
| PiNet fits naturally | Poll pages are public and readable without login; auth is requested only at the vote/create action, which is exactly the behaviour PiNet requires (S7) |
| Distribution built in | Every poll is a shareable link with a preview card; each creator is a distribution channel |
| Feasible solo in 22 days | Small data model, standard stack, no content production, no external data seeding |
| Highest weighted score | 8.15 vs. 6.65 for the next best (strategic estimates, IDEA_EVALUATION §2) |
| Room to grow | Polls → reviews → group decisions → community governance signals, with the same identity model |

---

## 3. The "remove Pi" test

A product passes if removing Pi breaks its core value.

| Remove… | What happens | Pass? |
|---|---|---|
| **Pi authentication** | Votes come from anonymous or email accounts; one person can vote many times; results lose their meaning. The core promise ("every vote is a real person") disappears. | **Pass** — core value gone |
| **Pi payments** | Posting is free; the public feed fills with spam and low-effort polls; there is no revenue to run the service. | **Pass** — anti-spam filter and business model gone |
| **PiNet** | Shared links only work in Pi Browser; non-Pioneers who click a link in Telegram or X see nothing. Growth loop breaks. (Also a hackathon requirement.) | **Pass** — distribution weakened |

---

## 4. Rejected alternatives

| Alternative | Score | Why rejected |
|---|---|---|
| Human-verified reviews directory for Pi apps | 6.65 | Purpose is linking out to other apps (redirect rule risk); low retention; unclear revenue. Kept as a possible later Headcount feature. |
| Local community noticeboard | 6.25 | Weaker identity dependence; needs local density to be useful. |
| Daily puzzle game with Pi cosmetics | 5.80 | Pi not essential; crowded category. |
| AI document/translation helper | 5.55 | Pi is only a payment rail; AI API costs; crowded. |
| Pi merchant map | 5.25 | Already exists in the ecosystem; data-seeding burden. |
| Group expense splitting | 5.15 | Settlement needs P2P/A2U; without it, a calculator. |
| Micro-courses | 5.05 | Content production job; instructor payouts need A2U. |
| Creator tip pages | 4.95 | Blocked: payouts to creators need A2U. |
| Event ticketing | 4.85 | Organiser payouts need A2U; episodic use. |
| SoloHost local AI agent | 4.80 | Early-beta platform; different track; high technical risk. |
| Freelance gig marketplace | 4.60 | Escrow/payouts need A2U; disputes; crowded. |

---

## 5. Risks and mitigations

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | Ecosystem listing is slow, so the PiNet subdomain (required) cannot be registered before the deadline | Medium | High | Start Mainnet app registration and listing request by Dec 23–26. Build all pages logged-out-readable from day one so PiNet works as soon as the subdomain exists. Document status honestly in the submission if still pending. |
| R2 | Incoming wallet approval for U2A is slow | Medium | High | Set up the wallet as early as possible. Keep a config flag to run the posting fee in sandbox/Testnet for the demo, and say so clearly. |
| R3 | Judges see polls as too simple | Medium | Medium | Lead the demo with the problem (botted polls) and the Pi-specific answer. Show blind results, the stamp interaction, PiNet preview cards, notification on close. Polish over breadth. |
| R4 | Cold start — empty feed at judging time | High | Medium | Developer posts real questions; invite real community admins to post. Never seed fake votes or accounts. |
| R5 | Abusive or prohibited poll content | Medium | High | Report button; auto-hide after a threshold of reports; admin review queue; posting fee raises the cost of abuse. |
| R6 | Overclaiming identity guarantees | Low | High | Claim only "one vote per Pi account". Never claim every voter is KYC-verified — the SDK does not expose KYC status. |
| R7 | Notifications scope does not work on Mainnet (D2 in research) | Medium | Low | Treat notifications as an enhancement; the results page works without them. |
| R8 | Holiday period (Christmas, New Year) slows Pi Core Team reviews and community response | High | Medium | Front-load every step that needs a third party (registration, KYC, portal, listing). |
| R9 | Solo developer illness/time loss | Low–Medium | High | Submit by Jan 4, leaving a full day of buffer; keep scope to MVP. |

---

## 6. Reversibility

| Element | Reversible? | Cost to change |
|---|---|---|
| Product idea | Until ~Dec 18 | After the core build week, switching means abandoning most code. The stack (Next.js + Pi SDK + Postgres) would carry over to the noticeboard or reviews ideas. |
| Name "Headcount" | Until domain purchase and logo | Low before purchase; moderate after. Check trademark/name conflicts before buying. |
| Fee amounts | Always | Config values. |
| Visual direction | Until ~Dec 27 | Moderate; design tokens centralised. |
| Mainnet registration details | Partly | App name and URL in the portal may be hard to change after listing; decide them carefully. |

---

## 7. Additional hackathon entries

**Recommendation: submit one app.**

- Judging rewards completeness, UX polish and real engagement (S1). Splitting 22 days across two products lowers the quality of both.
- The Community Engagement Awards (150,000 USDT, up to 2 teams) are judged partly on real user engagement and retention. Concentrating all community effort on one app is the only realistic path for a solo developer.
- A second entry is worth considering **only if** all of the following hold by about **December 30**: Headcount is live on Mainnet, its listing and PiNet subdomain are submitted, the demo video is drafted, and the second idea is fully independent, cheap (under ~2 days) and does not compete with Headcount for the same users. Even then, the better use of spare time is real-user testing and polish of Headcount.
