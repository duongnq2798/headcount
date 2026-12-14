# Headcount design system

## Concept: the ballot paper

Headcount is about counting people honestly, so the interface borrows from the most trusted counting object people know: the paper ballot and the tally sheet.

- **Material:** newsprint paper (`--paper #F3F0E8`), slips on a lighter stock (`--surface #FBFAF6`).
- **Ink:** near-black (`--ink #141311`) for everything that is fact.
- **One signal colour:** vermilion (`--stamp #B3301A`), the returning officer's stamp. It marks your choice (✕), your vote ("Your vote" stamp), the winner's bar, the fifth stroke of a tally, and the main action. It is never decorative.
- **Deliberately not used:** purple or gold (Pi's palette, which the trademark guidelines say to avoid), dark crypto dashboards, gradients, glassmorphism, 3D or particles.

### Metaphor → data state

| Data state | Visual |
|---|---|
| Vote count | Tally strokes: four uprights, the fifth crosses in vermilion (`components/Tally.tsx`) |
| Your choice before casting | A vermilion ✕ in the ballot box |
| Results sealed | A dashed "sealed" panel with a tally of the vote count |
| Results unsealed | Bars filled with diagonal tally strokes, ink for others and vermilion for the winner |
| Your vote counted | The "Your vote" stamp lands (scale and fade, 320 ms) |
| Closed with a winner | "Most votes" ink stamp |
| Draft, not paid | Dashed border, "Draft · not live" pill |
| Featured | Vermilion border around the slip, a "Featured" stamp, and a "Featured" pill on the poll page |
| Open | A pill with a slowly pulsing dot (only when motion is allowed) |

Score against the "metaphor test": every state has a variant, the drawing comes from real counts, and it appears in the hero, the state display, the main action and the done state. It also ruled out a leaderboard of "top voters", which can't be drawn as a ballot and would reward volume over honesty.

## Signature interaction: hold to stamp

A vote is final, so casting it is a deliberate **600 ms press-and-hold** (`components/HoldButton.tsx`). A vermilion fill sweeps across the ink button while you hold.
- An early release does nothing, and the button shakes once (only with motion allowed).
- **Enter** casts immediately; holding **Space** works like a press. A click from assistive technology (`detail === 0`) casts.
- Phases follow the server: "Counting your vote…" until the API answers, and the stamp appears only after the vote is stored. A screen-reader announcement follows and focus moves to the results heading.

## Voices

| Voice | Font | Used for |
|---|---|---|
| Proclaim | Archivo, width 125%, weight 800 | Headlines, questions, wordmark |
| Interface | Archivo, width 100% | Body, forms, buttons |
| Ledger | JetBrains Mono, tabular numbers | Counts, times, handles, transaction ids, the proof line |

All user-written text (questions, options, usernames) goes through `components/UserText.tsx`: control and bidi-override characters are stripped, direction is isolated with `<bdi>`, and it renders as text only.

## Tokens and accessibility

- Contrast is checked by `tests/contrast.test.ts` against the real token values: text ≥4.5:1 on every surface, body ≥7:1, borders and focus ≥3:1.
- The focus ring is a blue outside the palette (`--focus`), so it is never confused with state.
- Colour is never the only signal: states carry a word (Open / Closed / Draft / Featured) and a shape (filled versus hollow dot, dashed versus solid border).
- Touch targets are ≥44 px (main actions 48–60 px).
- Reduced motion: no pulse, no shake, no bar growth; the stamp becomes a 120 ms fade.
- Vietnamese diacritics: fonts include the Vietnamese subset; headings get taller line-heights under `:lang(vi)`.

## Layout

- **390 px:** one column; stacked CTAs; sticky header; proof line shortened to "One Pi account, one vote · how it works →".
- **768 px:** one column, wider measure.
- **1440 px:** feed in two columns. The Ask page gets a live ballot preview in the right column (a consequence of the form, not filler).

## Honesty frame

- A proof line on every page: "One Pi account, one vote · enforced by the database, not by trust · how it works →". It links to `/about`, which lists what is guaranteed **and where the guarantee stops** (accounts, not verified identities; self-selected voters).
- No fake numbers anywhere. Empty states say so ("No open polls right now").
- The footer states privacy facts: "No trackers · No ads · No email or phone collected".

## Copy rules

- Nothing reads "counted", "live" or "paid" before the server confirms it.
- Payment phases come from the SDK callbacks: "Confirm in your Pi wallet…", "Checking the payment…", "Waiting for your signature…", "Recording on Pi Network…".
- Errors say what happened and what to do ("Payment cancelled, so your poll isn't live. Your draft is saved in your profile…").

## Known design gaps

- Self-hosted subset fonts and metric-matched fallbacks (we use `next/font/google`, which self-hosts at build time but needs network access during the build).
- No dark theme, on purpose: light paper is the brand.
- Screenshots at 768 px and Lighthouse runs on a production deployment are still to do.
