# Growth Strategy — Headcount

Date: 2026-12-14. Status: pre-launch, **zero users**. Nothing in this document is a forecast; targets are labelled as internal goals.

---

## 1. Principles

1. **Every poll is a distribution channel.** A creator who shares a poll link into a Telegram, Facebook or X group brings that group to Headcount. Growth comes from making polls worth sharing.
2. **Real people only.** The product's promise is that every vote is a real person. Growth tactics must never undermine it.
3. **Measure with first-party data only.** No third-party trackers. Metrics come from Headcount's own event table.
4. **Ethics are not optional:**
   - No fabricated activity, no bot accounts, no seeded fake votes, no fake polls attributed to others.
   - No paid referral rewards or vote-for-reward schemes that would look like incentivised fake engagement.
   - No claimed partnerships, users or testimonials that do not exist.
   - The developer may post their own real questions from their own account, labelled as theirs.

---

## 2. Acquisition

| Channel | Tactic | Who does it | Notes |
|---|---|---|---|
| Pi community Telegram/Facebook groups | Post genuinely useful questions as Headcount polls (e.g. "Which Pi feature do you use most?") and share the link with the preview card | Developer | Follow each group's rules; ask admins before posting; never spam |
| Local Pi community admins (Vietnam first, then elsewhere) | Offer to help admins run their next group decision on Headcount (meetup date, venue, topic) | Developer reaches out personally | Partnerships are named only once agreed: [TO BE FILLED] |
| Pi app developers | Invite developers to poll their users on feature priorities; the developer's own hackathon peers are a natural first audience | Developer | Fee applies to everyone equally; no free-posting deals that would distort the anti-spam model during judging (a temporary fee waiver can be configured transparently if needed) |
| Pi Browser app directory | Listing in the Ecosystem makes Headcount discoverable in Pi Browser | Depends on listing approval | Listing date [TO BE FILLED] |
| PiNet links | Poll pages are readable in any browser with OG/Twitter cards, so links shared on X, Facebook and Telegram render a preview | Built into the product | Requires PiNet subdomain (pending listing) |
| Build-in-public social posts | Progress posts on the developer's accounts | Developer | Accounts [TO BE FILLED]; see `SOCIAL_MEDIA_STRATEGY.md` |

### Referral via sharing (not paid referral)

- Share button on every poll: `Pi.openShareDialog` in Pi Browser; Web Share API or copy link elsewhere.
- After voting, prompt: "Share this poll — results get better with more real people."
- After creating a poll, the share sheet opens by default.
- Shared links carry a non-identifying `ref` parameter (e.g. `ref=share`, `ref=tg`) only to attribute channels in aggregate. **No personal data in URLs.**
- No Pi or points are paid for invites. If the Pi Foundation's App Growth Initiative rewards Pioneers for trying new apps, that is the Foundation's programme under its rules, not a Headcount referral scheme.

---

## 3. Activation funnel and metric definitions

All metrics come from the app's first-party `events` table and are shown on `/admin` (see `src/lib/server/metrics.ts`). "User" = distinct Pi UID. Headcount sets **no cookies** and has no anonymous visitor id, so anonymous traffic is counted only as page views (`poll_view`), never as people.

| Stage | Definition | Event(s) actually recorded | Conversion metric |
|---|---|---|---|
| 1. Reach | Server-rendered views of public poll pages (Pi Browser or PiNet) | `poll_view` (no uid) | — |
| 2. Signed in | Completed Pi sign-in, verified with `/v2/me` | `sign_in` | Signed-in accounts (absolute) |
| 3. First vote | Account with at least one vote | `vote_cast` / `votes` table | Accounts that voted ÷ signed-in accounts |
| 4. First poll | Account whose poll went live after the fee settled | `poll_published` | Accounts that asked ÷ accounts that voted |
| 5. Week-2 return | Account active again 7–13 days after first sign-in | any event with that uid | Retained ÷ cohort size (weekly cohorts on `/admin`) |

Supporting metrics:

| Metric | Definition |
|---|---|
| Votes per poll | Median votes on polls closed in the window |
| Share rate | `poll_shared` ÷ `vote_cast` |
| PiNet hand-off rate | Visitors who saw the "open in Pi Browser" prompt and later signed in ÷ visitors who saw it (approximate; cross-browser sessions cannot always be linked) |
| Notification open rate | Poll visits with `ref=notif` ÷ notifications sent |
| Payment completion | `payment_completed` ÷ `payment_created` |
| Report rate | Reports ÷ polls published |

Internal goals for the hackathon window (not forecasts; may not be met): [TO BE FILLED by developer after the first week of real usage]. Any figure reported in the submission must come straight from these definitions and be dated.

---

## 4. Retention

| Lever | Mechanism |
|---|---|
| Reveal at close | Results are only final when the poll closes; voters have a reason to come back |
| "Results are in" notification | Sent to creator and voters on close (max 48/user/24h per Pi limits; Headcount should batch to stay far below) |
| Creator analytics | Votes over time and channel breakdown (aggregate) bring creators back |
| Fresh feed | Newest, closing soon, Featured |
| Follow questions/topics | Later |

---

## 5. Community feedback loop

- A permanent public poll on Headcount: **"What should Headcount build next?"** Options drawn from the "Later" list in `PRODUCT_STRATEGY.md` (private group polls, follow topics, CSV export, Vietnamese language, new question types).
- Re-run monthly; publish results and what was built in response.
- In-app "Report a problem" link to a simple feedback form inside the app (no external redirect; no email collected).
- Changelog page inside the app.

---

## 6. App Growth Initiative (Pi Foundation)

What is known (S3, summary): the Foundation has announced a marketing budget of up to 20 million Pi, and eligible KYC'd Pioneers may earn Pi for using and inviting others to new apps.

What is not known: eligibility criteria for apps, how to apply, timing, and whether hackathon entries qualify.

Plan:
- Watch the Pi blog and Developer Portal for details.
- Apply if and when Headcount is eligible.
- **Never assume funding** or mention it as committed in any plan, post or submission.
- If Pioneers arrive through the Initiative, their activity counts the same as anyone else's — one vote per Pi account.

---

## 7. Analytics plan

Implemented events (`src/lib/server/analytics.ts`). Everything except `poll_shared` is recorded server-side where the action happens, so it can't be inflated from the browser.

| Event | Recorded when | Data |
|---|---|---|
| `sign_in` | Pi token verified with `/v2/me` | uid |
| `poll_view` | Public poll page rendered | poll id only (no uid, no IP) |
| `vote_cast` | Vote stored | uid, poll id |
| `poll_draft_created` | Draft saved before payment | uid, poll id |
| `payment_approved` / `payment_completed` / `payment_cancelled` | Pi payment lifecycle | uid, poll id, kind, amount |
| `poll_published` | Posting fee settled, poll live | uid, poll id |
| `boost_completed` | Feature fee settled | uid, poll id |
| `poll_shared` | Share button used (client-reported, rate-limited) | poll id, uid if signed in |
| `poll_reported` | Report filed | uid, poll id, reason |

Not yet implemented (candidates): which surface a visit came from (Pi Browser vs PiNet), and when the PiNet hand-off sheet was shown. Add them only if they answer a real question.

Rules:
- Store Pi UID only where needed to deduplicate; never store wallet addresses in analytics.
- No IP addresses stored in the event table; no fingerprinting; no third-party scripts.
- Retention period for raw events: [TO BE FILLED]. When decided, state it on the privacy page (`src/app/privacy/page.tsx`).
- Admin dashboard shows aggregates only.
