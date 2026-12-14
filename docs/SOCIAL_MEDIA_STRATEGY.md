# Social Media Strategy — Headcount

Date: 2026-12-14. Status: pre-launch; no accounts created yet; no audience. Day-by-day plan in `CONTENT_CALENDAR.md`.

---

## 1. Goals

| Goal | How it is measured | Note |
|---|---|---|
| Get real Pioneers to vote on real polls | Visitors and votes with `ref` from social links (first-party analytics) | Primary goal; social reach is a means, not the end |
| Show judges a credible build-in-public record | Dated posts matching real milestones | Supports criteria 3 and 5 and the Community Engagement Awards |
| Recruit community admins and app developers to run polls | Number of polls created by people other than the developer | Report only real counts |

No follower, reach or engagement targets are stated: there is no baseline yet.

---

## 2. Platforms and accounts

| Platform | Purpose | Account | Priority |
|---|---|---|---|
| X (Twitter) | Build-in-public; Pi developer community; demo video | [TO BE FILLED] | High |
| Telegram | Sharing polls into Pi community groups (with admin permission); optional Headcount channel | [TO BE FILLED] | High |
| Facebook | Pi community groups, strong in Vietnam and South/Southeast Asia | [TO BE FILLED] | Medium–High |
| YouTube | Hosting the public demo video (≤3 minutes, required) | [TO BE FILLED] | Required for submission |
| Pi-native channels | Pi community spaces available in Pi Browser, if any accept app posts | [TO BE FILLED] | Medium |

Rules:
- Do not create accounts with "Pi" in the handle or Pi logos/colours in avatars (S5). Use the Headcount name and logo.
- One person runs all accounts; keep the number small.
- Before posting in any community group, read its rules and ask the admin.

---

## 3. Content pillars

| Pillar | Share of posts | What it covers | Example |
|---|---|---|---|
| **1. The problem** | ~20% | Why online polls can't be trusted; bots and duplicate accounts | "A poll with 10,000 votes might be 10,000 people. Or 40 people with 250 accounts each." |
| **2. Build in public** | ~35% | Real progress tied to real milestones: schema, Pi sign-in, payments, design, Mainnet steps | Screenshot of the stamp interaction; a short note on server-side payment approval |
| **3. Real polls, real results** | ~30% | Sharing live Headcount polls and, after they close, their real results | "Results are in: 'Best time for a Hanoi Pi meetup?' — [real numbers from the app]" |
| **4. How it works / trust** | ~15% | One vote per Pi account; why results are hidden until you vote; what data Headcount keeps (very little) | A diagram: sign in with Pi → one vote → reveal |

---

## 4. Voice

- Plain, specific, calm. Short sentences.
- Say what was built, not how amazing it is. No hype words, no price talk about Pi, no promises of earnings.
- Precise claims: "one vote per Pi account", never "every voter is KYC-verified".
- Credit Pi tooling accurately (Pi SDK, Pi Platform API, PiNet). Use "This app works on the Pi Network." where a compatibility line is needed.
- Bilingual where useful: English first (submission language), Vietnamese versions for local Vietnamese groups.

---

## 5. Visual identity on social

Consistent with the in-app "ballot paper" direction (full spec in `DESIGN.md`, written separately):

| Element | Social use |
|---|---|
| Off-white paper background, ink-black text | Every graphic and video title card |
| One vermilion signal colour | Only for the key number or the vote stamp — once per image |
| Serif display headline | The question or claim, large |
| Monospace numerals | Vote tallies and dates |
| Tally-mark motif (||||/) | Dividers, progress, countdown to deadline |
| Stamp | "COUNTED" / "RESULTS IN" stamp overlay on results posts |

Do not use Pi's purple/gold palette or Pi logo. No dark neon "Web3" look. No stock photos of people. Real screenshots from the real app only — no mock-ups presented as live screens without saying so.

### Templates to prepare (Dec 20–24)
1. Question card (poll question + "Vote with your Pi account" + link).
2. Results card (question, real final tallies in monospace, "RESULTS IN" stamp, total voters, closing date).
3. Build log card (date, one-line milestone, screenshot).
4. Countdown card (tally marks for days to deadline).

---

## 6. Results-reveal posts — rules

Results posts are Headcount's most distinctive content, so they must be strictly accurate:
- Use only polls that ran on Headcount, with numbers copied from the app at the time of posting.
- State the total number of voters and the closing date.
- Never post results from polls the developer voted on repeatedly or seeded with test accounts; exclude any test/sandbox polls.
- If a poll had very few voters, say so ("12 people voted"). Small honest numbers are fine.

---

## 7. Community management

- Reply to every question within a day during the hackathon window.
- Answer criticism directly; fix bugs publicly with a short note.
- Moderation: if a shared Headcount poll is reported, follow the in-app review process and say so if asked.
- Never ask people to vote a particular way. Never offer rewards for votes or shares.

---

## 8. Measurement

- Tag shared links with a non-identifying `ref` value per platform (`ref=x`, `ref=tg`, `ref=fb`, `ref=yt`). No personal data in URLs.
- Weekly check: visitors, sign-ins, votes and polls created by `ref` (from `GROWTH_STRATEGY.md` definitions).
- Platform-native analytics (impressions etc.) may be noted but are secondary.
