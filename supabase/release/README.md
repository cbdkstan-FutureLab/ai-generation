# December member release

The production RSVP switch is AIGEN_WORKSHOP_RSVP=enabled. The December event accepts one day per registered child aged 10–15 with guardian consent. The existing database trigger limits each day to 40. Membership is separate from a seat. Cancelling a reservation keeps the family profile.

Apply automatic_board.sql after moderated_member_board.sql. Text passes through a block list and a conservative vocabulary check. Unrecognized messages remain visible only to their author and reviewers until the automated second check. The operator-only resolve_check function checks a pending item's ID and digest before marking it live or requesting a rewrite. A reported message stays hidden. Neither flow grants moderator permissions. Approved replies appear under their parent post.

Supabase Auth handles the actual email confirmation. Configure a verified SMTP sender for the production project and confirm delivery and login with an authorized non-team mailbox. Check the auth email rate limit against the expected peak registration volume before inviting families. Set the production variable AIGEN_MAIL_DELIVERY=verified and redeploy only after testing. This controls the registration notice only. It never verifies an email or bypasses the provider.

Run `node --test tests/workshop-dec.test.cjs tests/community-board.test.cjs tests/board-ui.test.cjs`. The isolated SQL fixture runs in a transaction and rolls back. The test fixture uses a separate test schema with synthetic accounts. Do not replay the release SQL against an installed project.
