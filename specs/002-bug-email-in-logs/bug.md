# 002 — Bug: registrant email appears in server logs

## Steps to reproduce
1. Register with a malformed entry (old form version still sends email).
2. Open the server log.

## Expected
The log shows a request id only.

## Actual
The log line includes the full email address:
  ERROR invalid entry for test.participant01@example.com

## Privacy impact
HIGH — personal data in logs breaks Article 5. Logs are kept longer
than registrations and are read by more people.

## Fix
- Log the request id instead of the entry.
- Added a test: log output never contains "@" or a mobile number.
- Checked the fix does not just hide the error: the error is still
  logged, without the personal data.

Status: FIXED, see docs/audit-log.md, 2026-11-30.
