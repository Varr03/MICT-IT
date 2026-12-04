# 004 — Privacy and security check

## Scope and evidence

Reviewed `docs/constitution.md`, `docs/data-inventory.md`, every file in
`.github/instructions/`, the feature spec, plan, review, and the feature source,
data, and test files.

The spec records Privacy Reviewer Michael Bacus's approval; the plan records
Project Lead Jiaan Ortilliano's approval; and the review records Named Reviewer
Karl Saberona's sign-off. Those approvals do not resolve the findings below.

`npm run scan` was attempted. It exited with status 1; the available command
output contained no finding details. A source search found the synthetic email
and mobile literals only in `data/seed.js`, but the scanner result remains
unverified. The reported `npm test` and `npm run build` results were not
re-run as part of this privacy check.

## Findings

1. **BLOCK — Organizer lookup authorization can be forged by the caller.**
   `src/store.js:76-82` accepts a caller-provided function and treats any
   function returning `true` as authorization. Since this store is part of the
   browser-loaded source, a caller can supply `() => true` and retrieve
   confirmed registration records, including names, mobile numbers, and email
   addresses. This does not enforce the spec's requirement that organizer
   results remain restricted to authorized organizers and lookup fail closed
   (`specs/004-require-email/spec.md:63`); it also conflicts with the
   privacy-instructions rule to protect collected personal data.

2. **BLOCK — Pending-record deletion is lazy, not guaranteed at expiry.**
   `src/store.js:5-17,85` removes expired pending records only when a store
   operation calls `expire`; no scheduled expiry operation is wired up. An idle
   process can therefore retain pending registration data and token metadata
   beyond the 24-hour limit. This conflicts with
   `specs/004-require-email/spec.md:47` and the retention requirement in
   `docs/data-inventory.md`.

3. **BLOCK — Inventory requirements conflict on confirmation URLs.**
   `docs/data-inventory.md:21-22` says confirmation tokens must not appear in
   URLs, then says confirmation URLs contain an opaque token. The
   implementation puts the raw opaque bearer token in the URL at
   `src/register.js:58`, as the spec permits at
   `specs/004-require-email/spec.md:52`. Clarify the inventory's distinction
   between a token and an opaque confirmation credential before treating this
   handling as approved.

4. **BLOCK — Invalid mobile fixtures bypass the seed-only test-data rule.**
   `tests/register.test.js:82,265,367` hard-codes `'12345'` instead of importing
   an invalid synthetic fixture from `data/seed.js`. This conflicts with
   `.github/instructions/test-data.instructions.md:4` and the plan's
   seed-only test-fixture requirement.

5. **BLOCK — Required scanner verification did not pass in this check.**
   The attempted `npm run scan` exited nonzero without diagnostic details, so
   this check cannot confirm the spec's zero-findings requirement
   (`specs/004-require-email/spec.md`, acceptance criterion 7). The reported
   local successful scan is noted but was not reproducible from this run.

## Draft audit-log entry

2026-12-04 — 004 Required email and registration verification

- Agents used: Spec Writer, Planner, Builder, Reviewer, Privacy & Security
  Checker
- Commands: `npm run scan` attempted; this check observed exit status 1 with
  no finding details. The reported `npm test` and `npm run build` results are
  not independently verified here.
- Personal data touched: adds email address and verification state; retains
  confirmed registration data for 30 days after the event and pending data
  only through the 24-hour confirmation window.
- Approvals recorded: Michael Bacus (Privacy Reviewer), Jiaan Ortilliano
  (Project Lead), Karl Saberona (Named Reviewer)
- Merge decision: pending resolution of privacy-check findings.

BLOCK
