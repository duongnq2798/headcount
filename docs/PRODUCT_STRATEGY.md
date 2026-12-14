# Product Strategy — Headcount

Date: 2026-12-14. Working name: **Headcount**. Domain: [TO BE FILLED].

**Tagline options**
- "Polls where every vote is a real person."
- "One Pi account, one vote."

**Compatibility statement** (allowed wording per Pi trademark guidelines, S5): "This app works on the Pi Network."

---

## 1. Problem

Online polls are easy to manipulate. One person with several accounts, or a script, can swing a Telegram poll, an X poll, a Strawpoll or a Google Form. Community organisers know this, so they discount poll results — or stop asking.

Pi communities have the same problem: local Pi groups choosing a meetup venue, merchants asking what customers want, app developers asking which feature to build next, creators asking their audience. None of them has a cheap, trustworthy way to ask a question and get an answer from distinct real people.

Pi is different: accounts are one per person by Pi's rules, and many are KYC-verified. A poll that counts one vote per Pi account is much harder to stuff than any Web2 poll. The Pi SDK does not expose whether a given account is KYC-verified, so Headcount claims **"one vote per Pi account"** — never "every voter is KYC-verified".

---

## 2. Personas

### Primary — Community organiser
| | |
|---|---|
| Who | Admin of a local Pi meetup group, or moderator of a Pi-focused Telegram or Facebook group |
| Goal | Make group decisions (dates, venues, topics) and take the temperature of members |
| Today | Uses Telegram or Facebook polls; suspects duplicate accounts; members outside the platform cannot vote |
| Pain | Results can be gamed; no way to show members that results are fair |
| What Headcount gives | A link they can paste into any group; one vote per Pi account; results that cannot be bandwagoned; a notification to voters when results are in |

### Secondary — Pi app developer
| | |
|---|---|
| Goal | Ask users which feature to build next, or which design they prefer |
| Pain | Feedback forms collect noise; no way to know responses are from distinct Pioneers |
| What Headcount gives | Fee-gated, sybil-resistant feedback polls; own-poll analytics |

### Secondary — Merchant accepting Pi
| | |
|---|---|
| Goal | Ask customers what products, hours or prices they want |
| What Headcount gives | A quick public or unlisted poll shared with customers |

### Secondary — Creator
| | |
|---|---|
| Goal | Engage an audience with questions; prove results are real |
| What Headcount gives | Shareable polls with preview cards; blind results that create a reveal moment |

### Everyday Pioneer (the voter)
| | |
|---|---|
| Goal | Have a say; see what other real people think |
| What Headcount gives | Free voting; results revealed after voting; notification when a poll closes; a feed of questions worth answering |

---

## 3. Alternatives and why they fail on sybil resistance

| Alternative | Strengths | Sybil weakness | Other limits for Pi communities |
|---|---|---|---|
| Telegram polls | Built into the group; zero friction; results shown after voting | One vote per Telegram account; accounts are cheap to create | Only members of that group can vote; a poll cannot be shared across groups and platforms as one tally |
| X (Twitter) polls | Huge reach; results shown after voting | Bot and duplicate accounts are a long-standing problem | Few options, short maximum duration, text-only; only X users can vote |
| Google Forms | Flexible questions | Restricting to one response requires a Google login; Google accounts are cheap to create; without restriction, unlimited responses | Not Pi-native; collects more data than needed |
| Strawpoll and similar | Fast, no login | IP/cookie-based duplicate checks are easy to bypass | Not Pi-native; ad-supported |
| **Headcount** | Pi-native; shareable anywhere via PiNet | One vote per Pi account, database-enforced; Pi accounts are one per person | Voters need a Pi account and Pi Browser to vote (this is the point) |

---

Note: hiding results until you vote is not new — Telegram and X polls already do it (based on general product knowledge; re-check before citing). Headcount's difference is not the blind reveal by itself but the combination: one vote per Pi account, a posting fee that filters spam, one tally that works across every group and platform the link is shared to, and a reveal-at-close notification.

## 4. Value proposition

**For** Pi community organisers, developers, merchants and creators **who** need answers they can trust, **Headcount** is a poll app **that** counts one vote per Pi account and keeps results hidden until you vote. **Unlike** Telegram, X or Google Forms polls, results cannot be cheaply stuffed with duplicate accounts.

For voters: free, fast, and you get to see what real people think — after you've said what you think.

---

## 5. User journey

