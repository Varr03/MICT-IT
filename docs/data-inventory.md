# Data inventory

> **Sample for training only.** This file is an example written for the training. It is not official MICT policy and has not been formally approved.

What personal data the Registration App holds, why, and how long we keep it.
Update this file BEFORE any feature collects something new.

| Field          | Purpose                          | Sensitive? | Kept for              |
|----------------|----------------------------------|------------|-----------------------|
| Full name      | Name badge and participant list  | Yes*       | 30 days after event   |
| Mobile number  | Event-day updates by SMS         | Yes*       | 30 days after event   |
| Event chosen   | Seat count per event             | Yes*       | 30 days after event   |
| Email address  | Associate a confirmed registration with the submitting person, allow authorized-organizer lookup of a confirmed registration, and verify control of the inbox | Yes | 30 days after the event for confirmed registrations; delete pending registrations immediately when their 24-hour confirmation window expires |
| Verification state | Distinguish pending registrations from confirmed registrations | Yes* | With the associated registration |
| Confirmation token digest | Verify the inbox-control link using only the minimum derived token data | Yes* | Valid for at most 24 hours, single use; delete with an expired pending registration or after use |
| Theme preference (`light` or `dark`) | Restore the visitor's selected appearance on future visits | No | Browser local storage until changed or cleared |

The theme preference is browser-local, is not associated with registration
details, and is not sent to a server.

Email addresses must not appear in logs, URLs, or errors. A confirmation URL
contains only the opaque, single-use token, never an email address or
registration data; the token must not appear in logs or errors. Store only its
digest, and delete pending registration data and token metadata when the
24-hour confirmation window expires or after use. Organizer lookup is
authorization-only and must fail closed without a store-issued authorization
capability.

* Treat every row as sensitive. Names and mobile numbers identify a
  person, and an event list can reveal more about them than you expect.

## Not collected (decided)
- Birthday, address, home city, photo: no stated purpose.

## Owner
The project's privacy reviewer. Questions go to a person, not the agent.
