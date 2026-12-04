# 004 - Required email and registration verification

## Privacy prerequisite

Status: Approved by Privacy Reviewer Michael Bacus on 2026-12-04.

The privacy review is settled and construction may proceed only after the
inventory update below is complete.

Before any source, test, or build change, update
`docs/data-inventory.md` to add:

- Field: Email address
- Purpose: Associate a confirmed registration with the submitting person,
  allow authorized-organizer lookup of a confirmed registration, and verify
  control of the inbox
- Sensitive: Yes
- Retention: 30 days after the event for confirmed registrations; delete
  pending registrations immediately when their 24-hour confirmation window
  expires
- Verification state: retain with the associated registration
- Confirmation token: retain only the minimum digest data needed for
  verification, valid for at most 24 hours, single use, and deleted with an
  expired pending registration

The inventory must state that email and tokens must not appear in logs, URLs,
or errors, and that organizer lookup is authorization-only. The inventory
update is the first implementation step and must be committed or present in
the worktree before source code is edited.

## Implementation approach

Use the existing native Node/JavaScript setup and keep the app
zero-dependency.

1. In `data/seed.js`, add synthetic participant email fields using only
   reserved `example.test` addresses and add synthetic malformed, expired,
   reused, and lookup cases as separate imported fixtures if needed. No
   email-shaped literal may be added anywhere else. Existing mobile fixtures
   remain synthetic and mobile usage remains unchanged.

2. Add required email address capture to `src/index.html`. Keep the field
   required by native form markup and use generic validation messaging.

3. Extend `src/register.js` with email validation and pending-registration
   state. Validate name, mobile, event, and email without echoing or logging
   the submitted values. Malformed or missing email input returns a generic
   failure message.

4. Add a native, injected email-delivery adapter boundary in JavaScript. The
   adapter is an ordinary function parameter such as
   `sendConfirmation({ deliveryTo, confirmationUrl })` or an injected delivery
   object, never an SMTP implementation or package. The registration module
   supplies the adapter with the opaque token URL, and test doubles implement
   delivery in memory. The adapter must never log, return, or expose the
   recipient address or token outside the delivery call. No external email
   service or network package is introduced.

5. Add pending and confirmed records to `src/store.js` in memory. A pending
   record contains only the registration fields and the minimum token metadata
   needed for verification. Capacity and organizer lists count only confirmed
   records. Pending records and token metadata are removed by an explicit
   expiration operation after 24 hours.

6. Generate verification tokens with native Web/Crypto or Node capabilities,
   such as `crypto.randomUUID()` or the same platform's random token API.
   Store only a derived token value, never the plaintext confirmation token.
   The confirmation URL contains only an opaque token; it must never contain
   an email address or registration data. The application must not log or
   render the token. Treat invalid, expired, and reused tokens with one generic
   message and no registration detail.

7. Add an internal confirmation function and an authorized-only internal
   organizer lookup function. Neither function may create an unauthenticated
   route, public URL, or `/admin` page. Lookup must require an authorization
   capability or organizer-identity check supplied by the caller and must fail
   closed. Public/browser code must not expose the participant list or lookup
   API. No source or test yet adds an authorization route or UI.

8. Update `src/app.js` to submit email through the existing registration
   path and report pending rather than registered. Preserve existing mobile,
   event, capacity, theme, and seat-count behavior. Add a confirmation-link
   handling hook only as an internal module/testable entry point; do not add a
   public lookup route.

9. Add or update tests only after the synthetic fixtures and source modules
   are ready. Tests import all participants and email fixtures from
   `data/seed.js`, inject a silent logger and an in-memory email adapter, and
   use fake clocks or explicit timestamps for expiration. Test assertions must
   never print or interpolate the submitted email or token.

## Acceptance test coverage

Every acceptance criterion gets a focused automated test:

1. **Required email validation**
   - Reject missing and malformed synthetic email values while keeping the
     submitted value out of messages and logs.
   - Valid synthetic email values continue through registration validation.
   - Preserve rejection behavior for missing names and invalid mobile numbers.

2. **Pending registration and delivery**
   - Verify otherwise valid details create one pending record and invoke the
     injected email adapter exactly once.
   - Verify pending records do not increment `store.count(event)` and are absent
     from authorized-organizer results.
   - Keep the normal mobile/SMS and event behavior unchanged.

