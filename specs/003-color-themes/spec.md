# 003 — Light and dark color themes

## Goal

Let visitors choose a light or dark appearance for the Registration App and
restore that choice on future visits.

## Users

Any visitor using the Registration App.

## Data we collect and why

| Field                                | Why we need it                                                                                        |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Theme preference (`light` or `dark`) | Restore the visitor's chosen appearance on future visits. Store only in that browser's local storage. |

This preference is not sent to a server and is not associated with registration
details.

## Data we will NOT collect

- Name, mobile number or event choice for theme selection
- Account or user identifier, email, cookies, analytics or device fingerprint
- Birthday, address, home city or photo

## Behavior and constraints

- Before the visitor chooses a theme, follow the device's light/dark setting.
- Provide a clearly labeled, keyboard-operable control that switches themes
  immediately across the whole app, including the registration form, messages
  and seat counts.
- Save only the `light` or `dark` value in browser local storage. A saved choice
  overrides the device setting on later visits, until changed or cleared.
- If the stored value is missing or invalid, use the device setting.
- If browser storage is unavailable, allow switching for the current visit and
  clearly tell the visitor that the choice could not be saved.
- Use browser-native CSS and local app assets. Do not add a package, use a
  third-party CDN, make external requests, or store registration data in the
  theme preference.

## Acceptance criteria

1. With no saved choice, the app uses the device's light or dark setting.
2. The visitor can switch themes by keyboard or pointer, and the control
   communicates the available action and current theme state.
3. Switching updates the entire app immediately without changing registration
   form behavior, validation, messages or seat counts.
4. After a reload or later visit, the saved theme is restored even if the
   device setting has changed.
5. A missing or invalid saved value falls back to the device setting.
6. If local storage is unavailable, the visitor can still switch themes for
   the current visit and is told that the preference was not saved.
7. Browser storage contains only the theme value; no registration information
   or identifiers are added, and the theme feature makes no third-party
   requests.

## Privacy check

Theme preference is a new browser-stored field and is not currently listed in
`docs/data-inventory.md`. The user confirmed that the project's privacy
reviewer approved storing this preference. Before implementation, update the
inventory with the field, its purpose and its browser-local retention.

Privacy review: Approved by Michael Bacus (Privacy Reviewer) on 2026-12-04.
