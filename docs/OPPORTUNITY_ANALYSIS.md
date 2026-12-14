# Opportunity Analysis

Date: 2026-12-14. Inputs: `PI_ECOSYSTEM_RESEARCH.md` (source IDs S1–S15 refer to its register).

Purpose: find where a solo developer can build something in 22 days that (a) solves a real need, (b) is only possible or much better because of Pi, and (c) survives the Mainnet constraints. This is a strategic assessment, not market research with user interviews. "Crowded" judgements are based on general knowledge of the Pi ecosystem and the 2025 winner list (S13, S14); no specific competing Pi apps are named because none were verified.

---

## 1. Three filters

Every category below is tested against three filters.

1. **A2U filter.** A2U (app-to-user) payments are "currently available only for testnet apps and selected mainnet apps" (S6). Any product whose loop requires the app to pay out to users — sellers, creators, freelancers, winners, organisers — is blocked or weakened on Mainnet. The app can only take money (U2A) and must deliver value itself.
2. **Crowding filter.** Categories that every Pi hackathon attracts (marketplaces, games, merchant tools) are harder to stand out in on criterion 6 (uniqueness).
3. **Identity filter.** Where does "one Pi account per person, many KYC-verified" (S4) create value that a Web2 product cannot copy? This is Pi's unfair advantage and maps directly to criterion 2 (Pi utility).

---

## 2. Category assessment

Legend: **Blocked** = core loop needs A2U on Mainnet. **Weakened** = workable only in a reduced form. **Open** = not affected.

| Category | Underserved need | A2U impact | Crowding | Pi identity advantage | Verdict |
|---|---|---|---|---|---|
| **Marketplaces** (goods, services, freelance) | Trustworthy places to trade for Pi | **Blocked** — the app cannot pay sellers or release escrow; only off-app P2P settlement, which removes the app's role in the transaction | High — the most common Pi app idea | Medium — seller reputation helps, but the payment loop is the product | Avoid |
| **Games** | Fun reasons to open Pi daily | Weakened — no prize payouts; cosmetics and unlocks via U2A are fine | High — a game placed 3rd in 2025 (S13) | Low — identity adds little beyond leaderboard fairness | Feasible but hard to stand out |
| **Social** | Places to talk where accounts are real people | Open | Medium — a privacy-first social app won 1st in 2025 (S13) | **High** — one-account-per-person reduces fake accounts and bots | Promising if narrowly scoped |
| **Creator tools** (tips, paid content, memberships) | Creators earning Pi | **Blocked** for tips/payouts (money would land in the app wallet, not the creator's); subscriptions are Testnet-only (S1) | Medium | Medium | Avoid |
| **Education** (micro-courses) | Learning content paid in Pi | Weakened — first-party content is fine; third-party instructors need payouts | Medium | Low | Content-heavy; poor fit for 22 days |
| **AI tools** (translation, summarising, document help) | Useful AI paid per use in Pi | Open (U2A per use) | Rising — easy to build, many will | **Low** — Pi is only a payment rail; removing Pi leaves the product intact | Weak on criterion 2 |
| **Business tools** (loyalty, invoicing, POS) | Merchants accepting Pi | Weakened — loyalty points are fine; merchant payouts are not app-mediated | Medium–High — a loyalty app placed 2nd in 2025 (S13) | Medium | Crowded after 2025 |
| **Community infrastructure** (polls, noticeboards, governance signals, reviews) | Communities need trustworthy ways to ask questions, decide and coordinate | Open — value is the service itself; U2A fees fit naturally | **Low** — no established general-purpose polling app found (S15, not exhaustive) | **Highest** — the value *is* "distinct real people", which is exactly what Pi identity provides | **Best opportunity** |
| **SoloHost / local AI** | Private local AI on Pi Desktop | Different track | Low (early beta, S11) | Low–Medium | High technical and platform risk for a 22-day solo build |

---

## 3. Where Pi identity is the unfair advantage

Pi identity matters most where the product's output is only valuable if each participant is a distinct human. Examples:

| Use case | Why Web2 fails | Why Pi works |
|---|---|---|
| Polls and opinion gathering | Polls on X, Telegram, Strawpoll or Google Forms can be stuffed with sock-puppet accounts or scripted votes; email-gated forms are cheap to farm | One vote per Pi account, enforced by the app's database; Pi accounts are one-per-person by Pi's rules |
| Reviews and ratings | Fake reviews are a known problem on every open platform | One review per Pi account per item |
| Community signals (e.g. "which day for the meetup?") | Group admins cannot tell real members from duplicates | Each Pi account counts once |
| Waitlists, petitions, interest checks | Easy to inflate | Counted per Pi account |

Honest limit: the Pi SDK exposes `username`, `payments`, `wallet_address` (and possibly `in_app_notifications`) scopes (S8). It does **not** expose whether a user is KYC-verified. So the defensible claim is "one vote per Pi account", backed by Pi's one-account-per-person rule — not "every voter is KYC-verified".

---

## 4. Why community infrastructure, and why polls first

Within community infrastructure, polls are the smallest product that fully expresses the identity advantage:

- **Smallest complete loop.** Ask → vote → see result. One screen to create, one to vote, one to see results. Buildable and polishable in 22 days by one person.
- **Every artefact is shareable.** A poll is a link. Every creator who shares a poll into a Telegram or Facebook group is a distribution channel, and PiNet (required for the hackathon, S1) makes the link readable in any browser with a preview card (S7).
- **Natural, non-extractive payment.** A small posting fee in Pi is both the anti-spam filter and the revenue — the U2A pattern Mainnet supports today (S6). Voting stays free.
- **Built-in reason to return.** Results that stay hidden until you vote or the poll closes give voters a reason to come back when the poll ends, reinforced by an in-app notification.
- **Demonstrated demand.** Pi has itself run in-app surveys (S15), which shows opinion gathering is useful inside the ecosystem.
- **Extensible.** Polls lead naturally to reviews, group decisions and community governance signals later, without changing the identity model.

### Risks in this opportunity

| Risk | Note |
|---|---|
| "Polls are simple" perception | Judges may see polls as a weekend project. Answer: the innovation is the sybil-resistance claim plus blind results, PiNet sharing and fee-as-spam-filter, presented clearly in the demo. |
| Cold start | A poll app with no polls is empty. Seed with real questions from the developer and real community admins — never fake votes. |
| User-generated content moderation | Polls can carry abusive or prohibited content. Needs report + auto-hide + admin review from day one. |
| Unverified uniqueness | The "no established polling app" finding is not exhaustive (S15). Check the Pi Browser app directory before claiming uniqueness in the submission. |

---

## 5. Summary

- Avoid anything whose loop needs Mainnet payouts: marketplaces, tips, ticketing, freelance, prize games.
- Avoid products where Pi is only a payment rail (AI helpers): they score poorly on Pi utility.
- Avoid the most crowded categories unless there is a sharp angle.
- **Pursue community infrastructure built on Pi identity**, starting with sybil-resistant polls. This is the category where Pi offers something Web2 cannot copy, Mainnet constraints do not bite, and a solo developer can ship a polished product in time.

Detailed scoring of concrete ideas is in `IDEA_EVALUATION.md`.
