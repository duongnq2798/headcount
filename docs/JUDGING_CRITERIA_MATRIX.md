# Judging Criteria Matrix — Headcount

Date: 2026-12-14. Criteria from the Pi Next page (S1, summary — re-check wording on the live page before submission).

For each criterion: what judges are likely to look for (our interpretation), the evidence that would demonstrate success, the functionality required, how Headcount is different, honest weaknesses as of today, and specific improvements before the deadline.

Status today: research and strategy complete; app under construction; **no users, no Mainnet listing, no PiNet subdomain yet**.

---

## Summary

| # | Criterion | Current position | Biggest weakness | Top improvement |
|---|---|---|---|---|
| 1 | Mainnet Listing Guidelines | Designed to comply | Not yet listed; PiNet subdomain pending | Register Mainnet app and request listing by Dec 26 |
| 2 | Pi utility & community needs | Strong — Pi identity is the product | KYC status not exposed; claim limited to "one vote per Pi account" | Show the "remove Pi" test in the demo |
| 3 | Technical completeness & innovation | Planned full loop | Not yet built or tested in Pi Browser | Finish auth + payments + incomplete-payment recovery first |
| 4 | UI/UX, accessibility, navigation | Clear visual direction | No usability testing yet | Test with 5+ real Pioneers; fix accessibility issues |
| 5 | Long-term utility on Mainnet | Clear roadmap and U2A revenue | No real usage data | Collect real retention numbers from first users |
| 6 | Uniqueness | No established Pi poll app found | Search not exhaustive; polls are a familiar format | Verify in Pi Browser app directory; lead with the sybil angle |

---

## 1. Alignment with Mainnet Listing Guidelines

| Aspect | Detail |
|---|---|
| **What judges look for** | An app that could be listed today: Pi auth only, Pi-only transactions, no external redirects, data minimisation, correct branding, professional and fully functional UI, developer KYC (S4, S5) |
| **Evidence of success** | App listed (or listing submitted) in the Pi Ecosystem; domain verified via `validation-key.txt`; privacy policy and terms pages; no email/phone fields anywhere; name and visuals free of Pi marks and Pi colours; compatibility line "This app works on the Pi Network." |
| **Functionality required** | `Pi.authenticate` as the only sign-in; all payments U2A in Pi; incomplete-payment handling; no outbound redirect links (user-supplied URLs in poll text rendered as plain text, not links); report and moderation flow for user content |
| **Our differentiation** | Collects only Pi UID and username. No third-party trackers (first-party event table only). No A2U dependency at all. |
| **Weaknesses** | Not yet listed in the Ecosystem; PiNet subdomain cannot be registered until listing (S7). Developer KYC status: [TO BE FILLED]. Incoming wallet approval: pending. User-generated content may draw extra review scrutiny. |
| **Improvements** | Complete developer KYC (human). Register the Mainnet app and request listing by Dec 26. Run a self-audit against every line of the Listing Guidelines and record it in `MAINNET_COMPLIANCE.md` (written separately). Publish clear content rules. |

## 2. Pi utility and alignment with community/ecosystem needs

| Aspect | Detail |
|---|---|
| **What judges look for** | Pi used as a core part of the product, not a checkout button; a real need in Pi communities |
| **Evidence of success** | The "remove Pi" test: no Pi auth → no sybil resistance; no Pi payments → spam and no revenue. Real community polls created by real Pi community admins. Pi's own use of in-app surveys (S15) shows the need. |
| **Functionality required** | Pi auth gating votes; DB unique constraint on (poll, Pi user); U2A posting fee and Boost; Pi share dialog; in-app notifications |
| **Our differentiation** | The product's output — a vote count — is only meaningful because of Pi identity. Few apps depend on Pi identity this directly. |
| **Weaknesses** | The SDK does not expose KYC status, so Headcount cannot prove each voter is KYC-verified; it relies on Pi's one-account-per-person rule. Voting requires Pi Browser, which limits who can vote (by design). |
| **Improvements** | State the claim precisely everywhere: "one vote per Pi account". Show the remove-Pi test in the first 45 seconds of the demo. Recruit at least one real Pi community admin to run a real poll before submission ([TO BE FILLED] — do not claim until it happens). |

## 3. Technical completeness and innovation

