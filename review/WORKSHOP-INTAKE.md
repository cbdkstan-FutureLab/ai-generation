# Workshop intake review, Dec 19–20

This isolated preview uses sample data only. It accepts reserved @example.invalid addresses and a name beginning with Test followed by a space. A receipt is a request, not a seat or a verified member account.

The review handler runs only on the exact protected deployment host with AIGEN_WORKSHOP_REVIEW set to synthetic-only. The separate Supabase preview database uses its own publishable key. A random branch-scoped submission token is required for the write function. Replace __PREVIEW_SUBMISSION_DIGEST__ at install time with the SHA-256 hex digest of the token. Keep the raw token and independent rate bucket secret exclusively in protected branch variables. No service role key is used in the app.

Only the organizer's authorized database console can read the private roster. The browser has no direct table access. See the restricted roster query at the end of the review SQL. Never run this review SQL in production.
