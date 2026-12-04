# 001 — Event registration form

## Goal
Let guests register for an event (for example, a convention workshop)
so organizers know how many seats to prepare.

## Users
Guests (register), organizers (see the count and list).

## Data we collect and why
| Field         | Why we need it                   |
|---------------|----------------------------------|
| Full name     | Name badge and participant list  |
| Mobile number | Event-day updates by SMS         |
| Event         | Seat count per event             |

## Data we will NOT collect
- Birthday — no purpose for a one-day event (removed by the room)
- Home city — not needed for seating (removed by the room)
- Email — SMS is enough

## Acceptance criteria
1. A guest can register with name, mobile number and event.
2. Registration closes when the event is full.
3. Invalid mobile numbers are rejected with a clear message.
4. The organizer sees a count per event.
5. No personal data appears in logs.

## Privacy check
All three fields are already in docs/data-inventory.md.
Treat the participant list as sensitive: the organizer list must
never be shared by open link. Delete 30 days after the event.

Privacy review: not needed (no new personal data).
