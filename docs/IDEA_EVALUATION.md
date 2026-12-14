# Idea Evaluation

Date: 2026-12-14. Inputs: `PI_ECOSYSTEM_RESEARCH.md`, `OPPORTUNITY_ANALYSIS.md`.

**All scores are strategic estimates** by the developer team, made before any user testing. They are a structured way to compare options, not measurements. The team that scored them also prefers the winning idea, so treat the margin with some scepticism; the reasoning in section 3 matters more than the decimals.

---

## 1. Scoring model

Each idea is scored 1–10 on eight criteria. The weights reflect the official judging criteria (S1) plus what a solo developer needs to finish in 22 days.

| Criterion | Weight | What a 10 means |
|---|---|---|
| Real user problem | 15% | A frequent, painful problem people already try to solve |
| Pi ecosystem utility | 20% | Removing Pi breaks the product; Pi identity and/or payments are the core loop |
| Mainnet compliance | 15% | Works fully on Mainnet today: no A2U, no redirects, Pi-only auth and payments, no branding issues |
| Innovation | 15% | Distinctive; not a copy of an existing Pi app or a common hackathon idea |
| Feasibility (solo, 22 days) | 10% | One developer can build, test and polish it in time |
| Retention | 10% | A built-in reason to come back |
| UI/UX & demo | 5% | Easy to make beautiful and to explain in a 3-minute video |
| Sustainability | 10% | A plausible revenue model using U2A Pi payments |

Weighted total = Σ (score × weight). Maximum 10.00.

---

## 2. Scores

Sorted by weighted total. Column abbreviations: Prob = Real user problem, PiU = Pi ecosystem utility, MC = Mainnet compliance, Inn = Innovation, Feas = Feasibility, Ret = Retention, UX = UI/UX & demo, Sus = Sustainability.

| # | Idea | Prob (15%) | PiU (20%) | MC (15%) | Inn (15%) | Feas (10%) | Ret (10%) | UX (5%) | Sus (10%) | **Weighted** |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Headcount** — sybil-resistant polls, one vote per Pi account | 8 | 9 | 9 | 8 | 8 | 7 | 8 | 7 | **8.15** |
| 2 | Human-verified reviews directory for Pi apps | 7 | 8 | 6 | 7 | 7 | 5 | 7 | 5 | **6.65** |
| 3 | Local community noticeboard | 6 | 7 | 7 | 5 | 7 | 6 | 7 | 5 | **6.25** |
| 4 | Daily puzzle game with Pi cosmetics | 4 | 5 | 8 | 4 | 7 | 8 | 8 | 5 | **5.80** |
| 5 | AI document/translation helper paid in Pi | 7 | 4 | 7 | 4 | 7 | 5 | 7 | 5 | **5.55** |
| 6 | Pi merchant map | 6 | 7 | 7 | 2 | 6 | 4 | 6 | 3 | **5.25** |
| 7 | Group expense splitting | 6 | 4 | 6 | 4 | 7 | 6 | 7 | 3 | **5.15** |
| 8 | Micro-courses paid in Pi | 6 | 5 | 6 | 3 | 5 | 5 | 6 | 5 | **5.05** |
| 9 | Creator tip pages | 7 | 6 | 3 | 4 | 6 | 4 | 7 | 3 | **4.95** |
| 10 | Event ticketing | 6 | 6 | 4 | 5 | 4 | 3 | 6 | 4 | **4.85** |
| 11 | SoloHost local AI agent | 5 | 5 | 5 | 7 | 3 | 4 | 5 | 3 | **4.80** |
| 12 | Freelance gig marketplace | 7 | 6 | 3 | 3 | 3 | 5 | 5 | 4 | **4.60** |

Worked check for row 1: 8×0.15 + 9×0.20 + 9×0.15 + 8×0.15 + 8×0.10 + 7×0.10 + 8×0.05 + 7×0.10 = 1.20 + 1.80 + 1.35 + 1.20 + 0.80 + 0.70 + 0.40 + 0.70 = **8.15**.

---

## 3. Rationale per idea

### 1. Headcount — sybil-resistant polls (8.15)
- **Problem (8):** Online polls are routinely botted or stuffed with duplicate accounts; community admins have no cheap way to get answers from distinct real people.
- **Pi utility (9):** Remove Pi auth and the poll loses its sybil resistance — the core value. Remove Pi payments and spam floods the feed, because the posting fee is the spam filter. Not 10 because the SDK does not expose KYC status, so the claim is "one vote per Pi account".
- **Compliance (9):** U2A only (posting fee, boost), Pi auth only, no external redirects, minimal data (username + Pi UID). Not 10: user-generated content needs moderation, and the PiNet requirement depends on Ecosystem listing.
- **Innovation (8):** No established general-purpose polling app found in the Pi ecosystem (search not exhaustive). The distinctive part is the combination of one-vote-per-Pi-account, fee-as-spam-filter, one tally shared across platforms via PiNet, and reveal-at-close notifications. Polls in general are not new, and blind-until-vote results already exist in Telegram and X polls.
- **Feasibility (8):** Small data model (users, polls, options, votes, payments, reports, events). Standard Next.js + Postgres.
- **Retention (7):** Results reveal at close + notification; creators return to check polls. Depends on a steady flow of new questions.
- **UX (8):** One-question-per-screen UI demos well; the "stamp" vote interaction is memorable.
- **Sustainability (7):** Posting fee + boost. Small per-transaction amounts; volume-dependent.

