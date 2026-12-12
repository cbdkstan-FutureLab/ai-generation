# December 19–20 workshop enrollment: installed-schema adapter
 
This candidate keeps production site snapshot 4283c88 intact and uses the existing Auth candidate plus the exact three schema migration files at Stella's c7d7d89. The earlier standalone migration and RPCs are deliberately not included. No client service-role credential is needed; server requests use the verified guardian's own access token and filter by that guardian. No child email or date of birth. General membership rows can represent ages 5–20; only ages 10–15 can reserve this workshop. The two days are full-day cohorts (10am–12pm lesson, 2–4pm practical and competition, with lunch break).
 
- Separate stable student UUID and seat records; retrying the same student/day cannot create an extra seat, and same-name siblings can hold separate profiles. Guardian can cancel only their own workshop seat; membership remains. Submission requires explicit current rules and guardian consent. Saved membership is reported separately from a full or unconfirmed seat. The app must not claim a seat until database confirmation.
- The verified table policy does not expose other guardians' reservations, so the UI does not publish a made-up remaining count. It reports sold-out on the authoritative capacity response. A global availability indicator would need a narrowly scoped approved database function.
- Public runtime remains fail-closed behind the existing production project and canonical host checks and a separate workshop flag. Standard protected Vercel Preview does not exercise this Auth path. An isolated, explicitly approved protected deployment/session/sender must be prepared and verified before sharing live registration. No actual recipients, records or migrations are touched by tests.
 
## Reproduce locally
 
```sh
npm install --no-save --no-package-lock @electric-sql/pglite@0.6.3 playwright
npx playwright install chromium
node --test tests/auth-live.test.cjs tests/workshop-db.test.mjs tests/workshop-mobile.test.cjs
```
 
Optional CHROMIUM_PATH for a preinstalled browser. The mobile test uses a temporary local OpenSSL certificate and a simulated Auth/PostgREST bridge to local PostgreSQL.
 
## Release gates
 
1. Have the database owner reconcile the third migration history drift (the age column and correct workshop policy were visible in live metadata, but the third migration was absent in the ledger) and reduce default authenticated grants to approved row operations. Leave email confirmation enabled. Verify the consent/rules/privacy copy displayed to guardians matches the versions recorded, including when JavaScript is disabled. This review does not change production SQL or settings.
2. Set up the approved, no-cost sender and exact callback scoping. Test two authorized non-team inboxes, confirmations in both orders in the same browser, password sign-in, preserved callback query, verification failure/recovery, withdrawal and sign-out. Validate live email throttling, official SMTP documentation: https://supabase.com/docs/guides/auth/auth-smtp
3. On the authorized isolated environment test capacity from independent database connections, RLS using two real account sessions, cancellation, and verify a mobile password-auth signup-to-seat journey. Keep public pages and poster intact until the registration gate is cleared; then align cap and guardian CTA together.
4. Do not promote until exact approval by Stella. No personal data in review fixtures.
