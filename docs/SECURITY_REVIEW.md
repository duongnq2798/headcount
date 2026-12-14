# Security review — Headcount (2026-12-14)

Scope: everything in `src/`. Method: code read, automated tests (`npm test`, 33 passing), and curl probes against a local **production** build (`next build && next start`, real Pi API base URL, placeholder key).

## Verified controls

| Threat | Control | Evidence |
|---|---|---|
| Forged identity | The client sends only the Pi access token; the server verifies it with `GET /v2/me` and takes uid/username from Pi's answer | A fake token sent to the production build was rejected by the real `/v2/me`; the app returned 401 |
| Session forgery | HS256 JWT with issuer check and 7-day expiry. `SESSION_SECRET` must be ≥32 characters and is required in production | A forged bearer token returned 401 |
| CSRF | No cookies. Auth is a bearer header only, so a cross-site request can't carry credentials | Design |
| Payment amount tampering | The price comes from our `payment_intents` row; Pi's reported amount must match exactly | `rejects a payment whose amount differs from the price` |
| Paying with another account / replayed metadata | The payment's `user_uid` must equal the intent owner and the session user | two tests |
| Wrong network (Testnet payment for a Mainnet app) | `PI_NETWORK` must match `payment.network` | test |
| Forged txid | Completion uses the txid from Pi's record; a client txid that differs is rejected | test |
| Delivering before settlement | The poll goes live only after Pi `/complete` succeeds | test |
| Double delivery | The single guarded `UPDATE … WHERE status <> 'completed'` is the only delivery point | replay test (3 calls, 1 delivery) |
| Double voting | Primary key `(poll_id, uid)` with `ON CONFLICT DO NOTHING` | test |
| Seeing sealed results early | Per-option counts are computed server-side as `null` unless the viewer voted or the poll closed. The feed and share card show totals only | test |
| Server API key exposure | Read only in `src/lib/env.ts` (`server-only` import). Never sent to the client | grep |
| Mock SDK reaching production | `NEXT_PUBLIC_PI_MOCK=1` throws at start-up in production; the mock wallet route returns 404 | curl: 404 |
| Cron endpoint abuse | Constant-time Bearer comparison; refused in production without `CRON_SECRET` | curl: 403 |
| Error leakage | Unknown errors return a generic 500; Pi errors return a generic 502. Mapping goes by error name, so it survives duplicated classes in production chunks | `tests/errors.test.ts` (found during the production-build probe and fixed) |
| Malicious user text | One sanitiser (`UserText`): strips control and bidi-override characters, `<bdi>` isolation, text nodes only. No `dangerouslySetInnerHTML` anywhere | grep |
| Input validation | zod schemas on every body. JSON content type required. Poll ids are regex-checked before queries. All queries go through Drizzle (parameterised) | code |
| Spam | Posting fee; at most 5 unpaid drafts per account; rate limits on auth, draft, vote, report, boost and events | code |

## Known gaps and accepted risks

1. **Rate limits live in process memory.** Each server instance counts separately. Hard guarantees (one vote, paid posting) are in the database. Use a shared store (e.g. Redis) if the app runs on many instances.
2. **No Content-Security-Policy yet.** The Pi SDK loads from `sdk.minepi.com` and opens its own frames. A CSP should be added once it has been tested in Pi Browser, so it doesn't break the wallet. Other security headers are set.
3. **The session token sits in `sessionStorage`**, so XSS would expose it. Mitigations: no third-party scripts other than the Pi SDK, no raw HTML rendering, React escaping, and a 7-day expiry. There is no server-side revocation list.
4. **`/api/payments/incomplete` is unauthenticated** by necessity (Pi calls the callback before our session exists). It can only complete a payment that Pi reports as having an on-chain transaction for one of our intents. It is rate-limited.
5. **Duplicate payments can't be refunded automatically.** App-to-user payments aren't generally available on Mainnet. A duplicate is completed with Pi (so the user's wallet isn't stuck), logged, and must be handled manually. Duplicates should be close to impossible: approval refuses a second payment while the first has a transaction.
6. **Close notifications are not retried.** A poll is claimed before sending, so a failed Pi notify call is logged but not repeated.
7. **The operator can see who voted for what** in the database. Ballots are secret from other users, not from whoever runs the server. `/about` and `/privacy` state this precisely ("Nobody else can see which option you chose").
8. **Admin access** is a uid allow-list (`ADMIN_UIDS`). No audit log of moderation actions yet.
