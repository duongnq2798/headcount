# Execution Roadmap — Headcount

Date: 2026-12-14 (Day 0). Solo developer, Vietnam (UTC+7), TypeScript, AI-assisted.

**Deadline:** January 5, 2027, 11:59 PM PST = **January 6, 2027, 07:59 UTC = January 6, 2027, 14:59 Vietnam time**.
**Target submit:** Monday **January 4, 2027**, leaving Jan 5 as a full buffer day.

Legend: **[H]** = only the human developer can do this (identity, Pi Browser-only portal, money, final submission, voice). **[A]** = can be done by the developer with AI assistance. Items marked [H] are on the critical path; do them the day they are scheduled.

---

## 1. Phases

| Phase | Dates | Outcome |
|---|---|---|
| 0. Research & strategy | Dec 14 (done) | `docs/` strategy set |
| 1. Core build | Dec 14–20 | Polls, voting, feed, blind results, profile, reports, analytics running locally |
| 2. Pi integration & sandbox testing | Dec 18–23 | Pi sign-in, U2A payments, incomplete-payment recovery, notifications tested in Pi Browser sandbox |
| 3. Deploy & Mainnet registration | Dec 21–26 | Production deploy on own domain; domain verified; Mainnet app registered; wallet set up; listing + PiNet subdomain requested |
| 4. Visual polish & accessibility | Dec 24–29 | Ballot-paper design complete; stamp interaction; accessibility pass |
| 5. Real-user testing & soft launch | Dec 27–31 | 5+ real Pioneers test; fixes; first real polls |
| 6. Midpoint submission | Date per registrant email ([TO BE FILLED]); planned Dec 29 if no date is given | Midpoint package sent |
| 7. Submission package | Jan 1–4 | Description, logo, preview images, privacy policy, demo video, submission |
| 8. Buffer | Jan 5 | Nothing planned |

---

## 2. Day-by-day plan

