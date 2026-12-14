# Pi Ecosystem Research

Status: research complete as of 2026-12-14. Entry: **Headcount** (working name) for the Pi Next Hackathon 2026.
Deadline: **January 5, 2027, 11:59 PM PST** (= January 6, 2027, 07:59 UTC = January 6, 2027, 14:59 Vietnam time, UTC+7).

This document records what was read, what is verified, what is only summarised, and what is still unknown. It is the factual base for every other document in `docs/`. Where a later document makes a claim about Pi, it should be traceable to a row in the source register below.

---

## 1. Source register

"Verbatim" means the finding was read directly on the page. "Summary" means the finding came from a summary of the page (for example, a page that was only partially readable) and must be re-checked against the live page before it is quoted in the submission.

| # | Source | URL | Date read | Verified findings | Verbatim or summary |
|---|---|---|---|---|---|
| S1 | Pi Next hackathon page | https://minepi.com/pi-next/ | 2026-12-14 | 200,000 USDT prize pool. Judges' Pick 50,000 USDT (1st 25,000; 2nd 15,000; 3rd 10,000). Community Engagement Awards 150,000 USDT for "up to 2 teams", judged on a combination of judges' evaluation, real user engagement, retention and community traction. Six judging criteria (see section 2). Submission requires English app name, logo per trademark guidelines, accurate English description, preview images, **PiNet integration (required)**, privacy policy, team list (one member submits), public demo video of 3 minutes or less. Midpoint submission details are emailed to registrants. All team members must register. SoloHost apps form an alternative track using a SoloHost App ID. Subscriptions are Testnet-only. | **Summary.** The page was only partially read; prize and judging details come from a summary of the page. Re-read before quoting figures in the submission. |
| S2 | Hackathon registration | https://developers.minepi.com/hackathon/register | 2026-12-14 | Not readable by automated fetch. | Not read. Must be opened manually in a browser (likely Pi Browser). |
| S3 | Ecosystem Summit recap | https://minepi.com/blog/ecosystem-summit-recap/ | 2026-12-14 (post dated 2026-11-24) | App Growth Initiative: marketing budget of up to 20 million Pi from the Pi Foundation; eligible KYC'd Pioneers may earn Pi for using and inviting others to new apps. Pi Launchpad, DEX and AMM on Mainnet planned for Q1 2027. Deep linking announced. | Summary of blog post. |
| S4 | Mainnet Listing Guidelines | https://developers.minepi.com/docs/build-first-app/MainnetListing | 2026-12-14 | Fully functional app with professional UI. Developer KYC required. URL/domain must not start with "pi" or misuse Pi branding; no Pi logo or colours. **Pi Authentication SDK only** — email and third-party logins prohibited. All transactions in Pi; no other tokens, no fiat. No redirects to external sites (case-by-case exceptions). Data minimisation: no emails or phone numbers unless needed. | Read; paraphrased here. |
| S5 | Pi trademark guidelines | https://minepi.com/pi-trademark-guidelines/ | 2026-12-14 | Using "Pi" in an app name needs a licence, and only in the forms "App for Pi" / "App on Pi". Do not use Pi brand colour palettes. "This app works on the Pi Network" is the allowed compatibility statement. | Read; the compatibility sentence is quoted verbatim. |
| S6 | Launch guide | https://developers.minepi.com/docs/build-first-app/Launch | 2026-12-14 | Mainnet app is created in the Developer Portal, which opens only in Pi Browser (develop.pinet.com). App checklist must be completed. Domain verified by serving `validation-key.txt` at the domain root. App wallet keypair is generated. U2A (user-to-app) payments need an approved Incoming wallet. A2U (app-to-user) payments are "currently available only for testnet apps and selected mainnet apps". | Read; the A2U sentence is quoted verbatim. |
| S7 | PiNet docs | https://developers.minepi.com/docs/build-first-app/PiNet | 2026-12-14 | PiNet lets anyone open selected Pi apps in a standard browser at `<subdomain>NNNNN.pinet.com`. Requires the app to be **listed in the Ecosystem** and a PiNet subdomain registered in the portal. Visitors can use the app without logging in. Calling `Pi.authenticate` ends the PiNet experience and the user must open Pi Browser. Apps that wall off non-Pi-Browser visitors cannot use PiNet. PiNet supports metadata (Open Graph / Twitter cards). | Read; paraphrased. |
| S8 | Pi platform docs (GitHub) | https://github.com/pi-apps/pi-platform-docs | 2026-12-14 | `Pi.init({ version: "2.0", sandbox })`. `Pi.authenticate(scopes, onIncompletePaymentFound)` with scopes `username`, `payments`, `wallet_address`. Backend verifies the access token with `GET https://api.minepi.com/v2/me` (Bearer). Payment flow: client `createPayment` → server `POST /v2/payments/{id}/approve` (Key auth) → user signs → server `POST /v2/payments/{id}/complete` with `{ txid }`. Incomplete payments must be resolved. Notifications: `POST /v2/in_app_notifications/notify`, limit 48 per user per 24 hours. Also `Pi.openShareDialog`, `Pi.Ads` (rewarded/interstitial, server-verified), `Pi.nativeFeaturesList`. | Read; paraphrased. |
| S9 | Developer Web Console + MCP | https://minepi.com/blog/developer-web-console/ | 2026-12-14 (post dated 2026-12-04) | A web-based developer console and an MCP server for AI agents have been announced. | Summary. Whether the web console replaces Pi-Browser-only portal steps is **unverified**. |
| S10 | Pi DataLab beta | (Pi blog, 2026-12-10; URL not recorded) | 2026-12-14 | Pi DataLab announced in beta. | Summary; not relevant to the MVP. |
| S11 | SoloHost / Pi2Day 2026 | https://minepi.com/blog/pi2day2026/ | 2026-12-14 | SoloHost is in early beta; targets apps run on Pi Desktop / local nodes (e.g. local AI). | Summary. |
| S12 | Pi Hackathon 2025 winners (official) | https://minepi.com/blog/hackathon-2025-winners | Not fetched | Official source for the 2025 results. | Not read; facts below come from S13/S14. |
| S13 | Coinfomania report | https://coinfomania.com/pi-network-reveals-2025-hackathon-winners-as-mainnet-apps-surge/ | 2026-12-14 | Results announced December 2025; more than 215 Mainnet submissions. 1st Blind_Lounge (privacy-first social/dating), 2nd Starmax (business loyalty with Pi), 3rd RUN FOR PI (runner game with Pi economy). | Secondary press; summary. |
| S14 | CryptoPotato report | https://cryptopotato.com/major-pi-news-pi-network-breaks-silence-with-long-awaited-winner-announcement/ | 2026-12-14 | Corroborates S13 winners. | Secondary press; summary. |
| S15 | Market search (own) | Web searches, 2026-12-14 | 2026-12-14 | No established general-purpose polling app was found in the Pi ecosystem. Pi itself has run in-app surveys (App Studio creator survey, January 2026; a mining-app participation survey), which indicates demand for opinion gathering inside Pi. | Own search; **not exhaustive**. The Pi app directory inside Pi Browser was not searched. |

