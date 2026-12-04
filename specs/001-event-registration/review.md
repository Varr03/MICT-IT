# 001 — Review

## Test run (npm test)
  ✓ accepts a valid registration
  ✓ rejects an invalid mobile number
  ✓ rejects when the event is exactly full
  ✓ rejects one over capacity
  ✓ never logs the name or mobile number
  ✓ counts registrations per event
  6 passing (41ms)

## Findings
1. src/register.js:14 — capacity check used ">" instead of ">=",
   letting one extra guest in. FIXED by Builder; test added.
2. src/index.html:22 — label said "Email"; the spec says mobile
   number. FIXED.

## Checks
- Every acceptance criterion has a passing test.
- No unjustified fields.
- No tests deleted, skipped or loosened.
