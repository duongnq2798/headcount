# Content Calendar — Dec 15, 2026 to Jan 6, 2027

Companion to `SOCIAL_MEDIA_STRATEGY.md` and `EXECUTION_ROADMAP.md`. Accounts: [TO BE FILLED].

**Rule: every post depends on a real milestone.** If the milestone in the "Depends on" column has not happened, the post is moved or rewritten — never published as if it had. Numbers in square brackets are filled from the app's own analytics at posting time.

Times: post around 19:00–21:00 Vietnam time (UTC+7) for Southeast Asian groups; X posts can be scheduled for a second slot around 08:00 UTC for wider reach. Adjust once there is data.

Pillars: P1 Problem · P2 Build in public · P3 Real polls/results · P4 How it works/trust.

---

## Day-by-day

| Date | Day | Platform(s) | Pillar | Post | Depends on |
|---|---|---|---|---|---|
| Dec 15 | Tue | X | P2 | **Announcement** (draft A below) | Hackathon registration done |
| Dec 16 | Wed | X, Facebook | P1 | **Problem post** (draft B) | — |
| Dec 17 | Thu | X | P2 | Data model: one row per (poll, Pi account) — the unique constraint that makes "one vote" real. Screenshot of schema. | Schema committed |
| Dec 18 | Fri | X | P2 | **Pi SDK integration** (draft C) | Pi sign-in + `/v2/me` working in sandbox |
| Dec 19 | Sat | X | P4 | Why results stay hidden until you vote (bandwagoning, short explainer card) | — |
| Dec 20 | Sun | X | P2 | Early look at the ballot-paper direction: poll card screenshot, labelled work in progress | Poll page has base styling |
| Dec 21 | Mon | X | P2 | Payments: posting fee approved and completed server-side in sandbox; why a fee keeps the feed clean | U2A payment working in sandbox |
| Dec 22 | Tue | X | P2 | Every poll gets its own preview card for Telegram/X/Facebook: screenshot of a generated card | OG preview images working |
| Dec 23 | Wed | X | P2 | Mainnet steps begun: domain verified, app registered in the Developer Portal (no screenshots of keys or wallet details) | Domain verification done; Mainnet app registered |
| Dec 24 | Thu | X, Facebook | P4 | What Headcount stores about you: Pi username and ID, your votes (private to you), receipts. No email, no phone, no trackers. | Privacy policy published |
| Dec 25 | Fri | — | — | No post (holiday). | — |
| Dec 26 | Sat | X | P2 | Short screen recording of the vote stamp interaction, plus one status line: listing requested, PiNet subdomain "pending" if pending | Stamp interaction built; listing request submitted |
| Dec 27 | Sun | X | P2 | Looking for 5 Pioneers to try Headcount in Pi Browser and tell me what's confusing (call for testers) | Testable build in Pi Browser |
| Dec 28 | Mon | X | P2 | What testers found and what changed (real findings only) | Tester feedback received |
| Dec 29 | Tue | X, Telegram, Facebook | P2/P3 | **Launch post** (draft D) + first real public poll | App live and usable on Mainnet or, if not yet, clearly labelled as Testnet |
| Dec 30 | Wed | Telegram, Facebook groups | P3 | Share a community question as a Headcount poll (with admin permission), e.g. meetup timing or feature usage | Launch done; admin permission |
| Dec 31 | Thu | X | P3 | **First results reveal** (draft E) using the first poll that has closed | A real poll has closed |
| Jan 1 | Fri | X | P3 | "What should Headcount build next?" poll goes up | Poll created on Headcount |
| Jan 2 | Sat | X | P2 | PiNet: a Headcount link opened in a normal browser with its preview card (if subdomain granted); otherwise a status note | PiNet subdomain live (or status) |
| Jan 3 | Sun | X | P3 | Second results reveal (another real closed poll) | A second real poll has closed |
| Jan 4 | Mon | X, YouTube, Telegram, Facebook | P2 | **Demo video + "submitted"** (draft F) | Video public; submission sent |
| Jan 5 | Tue | X | P3 | Results of "What should Headcount build next?" so far (labelled as interim if still open) | Poll has votes |
| Jan 6 | Wed | X | P2 | Post-deadline thank-you; what's next (from the build-next poll); app keeps running | Deadline passed |

Optional extra posts if time allows: a Vietnamese-language version of the launch post for Vietnamese Pi groups (Dec 29–30); a countdown tally-mark card (Dec 31).

---

## Drafted copy

Drafts use "[ ]" for facts to fill at posting time. Do not post a draft whose bracketed facts are not yet true.

### A. Announcement (Dec 15, X)

> I'm building Headcount for the Pi Next Hackathon.
>
> Polls where every vote is a real person: one Pi account, one vote.
>
> Online polls are easy to stuff with duplicate accounts. Pi accounts are one per person, so a poll that counts one vote per Pi account is much harder to fake.
>
> Building in public until Jan 5. Solo, from Vietnam.

(Optional Vietnamese version for Facebook groups to be written by the developer.)

### B. Problem (Dec 16, X / Facebook)

> A poll says 5,000 people voted. How many people actually voted?
>
> On most platforms you can't know. Accounts are cheap, scripts are cheap, and poll results get discounted — or ignored.
>
> Community admins feel this most: picking a meetup date or a group rule shouldn't come down to who has the most accounts.
>
> Headcount counts one vote per Pi account. That's the whole idea.

### C. Pi SDK integration (Dec 18, X)

> Build log: Pi sign-in works in sandbox.
>
> How it's wired:
> 1. Pi.authenticate in the Pi Browser returns an access token
> 2. The server checks it against the Pi Platform API (/v2/me)
> 3. Only then does it issue a session
>
> The vote table has a unique key on (poll, Pi user), so the database itself rejects a second vote from the same account.
>
> No email. No password. No other login options — Pi accounts only.

### D. Launch (Dec 29, X / Telegram / Facebook)

> Headcount is live [on Pi Mainnet / on Testnet — choose the true one].
>
> Ask a question. Every Pi account gets one vote. Results stay hidden until you vote or the poll closes, and you get a notification when they're in.
>
> - Voting is free
> - Posting a poll costs [0.5] π — it keeps spam out
> - Poll links open in any browser; voting happens in Pi Browser
>
> First question: [real poll question] → [link]
>
> This app works on the Pi Network.

### E. First results reveal (Dec 31, X)

> Results are in.
>
> "[poll question]"
> [option 1]: [n] · [option 2]: [n] · [option 3]: [n]
> [total] Pi accounts voted. Poll closed [date, time UTC].
>
> One account, one vote. [Small sample — read accordingly. ← include if total is small]
>
> Next question: [link]

### F. Demo video + submitted (Jan 4)

> Submitted Headcount to the Pi Next Hackathon.
>
> 3-minute demo: [YouTube link]
>
> What's in it: Pi sign-in, one vote per Pi account, blind results, posting fee with Pi payments, sharing via PiNet, and the "results are in" notification.
>
> Where it stands today: [real numbers from analytics — polls, votes, distinct voters — or omit]. Thank you to everyone who tested it.

---

## Not allowed in any post

- Invented numbers, users, testimonials or partners.
- Screenshots of sandbox/test polls presented as real activity.
- Pi price talk, earning promises, or "vote and earn" messaging.
- Pi logo or Pi purple/gold palette.
- Asking people to vote a particular way.
