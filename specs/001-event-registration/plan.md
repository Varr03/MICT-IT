# 001 — Plan

Status: APPROVED by the project lead, 2026-11-28

## Steps
1. Form (src/index.html): name, mobile number, event select.
   Test: renders the three fields only.
2. Validation (src/register.js): required fields, PH mobile format,
   event capacity check.
   Tests: valid entry, invalid number, exactly full, one over.
3. Storage (src/store.js): in-memory store for the demo.
   Test: count per event.
4. Logging: log a request id, never the entry.
   Test: log output contains no name or number.

## Less data
The organizer view shows counts by default; names only on request.

## New packages
None.
