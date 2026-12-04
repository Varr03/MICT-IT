# 004 — Privacy and security re-check

## Scope and evidence

Re-checked `docs/constitution.md`, `docs/data-inventory.md`, the feature spec,
plan and review, all files in `.github/instructions/`, and the feature source,
seed data, and tests relevant to the four prior findings.

The four named findings are resolved in the reviewed files. The required
`npm run scan` was run for this check; it exited with status 1 and emitted no
diagnostic details. A source/test/data search found synthetic email and mobile
fixtures only in `data/seed.js`, but that search does not replace the required
passing scan. `npm test` and `npm run build` were not run in this re-check.

## Prior findings

1. **RESOLVED — Organizer authorization is no longer caller-forgeable.**
   `src/store.js:7,11,108-115` binds capability issuance to the verifier
   captured when the store is created, uses a private `Symbol` capability, and
   makes the exported store default to denying authorization. Lookup rejects
   callback arguments and arbitrary objects. `tests/register.test.js:104-146`
   covers forged functions/objects, denied identities, and valid store-issued
   capabilities.

2. **RESOLVED — Pending records have scheduled expiry.**
   `src/store.js:5,22-25,63-69` schedules removal at the 24-hour lifetime and
   removes the pending record, including its token digest. Confirmation and
   `clear()` cancel the scheduled timer. `tests/register.test.js:150-186`
   invokes the scheduled callback and verifies pending data is gone.

3. **RESOLVED — Inventory wording distinguishes the opaque URL credential.**
   `docs/data-inventory.md:21-23` now says a confirmation URL contains only
   the opaque, single-use token, never email or registration data, and separately
   prohibits tokens in logs or errors. This is consistent with
   `specs/004-require-email/spec.md:52`.

4. **RESOLVED — Test fixtures come from `data/seed.js`.**
   `data/seed.js:3-24` contains the synthetic participants and malformed mobile
   and organizer fixtures. `tests/register.test.js:6,49-82,123` imports and uses
   those fixtures; the tests no longer embed the invalid mobile literal.

## Remaining blocker

**BLOCK — Scanner result is not cleanly verifiable.** `npm run scan` exited
nonzero without reporting findings or an error detail. Although the source
search found no email-shaped or Philippine-mobile fixture literals outside
`data/seed.js`, acceptance criterion 7 and the plan require a successful scan
reporting zero findings. Resolve the scanner failure and record a passing run
before approval.

## Audit-log draft

2026-12-04 — 004 Required email and registration verification re-check

- Check: Four prior privacy findings were re-checked and resolved in the
  reviewed implementation, inventory, and tests.
- Command: `npm run scan` exited with status 1 without diagnostic details;
  test and build commands were not run in this re-check.
- Personal data: Existing synthetic fixtures remain in `data/seed.js`; no
  source-search match was found outside that file.
- Merge decision: Pending a successful, zero-finding privacy scan.

BLOCK
