# Project conventions
- Keep next-tier recommendations in a pure presentation helper and reuse one invitation component; this prevents inconsistent offers without changing entitlements.
- Use intent-based route preloading and retain Query-managed freshness; navigation should warm page code without caching user permissions.
- Keep theme colors and theme-picker swatches in global semantic CSS tokens so previews match the actual theme.
- Render business result lists incrementally while keeping filters, map data, counts and exports based on all matching results; large card trees should not delay navigation.
- Validate checkout origins through the shared allowlist and persist provider references before redirecting; local ownership must precede provider lookups.
- Access logging trusts only validated edge IP headers accompanied by hosting request metadata; absent trusted metadata records unknown location rather than caller claims.

- Reverse add-on credits only through the service-role reversal function after the provider report names the order as refunded or cancelled; spent credits become debt netted from later grants, so refunds never leave usable paid balance.
- Manual payment approval is disabled; legacy approval actions are read-only and only verified provider handlers may fulfil orders, preventing staff from fabricating payment.
- Keep the homepage radar terminal presentation-only, with scoped semantic colors and finite reduced-motion-aware animation; illustrative scans must never execute or consume quota.
- Render the radar terminal only on the public landing page; member overview begins with existing quick actions rather than a duplicate product demo.
- Scope public wordmark refinements and motion to the public website; use finite CSS entrance/sweep effects with reduced-motion fallbacks rather than screenshot-derived form handlers or sound libraries.
- Keep the public website and member overview separate at the homepage using the existing auth session; marketing must not mount dashboard queries for visitors, and server authorisation remains unchanged.
- Use the optional auth mode search parameter for registration/member-login links so browser navigation and form tabs agree without replacing authentication logic.
- Match verification UI to configured auth templates: use standard links until code-bearing custom emails are installed; never resend signup confirmation for an already-confirmed address.
- Return only visibility tombstones for hidden/deleted business overrides to nonstaff; this preserves filtering without exposing staff records.
- Keep the illustrative business catalogue server-only and project visibility before every response; user-scoped queries prevent hidden records leaking through assets or detail metadata.
- Bind iyzico tokens to local pending orders before provider requests and verify merchant, price and currency before fulfilment; callbacks must not probe arbitrary payments.
- Scope event-triggered audit retention to the acting account and neutralize spreadsheet formulas at CSV boundaries; unrelated audit history and exported data must remain inert.
- Project radar responses through server-read entitlements before returning them; Free retains marker coordinates and scores but no paid details.
- Require current staff membership and ownership for moderator notification reads and updates in both handlers and policies; revocation must take effect immediately.
- Reject self-targeting in grant_role while preserving grants to other users; privileged callers must not award themselves membership.
- Radar credits charge each newly unlocked business once per account, monthly allowance first and purchased credits second; atomic row locks prevent duplicate or negative charges.
- Debit radar credits only after successful provider results and return only unlocked IDs; map/list and credit summaries must use the same server response.
- Keep Discover view admission, visible-ID selection and radar debit in one database transaction after Guard/provider success; clients must display every returned charged result.
- Keep support transitions atomic and closed threads immutable, stamp message times in Cloud, and confine audit writes and payment references to verified server handlers; this prevents duplicate alerts and forged histories.
- Run radar searches only from explicit scan actions, not coordinate/theme effects; render changes must not silently spend credits.
- Keep radar balances, unlocks and usage history in Cloud and share one user-scoped Query/panel; browser result caches must not cross account boundaries.
- Authentication email delivery uses the managed SDK handler under /lovable/email/auth; preserve its caller verification and bypass app redirects without creating queue infrastructure.
- Keep email bodies white with ClyWebb blue accents and use the app's public URL independently of the sender domain; email DNS does not imply website hosting.

- Enforce persistent, atomic per-account Guard admission before radar provider calls, support writes and checkout creation; reject with retry time rather than sleeping in Workers.
- Guard cooldowns never change package entitlements or roles; only current admins may read real incident records and no client may edit Guard state.
- Render visual atmosphere with semantic tokens and pausable, reduced-motion-aware animation; touch, keyboard and pointer feedback must remain visible without affecting actions.

- Keep the amber marketing palette scoped to .public-site and its illustrative hero in PublicAmberHero; never change member theme, auth, credit or payment logic for a public redesign.

- Phone app (expo/) shares web accounts and data through typed operations under src/routes/api/public; never query tables from phone code.
- Route fixed interface labels through i18n or ui-copy so Turkish and English stay complete; never translate account or business data.