---

## 2. Official judging criteria (from S1, summary)

1. Alignment with Mainnet Listing Guidelines.
2. Pi utility and alignment with community/ecosystem needs.
3. Technical completeness and innovation.
4. UI/UX, accessibility, ease of navigation.
5. Long-term utility on Pi Mainnet.
6. Uniqueness / distinctive use cases.

These are mapped in detail in `JUDGING_CRITERIA_MATRIX.md`.

### What the 2025 winners suggest (inference, not official guidance)

| Winner | Category | Observation |
|---|---|---|
| Blind_Lounge (1st) | Social, privacy-first | A social product built on Pi identity won first place. Privacy was the stated angle. |
| Starmax (2nd) | Business loyalty | A tool that brings real businesses into Pi payments. |
| RUN FOR PI (3rd) | Game | A game with a Pi economy. |

Inference: judges rewarded products where Pi identity or Pi payments are part of the product loop rather than a checkout bolt-on. Social and community products are not disqualified by being "simple". This is a reading of three data points, not a rule.

---

## 3. Pi's distinctive advantages for an app builder

| Advantage | Why it matters | Source |
|---|---|---|
| **One account per person** (Pi's rules) and a large KYC-verified population | A Pi login is a much stronger "distinct human" signal than an email address or social login. This is sybil resistance that Web2 tools do not have. The SDK does not expose KYC status, so an app can claim "one per Pi account", not "every user is KYC-verified". | S4, S8; KYC exposure: S8 scopes list contains no KYC field |
| **Built-in auth with no passwords** | `Pi.authenticate` gives username and a verifiable token in one tap; no sign-up form. | S8 |
| **Built-in payments (U2A)** | Small payments in Pi are one approval away; no card forms, no payment processor account. | S6, S8 |
| **In-app notifications** | A native re-engagement channel (48/user/24h), without collecting email or phone. | S8 |
| **Native share dialog** | `Pi.openShareDialog` inside Pi Browser. | S8 |
| **PiNet** | Public, logged-out web access to a Pi app from any browser, with Open Graph previews. This turns app pages into shareable links on Telegram, X, Facebook. | S7 |
| **Pi Ad Network** | Server-verified rewarded ads can fund user actions, where the app is eligible. | S8 |
| **App Growth Initiative** | Up to 20M Pi marketing budget from the Foundation; Pioneers may earn for using/inviting to new apps. Eligibility criteria unknown. | S3 |

---

## 4. Constraints that shape product choice

| Constraint | Effect on what can be built | Source |
|---|---|---|
| **A2U payments limited** to Testnet and "selected mainnet apps" | The app cannot pay users on Mainnet by default. Anything needing payouts to sellers, creators, freelancers, winners or event organisers is blocked or must rely on users paying each other outside the app. Marketplaces, tipping, escrow, ticket resale and prize games are weakened. The product must deliver value **from the app itself** (U2A). | S6 |
| **Pi auth only** | No email/Google/Apple login. Fine for Pi-native products; also means there is no fallback identity for non-Pioneers. | S4 |
| **Pi-only transactions** | No fiat, no stablecoins, no other tokens. Pricing must be in Pi. | S4 |
| **No redirects to external sites** (case-by-case exceptions) | The app should be self-contained. Products whose core value is "link out" (directories, aggregators, affiliate) carry review risk. Outbound links in user content should be shown as plain text or need care. | S4 |
| **Data minimisation** | Do not collect email/phone. A poll app needs only the Pi username and a user ID. | S4 |
| **PiNet logged-out behaviour** | PiNet visitors browse without logging in; calling `Pi.authenticate` ends the PiNet session and sends them to Pi Browser. The app must be fully readable without auth and only ask for auth at the action that needs it. An app that requires login on every page cannot use PiNet — and PiNet is **required** for the hackathon. | S1, S7 |
| **PiNet requires Ecosystem listing** | A PiNet subdomain can only be registered once the app is listed in the Ecosystem. Listing review time is unknown. This is the single largest schedule risk. | S7 |
| **Developer Portal is Pi-Browser-only** | Mainnet app creation, wallet setup and checklist must be done by the human developer in Pi Browser. AI tooling cannot do these steps. (The new Web Console may change this — unverified.) | S6, S9 |
| **Subscriptions are Testnet-only** | No recurring billing on Mainnet; monetisation must be per-action payments. | S1 |
| **Branding** | No "pi" prefix in domain; no Pi purple/gold palette; no Pi logo; name must not contain "Pi" without a licence. | S4, S5 |

---

## 5. Discrepancies found

| # | Discrepancy | Where | Resolution / action |
|---|---|---|---|
| D1 | The Developer Portal is referred to as `develop.pi` in some places and `develop.pinet.com` in the Launch guide. | S6 vs. older docs / community references | Use whichever opens in Pi Browser. Treat `develop.pinet.com` as current per S6. Verify on first visit. |
| D2 | The `in_app_notifications` scope is listed on the developer site but not in the GitHub platform docs scope list. | S8 vs. developer site | Request the scope in `Pi.authenticate`; feature-detect and degrade gracefully if notifications fail. Do not make notifications load-bearing for the demo. |
| D3 | Prize and judging details come from a summary of S1, not a full verbatim read. | S1 | Re-read the live page before writing the submission description or social posts that quote amounts. |
| D4 | 2025 winners are known from secondary press; the official blog post (S12) was not fetched. | S12–S14 | Do not quote 2025 results in the submission; use only for internal strategy. |
| D5 | The Developer Web Console (S9) may or may not allow portal tasks outside Pi Browser. | S6 vs. S9 | Assume Pi Browser is required until shown otherwise. |

---

## 6. Open questions to verify

| # | Question | Why it matters | How to check | Owner |
|---|---|---|---|---|
| Q1 | Is Vietnam an eligible country for prizes? Any country restrictions? | Eligibility | Registration page / terms / midpoint email | Human developer |
| Q2 | Can an app that existed before the hackathon be entered? Must the app be new? | Rules (we are building new, so low risk) | Terms | Human developer |
| Q3 | How long does Ecosystem listing review take, and can a PiNet subdomain be registered before listing completes? | PiNet is required; listing is a dependency | Developer Portal; Pi developer community | Human developer |
| Q4 | How long does Incoming wallet approval take for U2A on Mainnet? | Payments (posting fee) depend on it | Developer Portal | Human developer |
| Q5 | What exactly is required at the midpoint submission, and when? | Schedule | Registrant email | Human developer |
| Q6 | Does the hackathon require Mainnet, or is a Testnet/sandbox app acceptable for judging? | Determines whether Mainnet payments must be live by the deadline | Pi Next page; email | Human developer |
| Q7 | Which apps qualify for the App Growth Initiative and how is participation requested? | Growth; never assume funding | Pi blog / portal | Human developer |
| Q8 | Does the `in_app_notifications` scope work on Mainnet for a newly listed app? | Retention mechanic | Test in sandbox then Mainnet | Developer + app |
| Q9 | Is Pi Ad Network available to new apps, and what are its eligibility rules? | Later monetisation option | Portal | Human developer |
| Q10 | Does a poll/social app with user-generated content need extra moderation commitments for listing? | Listing risk | Listing guidelines; ask in developer community | Human developer |
| Q11 | Are there existing Pi polling apps not found by web search? | Uniqueness claim | Browse the app directory in Pi Browser | Human developer |
| Q12 | Exact team registration flow for a solo entrant. | Submission | Registration page | Human developer |

Until Q1–Q6 are answered, no document in `docs/` should state them as facts.