| # | Stage | What happens | Pi touchpoint |
|---|---|---|---|
| 1 | **Discover** | A Pioneer sees a Headcount link in a Telegram/Facebook/X post. The preview card shows the question, a tally of votes and the closing time. Or they find Headcount in the Pi Browser app directory. | PiNet OG/Twitter card |
| 2 | **Understand** | The poll page opens (Pi Browser, or any browser via PiNet). It shows the question, options, vote count, time left, and one line: "One Pi account, one vote. Results revealed after you vote." | PiNet logged-out view |
| 3 | **Explore** | Without signing in, they can browse the public feed, the Featured rail and closed polls with full results. | PiNet logged-out view |
| 4 | **Authenticate when needed** | They tap an option. Only now is sign-in requested. In a standard browser (PiNet), they are guided to open the poll in Pi Browser, because calling `Pi.authenticate` ends the PiNet session (S7). In Pi Browser, one tap signs in. | `Pi.authenticate` (username, payments, in_app_notifications) → server verifies `/v2/me` → session cookie |
| 5 | **Complete task** | The vote is recorded (one per Pi account; duplicate attempts are rejected by a unique constraint). A stamp animation marks the ballot, then the current results are revealed. | — |
| 6 | **Pi usage** | To ask their own question they create a poll and pay the posting fee (default 0.5 π). Optionally boost for 2 π. Payment approval and completion happen server-side; receipts appear in their profile. | U2A payment: `createPayment` → server approve → user signs → server complete |
| 7 | **Feedback** | They share the poll via the Pi share dialog (or Web Share / copy link elsewhere). They can report a poll. They can vote on the public "What should Headcount build next?" poll. | `Pi.openShareDialog` |
| 8 | **Reason to return** | When a poll they voted in or created closes, they get "Results are in." Creators return to see their poll's tally and turnout over time. New questions appear in the feed. | `POST /v2/in_app_notifications/notify` |

---

## 6. Scope

### MVP (must ship by Jan 4, 2027)

| Area | Included |
|---|---|
| Auth | Pi sign-in; server-side `/v2/me` verification; session cookie; sign-out |
| Polls | Create (question, 2–6 options, duration 1h–7d, public/unlisted); poll page; public feed (newest, closing soon); closed polls |
| Voting | One vote per Pi account per poll, DB-enforced; votes immutable; blind results until vote or close |
| Payments | Posting fee (U2A); Boost (U2A, 24h Featured); incomplete-payment recovery; receipts |
| Notifications | "Results are in" for creators and voters when a poll closes (best effort, within rate limit) |
| Sharing | `Pi.openShareDialog` in Pi Browser; Web Share / copy link elsewhere; OG preview cards per poll |
| PiNet | All read pages work logged-out; auth requested only on vote/create; guidance to open Pi Browser |
| Safety | Report button; auto-hide after report threshold; admin review page; basic content rules |
| Profile | My polls; my votes (private to the user); payment receipts |
| Analytics | First-party event table; no third-party trackers |
| Legal | Privacy policy and terms pages |

### Later (not in hackathon scope)

| Feature | Notes |
|---|---|
| Follow questions / topics | Notify when a followed creator posts |
| Verified organisation pages | For Pi communities, merchants, app developers; paid in Pi |
| Private group polls | Invite-only; for group admins |
| CSV export of results | Aggregate only; no voter identities |
| Rated/ranked choice, multi-select | More question types |
| Rewarded ad to waive the posting fee | Only if Headcount becomes eligible for the Pi Ad Network |
| Localisation | Vietnamese first, then other community languages |
| Comments | Only with moderation capacity |

---

## 7. Monetisation

All prices in Pi. U2A only, which Mainnet supports today (S6). Voting is always free.

| Stream | Price (default) | Purpose | When |
|---|---|---|---|
| Posting fee | 0.5 π per poll (configurable) | Anti-spam filter; core revenue | MVP |
| Boost | 2 π for 24h in the Featured rail | Optional reach; revenue | MVP |
| Verified organisation page | [TO BE DECIDED] | Trust badge, branded page | Later |
| Private group polls | [TO BE DECIDED] | Admin tool | Later |
| CSV export | [TO BE DECIDED] | Developer/merchant tool | Later |
| Rewarded ad to waive the fee | Ad revenue replaces fee | Accessibility for users without Pi to spare | Later, only if eligible |

No revenue projections are made: there are no users yet. Revenue figures in any submission stay as [TO BE FILLED] until there is real data.

---

## 8. Retention mechanisms

| Mechanism | How it works | Metric |
|---|---|---|
| Blind results + reveal at close | Voters cannot see results until they vote; the full result is only final when the poll closes | Share of voters who return to a closed poll |
| "Results are in" notification | Sent to the creator and voters when a poll closes | Notification → poll page visits |
| Own-poll analytics | Creators see votes over time and where votes came from (Pi Browser vs. PiNet referrals, aggregate only) | Creator return rate |
| Fresh questions | Public feed sorted by newest and closing soon; Featured rail | Polls viewed per session |
| Follow questions (later) | Follow creators/topics | — |

---

## 9. Long-term direction

Headcount's long-term aim is to become **community decision infrastructure for the Pi ecosystem**: the standard way for Pi communities to ask a question and get an answer that counts each person once.

- **App-developer feedback.** Pi app developers poll their users before building features.
- **Local community governance signals.** Local Pi groups use Headcount polls to decide meetups, rules and priorities.
- **Merchant and creator research.** Lightweight, trustworthy market questions.
- **Reviews and ratings.** One rating per Pi account, built on the same identity model.

These are non-binding signals, not formal governance. Headcount does not claim to run elections.
