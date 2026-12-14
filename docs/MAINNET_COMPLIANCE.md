# Mainnet compliance — Headcount

Status as of 2026-12-14. "Verified" means checked in code, an automated test, or a run against a local production build. Nothing here has run on Pi Mainnet yet: Mainnet registration, wallet and domain steps are owner-only actions (see the end of this file).

Sources:
- **[ML]** Mainnet Listing Requirements: https://developers.minepi.com/docs/build-first-app/MainnetListing
- **[TM]** Pi Trademark Guidelines: https://minepi.com/pi-trademark-guidelines/
- **[PN]** PiNet: https://developers.minepi.com/docs/build-first-app/PiNet
- **[PAY]** Payments: https://github.com/pi-apps/pi-platform-docs/blob/master/payments.md
- **[SDK]** SDK reference: https://github.com/pi-apps/pi-platform-docs/blob/master/SDK_reference.md
- **[NEXT]** Pi Next: https://minepi.com/pi-next/ (page only partly read; see `PI_ECOSYSTEM_RESEARCH.md`)

## Requirement table

| # | Requirement | Source | Implementation | Evidence | Status | Outstanding risk |
|---|---|---|---|---|---|---|
| 1 | Fully functional app, professional UI | ML | Complete loop: ask → pay → live poll → vote → sealed/unsealed results → close → notify. Profile, receipts, moderation, admin metrics. | Browser run on localhost (mock SDK): created a poll, paid the fee, voted from a second account, saw results. 33 automated tests. | Built; needs a Pi Browser run | Real-device testing in Pi Browser not done yet |
| 2 | Developer KYC | ML | n/a (account action) | — | **Owner action** | Must be done before listing |
| 3 | Domain/URL must not start with "pi"; no misuse of Pi branding, logo or colours | ML, TM | Name "Headcount". Own tally-mark logo (`src/app/icon.svg`). Palette is newsprint, ink and vermilion: no purple or gold. Pi is named only in the compatibility line "This app works on the Pi Network" with the ™ attribution in the footer. | `src/app/layout.tsx` footer; `docs/DESIGN.md` | Done | Domain not chosen yet: it must not start with "pi" |
| 4 | Pi Authentication only; no email/third-party logins | ML | `Pi.authenticate(["username","payments","in_app_notifications"])`, falling back to `["username","payments"]`. The access token is verified server-side with `GET /v2/me`; the uid/username the client reports is never trusted. No other login exists. | `src/components/PiProvider.tsx`, `src/app/api/auth/pi/route.ts`. A fake token sent to the production build reached Pi's real `/v2/me`, was rejected, and the app returned 401. | Done | — |
| 5 | All transactions in Pi; no other tokens or fiat | ML | Only two prices exist: the posting fee and the feature fee, both in π through `Pi.createPayment`. No fiat, no other tokens, no off-app payment links. | `src/lib/server/polls.ts` (`intentForClient`), `src/lib/server/payments.ts` | Done | — |
| 6 | Correct U2A payment flow: approve and complete via the Platform API; never trust the client | PAY | Every decision uses the PaymentDTO fetched with the Server API Key, checked against our own `payment_intents` row: owner, exact amount, network, direction, purpose. Approve → user signs → complete with the txid **from Pi's record**. The poll is delivered only after `/complete` succeeds. The delivery step is idempotent (single guarded UPDATE). | `tests/payments.test.ts`: 14 tests covering amount tampering, wrong account, wrong network, forged txid, completion before a transaction exists, replays, cancel then retry, in-flight duplicates, reconciliation | Done | First real Testnet payment not yet run |
| 7 | Handle incomplete payments | PAY, SDK | `onIncompletePaymentFound` → `/api/payments/incomplete`, which completes from Pi's own record. A cron tick (`/api/cron/tick`) reconciles approved intents whose callback never arrived. | `reconciles a payment whose completion callback never arrived` test | Done | Cron must be scheduled at deploy |
| 8 | Server API key never exposed | PAY | The key is read only in `src/lib/env.ts` (`server-only`). Client code talks only to our own API. | `grep -r PI_API_KEY src` shows server files only | Done | — |
| 9 | No redirects to external websites | ML | No outbound links. The PiNet hand-off sheet tells visitors how to open the app in Pi Browser without linking to an app store. Shares go through `Pi.openShareDialog` or the Web Share API. | `src/components/OpenInPiBrowser.tsx` | Done | — |
| 10 | Data minimisation | ML | Stored per person: Pi uid, Pi username, and whether notifications were allowed. No email, phone, wallet address, IP or device id. No cookies, no third-party scripts (apart from the official Pi SDK, loaded only inside Pi Browser). | `src/lib/db/schema.ts`; `/privacy` | Done | — |
| 11 | Privacy policy | NEXT | `/privacy`, written from the real schema | Page in the build | Done | Add contact (`NEXT_PUBLIC_CONTACT`) and an event retention period |
| 12 | PiNet integration | NEXT, PN | Every public page is server-rendered and fully readable without Pi Browser. Visitors outside Pi Browser never trigger `Pi.authenticate` (that would end the PiNet session); actions open an explanation sheet instead. Share cards via Open Graph (`/p/[id]/opengraph-image`). | Production build tested as a non-Pi browser: home, feed and empty states render; "Sign in" opens the hand-off sheet; no console errors. | Built | A PiNet subdomain needs Ecosystem listing first, so the real `*.pinet.com` URL can't be tested until the app is listed |
| 13 | Domain verification | Launch docs | `/validation-key.txt` serves `PI_VALIDATION_KEY` from env (404 when unset) | curl against the production build | Done | Set the env var after registering the Mainnet app |
| 14 | Sandbox / production init | Production docs | `Pi.init({ version: "2.0", sandbox })`, with sandbox driven by `NEXT_PUBLIC_PI_SANDBOX` | `PiProvider.tsx` | Done | — |
| 15 | User-generated content safety | (listing review, general) | Report button; auto-hide at 3 distinct reports; admin queue for restore/remove; terms ban gambling and prize polls; all user text goes through one sanitising component | `tests/polls.test.ts` moderation test | Done | Moderation is manual: one person is the reviewer |
| 16 | No gambling or financial-product framing | (prudence) | Polls are opinions only. No stakes, prizes or payouts. Fees buy a posting service, stated in the terms. | `/terms` §3–4 | Done | — |

## Owner-only actions (cannot be done by code)

1. Complete developer KYC.
2. Register the app in the Developer Portal (Pi Browser → `develop.pinet.com`): one **Testnet** app (sandbox testing) and one **Mainnet** app. The network can't be changed later.
3. Generate the Server API Key; set `PI_API_KEY` on the server.
4. Create the app wallet and apply for the Incoming (U2A) wallet. Store the private key offline. Headcount never needs it.
5. Buy a domain that does not start with "pi". Deploy, set `PI_VALIDATION_KEY`, and verify the domain.
6. Run one real U2A payment end-to-end in Pi Browser at the production URL.
7. Request Ecosystem listing, then register the PiNet subdomain and record the PiNet URL in the submission.
