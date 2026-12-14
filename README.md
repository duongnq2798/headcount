# Headcount

**Polls where every vote is a real person.** A Pi Network app for Pi Next 2026: each Pi account gets one vote per poll, results stay sealed until you vote, and posting a poll costs a small Pi fee that keeps out spam.

This app works on the Pi Network. PI™ and PI NETWORK™ are trademarks of PI Community Company; Headcount is independent.

## What it does

- **Read anywhere (PiNet).** Feed, polls, results, about, privacy and terms are all server-rendered and readable in any browser. Outside Pi Browser, actions explain how to continue in Pi Browser; the app never calls `Pi.authenticate` there.
- **Vote in Pi Browser.** Sign in with Pi (token verified via `/v2/me`), pick an option, hold to stamp. One vote per account is enforced by the database.
- **Ask.** Write a question with 2–6 options and choose a duration (1 h–7 d) and visibility. Pay the posting fee with `Pi.createPayment`; the poll goes live only after the server approves and completes the payment with the Pi Platform API.
- **Feature** a live poll for 24 h (second U2A payment).
- **Reveal.** When a poll closes, the creator and voters who allowed notifications get a Pi in-app notification.
- **Profile.** Your polls, unpaid drafts (finish or discard), your votes (private), and payment receipts with transaction ids.
- **Safety.** Reports auto-hide a poll after 3 distinct reports; there is an admin queue. `/admin` shows real metrics (DAU/WAU/MAU, activation, week-2 retention cohorts, revenue).

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Postgres via Drizzle ORM (PGlite locally) · official Pi JS SDK and Pi Platform API · zod · jose · Vitest.

```
src/
  app/                 pages + API routes (api/auth, api/polls, api/payments, api/cron, api/admin)
  components/          PiProvider (SDK, auth, payments), PollBallot, CreatePoll, HoldButton, …
  lib/db/              schema + client
  lib/pi/              Platform API client, mock for tests/dev
  lib/server/          services: polls, payments, metrics, sessions, errors, rate limits
drizzle/               SQL migrations
tests/                 payments, polls, error mapping, colour contrast
docs/                  strategy, compliance, design, security, submission
```

## Run locally

```powershell
npm install
copy .env.example .env.local
```

For a click-through without Pi Browser, put `NEXT_PUBLIC_PI_MOCK=1` in `.env.local`. This uses a mock SDK and mock Platform API: no real Pi moves. Production builds refuse to start with it. Switch dev accounts with `?as=<name>` in the URL.

```powershell
npm run dev
```

Testing against real Pi (Testnet): register a Testnet app in the Developer Portal with development URL `http://localhost:3000`, set `PI_API_KEY`, `PI_NETWORK=Pi Testnet` and `NEXT_PUBLIC_PI_SANDBOX=1`, leave `NEXT_PUBLIC_PI_MOCK` empty, and open the app through `https://sandbox.minepi.com`.

## Tests

```powershell
npm test
```

33 tests run against a real embedded Postgres: the payment state machine (tampered amount, wrong account, wrong network, forged txid, replays, cancel and retry, reconciliation), one-vote-per-account, sealed results, moderation, notifications, error mapping, and WCAG contrast of the design tokens.

## Deploy

Live at https://headcount-two-inky.vercel.app (Vercel, Singapore region). Pushes to `master` deploy to production; other branches get preview deployments.

On Vercel, `vercel.json` schedules the cron and `npm run vercel-build` migrates before building. Production and Preview each have their own Neon database (`headcount-db` and `headcount-preview-db`), so previews never read or write live data. Previews also run on Pi Testnet.

Elsewhere:

1. Provision Postgres and set the environment variables in `.env.example`.
2. Build with `npm run build` and apply migrations with `npm run db:migrate`.
3. Schedule `GET /api/cron/tick` every 5 minutes with `Authorization: Bearer $CRON_SECRET`. It announces closed polls and repairs interrupted payments.
4. In the Developer Portal (Mainnet app), set the app URL, put the validation key in `PI_VALIDATION_KEY` and verify the domain, then get the Incoming wallet approved.
5. After Ecosystem listing, register the PiNet subdomain.

The full owner checklist is in `docs/SUBMISSION_CHECKLIST.md`.

## Documentation

| File | Contents |
|---|---|
| `docs/PI_ECOSYSTEM_RESEARCH.md` | Source register, constraints, open questions |
| `docs/OPPORTUNITY_ANALYSIS.md`, `docs/IDEA_EVALUATION.md`, `docs/PRODUCT_SELECTION.md` | How the idea was chosen |
| `docs/PRODUCT_STRATEGY.md` | Personas, journey, monetisation, retention |
| `docs/JUDGING_CRITERIA_MATRIX.md` | The six judging criteria, mapped |
| `docs/MAINNET_COMPLIANCE.md` | Requirement-by-requirement table |
| `docs/DESIGN.md` | Design system |
| `docs/SECURITY_REVIEW.md` | Controls, evidence, known gaps |
| `docs/GROWTH_STRATEGY.md`, `docs/SOCIAL_MEDIA_STRATEGY.md`, `docs/CONTENT_CALENDAR.md` | Growth and build in public |
| `docs/EXECUTION_ROADMAP.md` | Day-by-day plan to the deadline |
| `docs/SUBMISSION_CHECKLIST.md` | Submission fields, description, video script |
| `docs/FINAL_COMPETITION_REVIEW.md` | Honest self-review and critical path |