| Aspect | Detail |
|---|---|
| **What judges look for** | A working end-to-end product with no dead ends; correct SDK and Platform API use; sensible architecture; something new |
| **Evidence of success** | Demo video showing sign-in → vote → reveal → create poll → pay fee → share → PiNet view → notification. Server-side payment approval/completion with `txid`. Incomplete payments recovered. Public poll pages render server-side with OG metadata. |
| **Functionality required** | Pi SDK init with sandbox flag; `/v2/me` verification; session cookie; payment approve/complete endpoints with Key auth; `onIncompletePaymentFound` handler; notification job on poll close (respecting 48/user/24h); report threshold auto-hide; admin review; first-party analytics |
| **Our differentiation** | Fee-as-spam-filter; blind results until vote or close combined with sybil resistance; one tally across every platform the link is shared to via PiNet; stamp interaction on vote |
| **Weaknesses** | Not yet built. Pi Browser-only testing slows iteration. Notifications scope behaviour on Mainnet unverified (research D2). Mainnet payments depend on wallet approval. |
| **Improvements** | Build auth and payments first (Dec 14–20) and test in Pi Browser sandbox by Dec 23. Write automated tests for vote uniqueness, payment state transitions and blind-result rules. Feature-detect notifications and degrade gracefully. |

## 4. UI/UX, accessibility, ease of navigation

| Aspect | Detail |
|---|---|
| **What judges look for** | Professional, coherent UI; obvious next action on every screen; readable on small phones in Pi Browser; accessible |
| **Evidence of success** | Consistent "ballot paper" design (off-white paper, ink black, one vermilion signal colour, serif headlines, monospace tallies). Each screen has one primary action. Contrast meets WCAG AA. Works at 360px width. Keyboard and screen-reader labels. Clear empty, loading and error states. |
| **Functionality required** | Responsive layout; accessible form controls; focus states; reduced-motion support for the stamp animation; plain-language copy explaining "why sign in" at the moment it is needed |
| **Our differentiation** | A distinct editorial look that is not Pi purple/gold and not a dark Web3 dashboard; the stamp-on-vote moment |
| **Weaknesses** | No usability testing yet. Serif and monospace fonts must render well for Vietnamese and other diacritics. The PiNet → Pi Browser hand-off is an unavoidable extra step for non-Pi-Browser visitors. |
| **Improvements** | Test with at least 5 real Pioneers in Pi Browser before Jan 1 and fix the top issues. Write the PiNet hand-off screen carefully ("Voting needs your Pi account — open this poll in Pi Browser"). Run an accessibility pass (contrast, labels, focus, reduced motion). |

## 5. Long-term utility on Pi Mainnet

| Aspect | Detail |
|---|---|
| **What judges look for** | Will people still use this in six months? Is there a sustainable model within Mainnet rules? |
| **Evidence of success** | U2A revenue model (posting fee, Boost); a roadmap toward community decision infrastructure (developer feedback, local community signals, reviews); real retention numbers |
| **Functionality required** | Fee configuration; boost scheduling; analytics on returning users; admin tools that let one person run moderation |
| **Our differentiation** | Revenue comes from the same action that keeps quality high (posting fee); no dependency on A2U or Testnet-only subscriptions |
| **Weaknesses** | No usage or revenue data yet; any claim about traction would be speculation. Small per-poll fees need volume. Solo maintenance. |
| **Improvements** | Report real metrics at submission time (visitors, sign-ins, votes, polls, 7-day returns) as [TO BE FILLED] and fill only with actual numbers. Publish a short public roadmap. |

## 6. Uniqueness and distinctive use cases

| Aspect | Detail |
|---|---|
| **What judges look for** | Something not already in the ecosystem; a use case only Pi makes possible |
| **Evidence of success** | No established general-purpose Pi polling app found (S15); a clear story of why polls on Pi are different from polls anywhere else |
| **Functionality required** | Sybil-resistant voting; PiNet-shareable poll pages; blind results |
| **Our differentiation** | "Polls where every vote is a real person" is a claim Web2 poll tools cannot make |
| **Weaknesses** | The market search was not exhaustive; a Pi poll app may exist in the Pi Browser directory. Polls are a familiar format, which can read as "simple". |
| **Improvements** | Check the Pi Browser app directory before submission (open question Q11). In the description and video, lead with the sybil problem and Pi's answer, not with "a poll app". |

---

## Community Engagement Awards (separate track, S1)

Judged on judges' evaluation plus real user engagement, retention and community traction. Up to 2 teams share 150,000 USDT.

| What counts | Our plan | Honest position |
|---|---|---|
| Real user engagement | Real polls from real community admins; shareable links | No users yet |
| Retention | Results-are-in notifications; reason to return at close | Untested |
| Community traction | Posts in Pi community groups; public "What should Headcount build next?" poll | No audience yet; social accounts [TO BE FILLED] |

No engagement, retention or traction number will be stated anywhere unless it comes from the app's own analytics.