| Date | Day | Phase | Developer tasks [A] | Human-only tasks [H] | Done when |
|---|---|---|---|---|---|
| Dec 14 | Mon | 0/1 | Strategy docs; project scaffold (Next.js App Router, TypeScript, Drizzle, Postgres) | Register for the hackathon at developers.minepi.com/hackathon/register; read terms for country eligibility (Vietnam) and existing-app rules; confirm KYC status | Registered; open questions Q1, Q2 answered or logged |
| Dec 15 | Tue | 1 | DB schema: users, polls, options, votes (unique poll+user), payments, reports, events; migrations; seed script for **local dev only** | Pick final name after a quick conflict search; **buy domain** (must not start with "pi"); start KYC if not complete | Schema migrated locally; domain owned |
| Dec 16 | Wed | 1 | Poll create (without payment), poll page, public feed (newest, closing soon), closed polls; blind-results rule | **Create a sandbox/Testnet app in the Developer Portal in Pi Browser**; get API key; set sandbox URL | Polls work end-to-end locally |
| Dec 17 | Thu | 1 | Profile (my polls, my votes, receipts placeholders); report button + auto-hide threshold; admin review page | — | Moderation loop works locally |
| Dec 18 | Fri | 1/2 | Pi SDK init (sandbox flag), `Pi.authenticate`, server `/v2/me` verification, session cookie; vote endpoint gated by session | Open sandbox app in Pi Browser; confirm sign-in | Sign-in works in sandbox |
| Dec 19 | Sat | 1/2 | U2A payments: `createPayment`, server approve (Key auth), complete with `txid`; `onIncompletePaymentFound` recovery; posting fee gates poll publishing | Test a sandbox payment in Pi Browser | Paid poll publishes in sandbox |
| Dec 20 | Sun | 1/2 | Boost (24h Featured rail); poll close job; "results are in" notifications (feature-detected); first-party analytics events; OG metadata + generated preview images per poll | — | Core feature set complete |
| Dec 21 | Mon | 2/3 | Automated tests: vote uniqueness, blind-result visibility, payment state machine, report auto-hide; deploy to production host | Full sandbox walkthrough in Pi Browser on a real phone | Tests pass; production URL serves app |
| Dec 22 | Tue | 2/3 | Fix sandbox bugs; logged-out behaviour for PiNet (no auth on read pages; hand-off screen to Pi Browser on vote) | Point domain DNS to host | Domain serves app over HTTPS |
| Dec 23 | Wed | 2/3 | Serve `validation-key.txt` at domain root | **Register Mainnet app in Developer Portal (Pi Browser)**; **domain verification**; **generate app wallet keypair and store the seed offline**; **set up/request Incoming wallet approval** | Mainnet app registered; wallet requested |
| Dec 24 | Thu | 3/4 | Privacy policy and terms pages; content rules page; visual polish begins (typography, colour tokens) | Complete the Developer Portal app checklist | Checklist complete |
| Dec 25 | Fri | 4 | Light day: stamp interaction, reduced-motion fallback | — | — |
| Dec 26 | Sat | 3/4 | Accessibility pass (contrast, labels, focus, 360px width, Vietnamese diacritics in chosen fonts) | **Request Ecosystem listing; request PiNet subdomain** as soon as the portal allows | Listing requested |
| Dec 27 | Sun | 5 | Prepare tester guide (5 tasks: open, vote, create, share, find results) | **Recruit 5+ real Pioneers** to test in Pi Browser | Testers confirmed |
| Dec 28 | Mon | 5 | Fix top issues from testers | Run a **Mainnet payment test** if wallet approved | Top issues fixed |
| Dec 29 | Tue | 5/6 | Soft launch: first real public polls; midpoint package | **Send midpoint submission** (if the email gives a different date, follow it) | Midpoint sent |
| Dec 30 | Wed | 5 | Iterate on feedback; **decision point:** second app? (default no — see `PRODUCT_SELECTION.md` §7) | Ask community admins to run real polls | Decision recorded |
| Dec 31 | Thu | 5 | Verify PiNet (if granted): logged-out browsing, OG cards on X/Telegram/Facebook | Follow up on listing/PiNet status | PiNet verified or status logged |
| Jan 1 | Fri | 7 | English app description; preview images (real screenshots); logo per trademark guidelines | Approve name/logo/description | Copy and images ready |
| Jan 2 | Sat | 7 | Demo video script (≤3 min) and screen captures from the real app | — | Script + captures done |
| Jan 3 | Sun | 7 | Edit video; captions | **Record voiceover**; **upload video publicly** | Public video link |
| Jan 4 | Mon | 7 | Final QA on production in Pi Browser and via PiNet; fill submission metrics from analytics (or leave blank) | **Submit** (one member submits; team list = solo) | **Submitted** |
| Jan 5 | Tue | 8 | Buffer — fix only critical issues; do not change the submitted app's core behaviour | Confirm submission received | — |
| Jan 6 | Wed | — | Deadline passed at 14:59 Vietnam time. Keep the app running; reply to users | — | — |

### Demo video outline (≤3:00)

| Time | Content |
|---|---|
| 0:00–0:25 | Problem: polls can be stuffed with duplicate accounts |
| 0:25–0:45 | Answer: one Pi account, one vote. The "remove Pi" test in one sentence |
| 0:45–1:30 | Open a shared link in a normal browser (PiNet) → preview card → hand-off to Pi Browser → sign in → vote → stamp → reveal |
| 1:30–2:10 | Create a poll → pay posting fee in Pi → share via Pi share dialog → optional Boost |
| 2:10–2:35 | Poll closes → "Results are in" notification → results page; report/moderation briefly |
| 2:35–3:00 | Mainnet compliance (Pi auth only, Pi-only payments, minimal data), current status in real numbers or "just launched", what's next |

---

## 3. Critical path

```
Registration + KYC (Dec 14–15)
  → Domain (Dec 15)
  → Sandbox app (Dec 16) → Pi auth (Dec 18) → Payments (Dec 19)
  → Production deploy (Dec 21–22)
  → Mainnet app + domain verification + wallet (Dec 23)
  → Listing request (Dec 26)
  → PiNet subdomain (after listing — date unknown)
  → Submission (Jan 4)
```

