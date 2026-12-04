# 004 — Required email and registration verification

## Goal

Let guests submit a required email address with their registration. Use the
address to help authorized organizers find a registration and to verify
control of the email inbox before the registration is complete.

## Users

- Guests submit and confirm their registration.
- Organizers find and view confirmed registrations.

## Data we collect and why

| Field              | Why we need it                                                                                                                                                             | Retention                                                                                                                            |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Full name          | Name badge and participant list                                                                                                                                            | 30 days after the event                                                                                                              |
| Mobile number      | Event-day updates by SMS                                                                                                                                                   | 30 days after the event                                                                                                              |
| Event chosen       | Seat count per event                                                                                                                                                       | 30 days after the event                                                                                                              |
| Email address      | Associate the address with the registration, let authorized organizers find the confirmed registration, and verify control of the inbox through a confirmation link        | 30 days after the event for confirmed registrations; delete an unconfirmed pending registration when its link expires after 24 hours |
| Verification state | Distinguish pending registrations from registrations whose email control was confirmed; only confirmed registrations count toward capacity and appear in organizer results | With the associated registration                                                                                                     |
| Confirmation token | Complete the one-time email-control check                                                                                                                                  | Valid for at most 24 hours; invalidate after use and delete when expired                                                             |

Email is personal data and is a new field: it is not in
`docs/data-inventory.md`. The previous registration spec excluded email because
SMS was sufficient for event-day updates. This feature changes the purpose:
email will be used for registration lookup and inbox-control verification, not
as another event-update channel. Adding an email address creates an additional
identifier that can link a person to a registration and could expose or enable
enumeration of registrations if mishandled.

## Data we will NOT collect

- Birthday, home city, address, or photo; these have no registration purpose.
- Email for marketing or event-day updates; SMS remains the event-day channel.
- Any additional profile details not needed to register, find the registration,
  or verify control of the email inbox.

## Privacy and handling requirements

- **Privacy review is REQUIRED before implementation** under Article 8. Email
  is absent from the current data inventory and is new personal data.
- Before implementation, update `docs/data-inventory.md` to include email,
  its lookup and inbox-control verification purposes, its sensitive status,
  and its retention. Document that pending registrations and their tokens are
  deleted when the 24-hour confirmation window expires.
- Michael Bacus, Privacy Reviewer, must review and sign off before this feature
  is built. The status below is pending; this spec is not privacy approval.
- Never log or expose an email address in application logs, URLs, or error
  messages. Use request IDs in logs. Do not put an email address in the
  confirmation URL; it must contain only an opaque, single-use token.
- Do not echo the submitted address in validation or verification errors.
  Invalid, expired, or reused links must show a generic message that does not
  reveal an email address or registration details.
- Store only the minimum confirmation-token data needed to verify it. Tokens
  must be unpredictable, single-use, expire within 24 hours, and be invalidated
  after use. Never log or expose a token.
- Send confirmation messages only through an email-delivery method approved
  under the project’s approved-tools rules. No provider or package is approved
  by this spec.
- Organizer lookup and registration results must remain restricted to
  authorized organizers; never expose the participant list by open link.
- Tests and demos must use synthetic records from `data/seed.js` only. Put
  synthetic email values there (for example, addresses on the reserved
  `example.test` domain) and import the records in tests. `npm run scan` scans
  `src`, `tests`, `scripts`, and `data`, but explicitly exempts
  `data/seed.js`; therefore, do not place email literals in those other
  scanned files. The scanner detects email-shaped strings matching
  `[\w.+-]+@[\w-]+\.[\w.]+`.

## Acceptance criteria

1. The registration form requires an email address. Missing or malformed
   addresses are rejected without echoing the submitted value.
2. Submitting otherwise valid registration details creates a pending
   registration and sends a confirmation link to the submitted address.
   Pending registrations do not count toward event capacity and are not shown
   to organizers.
3. A guest who follows a valid confirmation link completes the registration.
   The confirmed registration then counts toward capacity and can be found by
   an authorized organizer using its email address.
4. A confirmation link contains no email address, is single-use, and expires
   24 hours after issuance. Invalid, expired, or reused links do not complete
   registration and return a generic error without email, token, or
   registration details.
5. An unconfirmed pending registration and its verification token are deleted
   when the 24-hour link expires. Confirmed registration data follows the
   30-day-after-event retention period.
6. Logs, URLs, and errors contain no email address or confirmation token. Logs
   use a request ID to identify a failed operation.
7. Automated tests use synthetic records imported from `data/seed.js`, and
   `npm run scan` reports zero findings.
8. Existing behavior remains: mobile numbers are used for event-day SMS,
   event capacity is enforced, and no personal data is logged.

## Privacy Reviewer sign-off

- Reviewer: Michael Bacus
- Status: Approved — privacy review completed before implementation.
- Decision: Approved
- Date: 2026-12-04
- Comments: Approved on condition that docs/data-inventory.md is updated before implementation, no email or token appears in logs/URLs/errors, pending records expire after 24 hours, and all synthetic email test data lives only in data/seed.js.
