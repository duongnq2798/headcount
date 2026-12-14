# Pi Next submission checklist — Headcount

Deadline: **Tuesday, January 5, 2027, 11:59 PM PST** (Jan 6, 07:59 UTC; 14:59 in Vietnam on Jan 6). Target: submit by **Jan 4** to keep a day of buffer.
Re-read https://minepi.com/pi-next/ before submitting: the requirements below come from a summary of that page (see `PI_ECOSYSTEM_RESEARCH.md`).

Nothing below is "done" until the owner confirms it in the Developer Portal / Web Console.

## Account and team
- [ ] Registered for Pi Next (https://developers.minepi.com/hackathon/register): every team member (solo: just you)
- [ ] Developer KYC complete
- [ ] Team list entered; one member submits
- [ ] Midpoint submission done, if the emailed instructions require one (date: [TO BE FILLED])

## App identity
- [ ] English name: **Headcount**
- [ ] Logo: `src/app/icon.svg` (original tally mark; no Pi logo, colours or name). Export a 512×512 PNG for the form.
- [ ] Domain does not start with "pi": [TO BE FILLED]
- [ ] Description (below), checked for accuracy against the live app

## Functionality
- [ ] Deployed at an https URL: [TO BE FILLED]
- [ ] `npm run db:migrate` run against production Postgres
- [ ] Env set: `PI_API_KEY`, `PI_NETWORK=Pi Network`, `SESSION_SECRET`, `DATABASE_URL`, `NEXT_PUBLIC_APP_URL`, `CRON_SECRET`, `ADMIN_UIDS`, `PI_VALIDATION_KEY`, `NEXT_PUBLIC_CONTACT`
- [ ] Cron calling `GET /api/cron/tick` every 5 minutes with `Authorization: Bearer $CRON_SECRET`
- [ ] Domain verified (`/validation-key.txt`)
- [ ] Incoming wallet approved
- [ ] In Pi Browser: sign in, ask a poll, pay the fee, vote from a second account, see results, receive the close notification, see the receipt with txid
- [ ] Incomplete-payment recovery tested (close Pi Browser mid-payment, reopen)
- [ ] PiNet subdomain registered after listing; PiNet URL opened in a desktop browser and a phone browser: poll readable, Vote opens the hand-off sheet
- [ ] Privacy policy live at `/privacy` with contact filled in

## Preview images (real product only)
- [ ] Phone, 390 px: home hero
- [ ] Phone: a poll with the ballot and a selected option
- [ ] Phone: results after voting, showing the "Your vote" stamp
- [ ] Phone: Ask form
- [ ] Desktop: Ask with live preview
- [ ] Desktop: PiNet visitor view of a poll with the hand-off sheet
- [ ] Phone: profile receipts with a real txid

## Demo video (≤ 3:00, public on YouTube)
Show the product within the first 10 seconds. Use real footage from Pi Browser. No fabricated numbers.

| Time | Shot | Voice-over (draft) |
|---|---|---|
| 0:00–0:12 | A poll link opened in an ordinary phone browser (PiNet) | "This is a poll anyone can open. But only real people can vote on it: one Pi account, one vote." |
| 0:12–0:35 | Problem: a public poll stuffed by repeat votes (describe, don't name a product) | "Online polls are easy to stuff. Communities can't trust them for real decisions." |
| 0:35–1:20 | In Pi Browser: sign in with Pi, pick an option, hold to stamp, results unseal | "Sign in with Pi. Pick an answer. Hold to stamp it: votes are final. Only now do you see how others voted, so nobody just follows the crowd." |
| 1:20–1:55 | Ask a question: the form with live preview, pay 0.5 π, wallet confirmation, poll live, receipt with txid | "Asking costs half a Pi. That small fee keeps out spam and pays for the service. The poll goes live only after Pi Network confirms the payment." |
| 1:55–2:20 | Share to Telegram: the card preview, then the PiNet page in a desktop browser and the hand-off sheet | "Share anywhere. Anyone can read it; Pioneers vote in Pi Browser." |
| 2:20–2:45 | Poll closes: notification, final results with the "Most votes" stamp; the /about limits section | "When it closes, everyone who voted is told the result. We say exactly what we guarantee and where that guarantee stops." |
| 2:45–3:00 | Who it's for and the ecosystem value | "For meetup organisers, app developers and every Pi community: answers you can trust, because every vote is a person." |

## Description (English, accurate)

> **Headcount: polls where every vote is a real person.**
> Ask a question and get answers you can trust. Headcount ties every vote to a Pi account, so each Pi account votes once per poll: no bots, no repeat voting. Results stay sealed until you vote, so nobody just follows the crowd, and everyone who took part is notified when the poll closes.
> Voting is free. Posting a poll costs a small Pi fee that keeps the feed free of spam; you can also feature a poll for 24 hours. All payments are in Pi and are confirmed on the Pi blockchain before anything goes live.
> Every public poll can be read in any web browser through PiNet, so links can be shared anywhere. Voting and asking happen in Pi Browser.
> Built for Pi meetup organisers, community moderators, app developers collecting feedback, and every Pioneer who wants their opinion counted once and counted fairly.

Accuracy notes: don't claim "KYC-verified voters". Pi doesn't expose KYC status to apps; say "one vote per Pi account". Update the fee amounts if `POLL_FEE_PI` or `BOOST_FEE_PI` change.

## Final
- [ ] All fields reviewed in the form against this file
- [ ] Submission status shows "submitted" in the console: screenshot saved
