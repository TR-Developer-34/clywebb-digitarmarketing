# Project conventions
- Keep next-tier recommendations in a pure presentation helper and reuse one invitation component; this prevents inconsistent offers without changing entitlements.
- Use intent-based route preloading and retain Query-managed freshness; navigation should warm page code without caching user permissions.
- Keep theme colors and theme-picker swatches in global semantic CSS tokens so previews match the actual theme.
- Render business result lists incrementally while keeping filters, map data, counts and exports based on all matching results; large card trees should not delay navigation.
- Validate checkout origins through the shared allowlist and persist provider references before redirecting; local ownership must precede provider lookups.
- Access logging trusts only validated edge IP headers accompanied by hosting request metadata; absent trusted metadata records unknown location rather than caller claims.

- Manual payment approval is disabled; legacy approval actions are read-only and only verified provider handlers may fulfil orders, preventing staff from fabricating payment.
- Keep the homepage radar terminal presentation-only, with scoped semantic colors and finite reduced-motion-aware animation; illustrative scans must never execute or consume quota.
- Render the radar terminal only on the public landing page; member overview begins with existing quick actions rather than a duplicate product demo.
- Scope public wordmark refinements and motion to the public website; use finite CSS entrance/sweep effects with reduced-motion fallbacks rather than screenshot-derived form handlers or sound libraries.
- Keep the public website and member overview separate at the homepage using the existing auth session; marketing must not mount dashboard queries for visitors, and server authorisation remains unchanged.
- Use the optional auth mode search parameter for registration/member-login links so browser navigation and form tabs agree without replacing authentication logic.
- Match verification UI to configured auth templates: use standard links until code-bearing custom emails are installed; never resend signup confirmation for an already-confirmed address.
- Return only visibility tombstones for hidden/deleted business overrides to nonstaff; this preserves filtering without exposing staff records.
- Project radar responses through server-read entitlements before returning them; Free retains marker coordinates and scores but no paid details.
- Require current staff membership and ownership for moderator notification reads and updates in both handlers and policies; revocation must take effect immediately.
- Reject self-targeting in grant_role while preserving grants to other users; privileged callers must not award themselves membership.