### 2. Human-verified reviews directory for Pi apps (6.65)
- Strong identity angle (one review per Pi account) and clear ecosystem value.
- **Compliance risk (6):** The product's purpose is pointing users to other apps, which brushes against the "no redirects to external sites" rule; reviews of other developers' apps can create disputes.
- Low retention (people review rarely). Revenue is unclear (charging to review discourages reviews; charging developers to be listed looks pay-to-play).
- **Strongest alternative.** Could later become a Headcount feature ("rate this app" polls).

### 3. Local community noticeboard (6.25)
- Real need for local Pi groups to post meetups, offers and announcements; posting fee works as with Headcount.
- Weaker identity angle — a noticeboard benefits from real accounts but does not depend on them the way a vote count does.
- Needs density in one location to be useful; cold-start is worse than polls.

### 4. Daily puzzle game with Pi cosmetics (5.80)
- Good retention and demo value; compliant (cosmetics via U2A).
- Weak problem and weak Pi utility: remove Pi and it is still a puzzle game. Crowded (a game placed 3rd in 2025).

### 5. AI document/translation helper (5.55)
- Real problem, easy to build. But Pi is only the payment rail (PiU 4). Ongoing AI API cost against small Pi revenue. Many entrants will build AI tools.

### 6. Pi merchant map (5.25)
- Merchant discovery already exists in the ecosystem (Innovation 2). Requires data seeding across cities; revenue unclear. Specific existing apps are not named here because none were verified.

### 7. Group expense splitting (5.15)
- Useful, but settlement between friends would need P2P/A2U, which the app cannot mediate on Mainnet; without settlement it is a calculator. Pi adds little (PiU 4).

### 8. Micro-courses paid in Pi (5.05)
- First-party content is compliant, but producing quality course content is a content job, not a software job. Third-party instructors need payouts (A2U).

### 9. Creator tip pages (4.95)
- **Blocked:** tips paid via U2A land in the app wallet, not the creator's. Paying creators out needs A2U, which is not broadly available on Mainnet. Compliance 3.

### 10. Event ticketing (4.85)
- Organisers need to receive ticket revenue (payouts → A2U). Episodic use, low retention. Check-in and fraud prevention add scope.

### 11. SoloHost local AI agent (4.80)
- Interesting and less crowded, but SoloHost is in early beta, the track rules are less documented, and the product would not use Pi Browser distribution, Pi auth or payments in the same way. Highest platform risk for one developer.

### 12. Freelance gig marketplace (4.60)
- Real problem, but escrow and payouts require A2U; disputes require operations a solo developer cannot staff. Crowded category.

---

## 4. Call-outs

| Call-out | Idea | Why |
|---|---|---|
| **Strongest overall** | Headcount (8.15) | Highest Pi utility and compliance; Pi identity *is* the product; small, polishable scope; natural U2A revenue. |
| **Strongest alternative** | Human-verified reviews directory for Pi apps (6.65) | Same identity advantage; held back by redirect/listing risk, low retention and unclear revenue. Better as a later Headcount feature than a separate entry. |
| **Riskiest** | Freelance gig marketplace (4.60) — with SoloHost local AI agent (4.80) a close second | Marketplace: core loop blocked by A2U, disputes, crowding. SoloHost: early-beta platform, unclear track rules, heavy technical scope. |
| **Most feasible for one developer** | Headcount (Feasibility 8) | Smallest complete loop with the fewest external dependencies. Tied on raw build effort with the puzzle game, AI helper and noticeboard (7), but has the fewest content or data-seeding needs. |

---

## 5. Sensitivity check

To test whether the result depends on the weights:

- **Equal weights (12.5% each):** Headcount averages 8.00; the reviews directory 6.50; the noticeboard 6.25; the puzzle game 6.13. Order at the top unchanged.
- **Drop Pi utility to 10% and raise Feasibility to 20%:** Headcount 8.05, reviews directory 6.55. Headcount still leads; its feasibility score (8) is the highest in the set.
- **What would change the decision:** evidence that a well-used Pi polling app already exists (would cut Innovation to ~4 and the total to ~7.55 — still first, but the margin shrinks), or a finding that UGC apps face long listing reviews (would cut Compliance). Both are tracked as open questions Q10 and Q11 in `PI_ECOSYSTEM_RESEARCH.md`.
