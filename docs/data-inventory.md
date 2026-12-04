# Data inventory

> **Sample for training only.** This file is an example written for the training. It is not official MICT policy and has not been formally approved.

What personal data the Registration App holds, why, and how long we keep it.
Update this file BEFORE any feature collects something new.

| Field          | Purpose                          | Sensitive? | Kept for              |
|----------------|----------------------------------|------------|-----------------------|
| Full name      | Name badge and participant list  | Yes*       | 30 days after event   |
| Mobile number  | Event-day updates by SMS         | Yes*       | 30 days after event   |
| Event chosen   | Seat count per event             | Yes*       | 30 days after event   |
| Theme preference (`light` or `dark`) | Restore the visitor's selected appearance on future visits | No | Browser local storage until changed or cleared |

The theme preference is browser-local, is not associated with registration
details, and is not sent to a server.

* Treat every row as sensitive. Names and mobile numbers identify a
  person, and an event list can reveal more about them than you expect.

## Not collected (decided)
- Birthday, address, home city, photo: no stated purpose.

## Owner
The project's privacy reviewer. Questions go to a person, not the agent.