The only step not under the developer's control is the time between the listing request and the PiNet subdomain. Everything before it is scheduled early to give that step the most time.

---

## 4. Risks

| # | Risk | Likelihood | Impact | Early warning | Mitigation | Fallback |
|---|---|---|---|---|---|---|
| K1 | **Ecosystem listing delay blocks the PiNet subdomain** (PiNet is a submission requirement) | Medium–High (holidays) | High | No listing response by Dec 30 | Request listing by Dec 26; make every read page work logged-out from day one so PiNet works the moment the subdomain is granted | Submit with listing status documented honestly; show logged-out browsing on the production domain; follow up in developer channels |
| K2 | **Incoming wallet approval latency** delays Mainnet U2A payments | Medium | High | Not approved by Dec 28 | Request on Dec 23; keep sandbox payments fully working | Demo payments in sandbox, clearly labelled; configurable fee flag |
| K3 | **Pi Browser-only testing** slows debugging (SDK only works in Pi Browser) | High | Medium | Bugs that only reproduce on phone | Build a local mock of the Pi SDK for UI work; keep a debug log panel visible only to the admin account; test on a real phone daily from Dec 18 | — |
| K4 | **Holiday period** (Dec 24–Jan 1): slower Pi Core Team reviews, testers less available | High | Medium | Slow replies | Front-load all third-party steps to before Dec 24; recruit testers before Dec 27 | Fewer testers; rely on community admins |
| K5 | KYC not complete for the developer | Low–Medium | High | Status not "verified" by Dec 20 | Check on Dec 14 | Cannot list on Mainnet without it — escalate immediately |
| K6 | Country eligibility (Vietnam) unclear | Unknown | High | Terms unclear | Read terms on Dec 14; ask organisers | — |
| K7 | Notifications scope fails on Mainnet | Medium | Low | API error in testing | Feature-detect; results page works without notifications | Drop from demo |
| K8 | Scope creep | Medium | Medium | Core loop not done by Dec 20 | MVP list in `PRODUCT_STRATEGY.md` §6 is fixed; anything else goes to "Later" | Cut Boost before cutting quality |
| K9 | Abusive content during soft launch | Medium | Medium | Reports | Report + auto-hide + admin review in place before Dec 29 | Temporarily make new polls unlisted-by-default |
| K10 | Developer illness/time loss | Low–Medium | High | — | Jan 5 buffer; submit Jan 4 | Submit earlier with what works |
| K11 | Midpoint requirements differ from assumptions | Medium | Medium | Registrant email | Read the email the day it arrives | Re-plan Dec 28–30 |

---

## 5. Human-only checklist

| # | Task | Date | Done |
|---|---|---|---|
| H1 | Register for the hackathon | Dec 14 | [ ] |
| H2 | Confirm eligibility (country, new-app rules) | Dec 14 | [ ] |
| H3 | Confirm/complete developer KYC | Dec 14–15 | [ ] |
| H4 | Buy domain (not starting with "pi") | Dec 15 | [ ] |
| H5 | Create sandbox app in Developer Portal (Pi Browser) | Dec 16 | [ ] |
| H6 | Point DNS to host | Dec 22 | [ ] |
| H7 | Register Mainnet app; verify domain | Dec 23 | [ ] |
| H8 | Generate app wallet keypair; store seed offline; never share it with AI tools or commit it | Dec 23 | [ ] |
| H9 | Request Incoming wallet approval | Dec 23 | [ ] |
| H10 | Complete app checklist | Dec 24 | [ ] |
| H11 | Request Ecosystem listing and PiNet subdomain | Dec 26 | [ ] |
| H12 | Recruit testers; contact community admins | Dec 27 | [ ] |
| H13 | Midpoint submission | Dec 29 or per email | [ ] |
| H14 | Approve name, logo, description | Jan 1 | [ ] |
| H15 | Record voiceover; upload public demo video | Jan 3 | [ ] |
| H16 | Final submission | Jan 4 | [ ] |

The detailed submission checklist is maintained separately in `SUBMISSION_CHECKLIST.md`.
