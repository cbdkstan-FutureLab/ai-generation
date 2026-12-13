# December member release

The production RSVP switch is AIGEN_WORKSHOP_RSVP=enabled. The December event accepts one day per registered child aged 10–15 with guardian consent. The existing database trigger limits each day to 40. Membership is separate from a seat. Cancelling a reservation keeps the family profile.

The board uses the verified adult session. New text awaits review, including replies. Reported items are hidden. Member profiles, contact details and child records are never returned by the board. Only separately authorized reviewers may decide on pending and reported posts. An empty reviewer list leaves submissions pending.

Supabase Auth handles the actual email confirmation. Configure a verified SMTP sender for the production project and confirm delivery and login with an authorized non-team mailbox. Check the auth email rate limit against the expected peak registration volume before inviting families. Set the production variable AIGEN_MAIL_DELIVERY=verified and redeploy only after testing. This controls the registration notice only. It never verifies an email or bypasses the provider.

Run `node --test tests/workshop-dec.test.cjs tests/community-board.test.cjs tests/board-ui.test.cjs`. The isolated SQL fixture runs in a transaction and rolls back. Use an empty scratch schema before installation. Do not replay the release SQL against an installed project.