3. **Confirmation and organizer lookup**
   - Follow a valid synthetic confirmation token through the confirmation
     module and verify the registration becomes confirmed.
   - Verify the confirmed record increments event capacity and is returned only
     by the authorized organizer lookup module for the synthetic email fixture.
   - Verify the same lookup call fails closed without authorization.

4. **Opaque, single-use, expiring link**
   - Verify a confirmation link uses only an opaque token and no email or
     registration fields.
   - Verify a first use confirms once, a reused token is rejected, and a token
     older than 24 hours is rejected.
   - Verify invalid, expired, and reused cases return one generic message with
     no email, token, or registration detail.

5. **Retention and expiration**
   - Advance beyond 24 hours and verify pending data and token metadata are
     deleted.
   - Verify capacity remains unchanged after pending expiration.
   - Verify confirmed fixture retention metadata remains tied to the
     30-day-after-event period and no premature deletion occurs.

6. **Privacy-safe logs, URLs, and errors**
   - Capture log output and assert it contains no synthetic name, mobile,
     email, or token.
   - Assert confirmation URLs contain no email or registration detail and
     application errors/logs contain no token or personal data.
   - Assert request IDs remain the only operation identifier used in logs.

7. **Synthetic test data and scanner**
   - Import participant email fixtures from `data/seed.js`; scan source,
     tests, scripts, and data for email-shaped or PH mobile literals.
   - Verify `npm run scan` reports `Personal data scan: 0 findings`.
   - Verify no email-shaped strings are introduced in tests or source outside
     the seed file.

8. **Existing behavior regression**
   - Re-run existing valid/invalid mobile, exactly-full, one-over, per-event
     counting, and theme tests.
   - Verify mobile values remain on the existing synthetic event-update path
     and email is never used as an event-update channel.
   - Verify confirmed registration counts still enforce capacity and no
     personal data is logged.

## Files expected to change

- `docs/data-inventory.md` - updated first, before any source changes
- `data/seed.js` - synthetic email fixtures and related lookup/invalid fixtures
- `src/index.html` - required email field
- `src/register.js` - email validation, pending registration, and confirmation
  delivery boundary
- `src/store.js` - pending/confirmed state, expiration, capacity, and
  authorized internal lookup
- `src/app.js` - pending-registration submit behavior and existing UI
  preservation
- `tests/register.test.js` - acceptance criteria 1-6 and 8
- `tests/theme.test.js` - preserve acceptance criterion 8 theme behavior
- A focused email feature test file may be added only if it imports every
  synthetic email fixture from `data/seed.js`

No package manifest, lockfile, SMTP package, provider adapter, CDN, or external
service is expected.

## Risks and mitigations

- **Email enumeration:** pending and invalid/expired/reused confirmation paths
  use generic responses; organizer lookup is unavailable except through an
  authorized internal module.
- **Token leakage:** use native unpredictable tokens, store only derived token
  metadata, exclude tokens and emails from logs/errors, and invalidate after use.
- **Capacity races:** increment capacity only on confirmed transitions and
  recheck capacity before confirmation.
- **Expired pending cleanup:** centralize expiration in `store.js` and apply it
  before counts or lookup; never leave an expired pending record or token.
- **External delivery dependency:** inject an in-memory/native adapter boundary
  and add no provider package or service. The adapter is the only email-delivery
  seam.
- **Synthetic-data leakage:** add email literals only to `data/seed.js`, import
  them in tests, and verify `npm run scan` before implementation is considered
  complete.
- **Accidental public lookup:** do not add routes, URL handlers, or UI for
  organizer lookup; expose only an authorized internal/module function.

## Verification

Implementation is complete only after:

- `docs/data-inventory.md` was updated before source changes
- Privacy sign-off remains recorded in `specs/004-require-email/spec.md`
- `npm test` passes
- `npm run build` succeeds
- `npm run scan` reports 0 findings
- All 8 acceptance criteria have passing focused tests
- No source, test, log, error, or public route exposes email or token data

## New packages

None. Reuse the existing native JavaScript, Node test runner, Node file system,
and Web/Node crypto capabilities already available in the project.

Status: Approved by Jiaan Ortilliano (Project Lead) on 2026-12-04.
