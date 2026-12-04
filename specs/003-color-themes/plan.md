# Plan: 003 - Light and Dark Color Themes

## Privacy prerequisite

The privacy review is approved in `specs/003-color-themes/spec.md`.

Before any implementation change, update `docs/data-inventory.md` to add the
theme preference:

- Field: `Theme preference` (`light` or `dark`)
- Purpose: Restore the visitor's selected appearance on future visits
- Sensitive: No
- Retained: In browser local storage until changed or cleared

State in the inventory that the value is browser-local, is not associated with
registration details, and is not sent to a server.

## Implementation approach

Use browser-native HTML, CSS, and JavaScript only. Do not add npm packages,
third-party CDNs, external requests, or build dependencies. The existing
zero-dependency setup remains unchanged.

1. Add a small theme module in `src/theme.js` to encapsulate:
   - Reading a saved value from browser local storage
   - Accepting only `light` and `dark`
   - Reading `prefers-color-scheme` from the browser
   - Applying the resolved theme to the document
   - Saving only the selected theme value
   - Detecting unavailable or throwing local-storage access

2. Add native CSS in `src/theme.css` for light and dark custom-property themes.
   Apply the variables to the page, form, controls, status message, and seat
   count content so switching changes the entire app immediately.

3. Update `src/index.html` to:
   - Load the theme stylesheet
   - Add a clearly labeled theme control outside the registration form
   - Include accessible current-state and available-action text that can be
     updated by JavaScript
   - Continue loading `app.js` as the existing entry point

4. Update `src/app.js` to initialize the theme module and connect the control
   to a pointer/keyboard-operable switch. Preserve the registration submit
   handler, validation, seat count logic, and stored registration behavior.
   The switch must use native button activation and remain operable by pointer
   or keyboard.

5. Keep registration data out of theme storage and out of theme module state.
   No names, mobile numbers, event choices, identifiers, cookies, or analytics
   fields will be read or written by the theme feature.

## Test approach

Use the existing Node test runner and fake browser dependencies; do not add a
DOM package. Extend `tests/register.test.js` only where registration behavior
must be guarded, and add `tests/theme.test.js` for theme behavior. Test data
must come from `data/seed.js`; theme tests use only synthetic constants for
storage values and fake preferences.

Add one focused automated test for each acceptance criterion:

1. **No saved choice follows the device**
   - Test missing storage against both `prefers-color-scheme: light` and
     `prefers-color-scheme: dark`.
   - Verify the resolved and applied theme matches the device preference.

2. **Keyboard/pointer control exposes state and action**
   - Test native button activation semantics and accessible label/action text.
   - Verify that switching from each theme updates `aria-pressed` or the
     equivalent current-theme label and the text describing the next action.
   - The automated test should cover activation rather than add custom mouse or
     keyboard event handlers.

3. **Switching updates the whole app without changing registration**
   - Test the resolved theme is applied to the document root and assert that
     form submission, validation, messages, and seat counts use the existing
     registration paths unchanged.
   - Include a guard that a valid synthetic registration still follows the
     existing `register()` behavior after a theme switch.

4. **Reload/restored choice overrides the device**
   - Test a saved `light` or `dark` value is restored and overrides a
     conflicting fake device preference on initialization/reload.

5. **Missing or invalid storage falls back to the device**
   - Test missing storage, `null`, and invalid strings.
   - Verify invalid values are not applied or used as saved state and the
     device preference is selected.

6. **Unavailable storage allows in-page switching with a warning**
   - Use a throwing get/set storage fake.
   - Verify both read and write failures allow switching for the current visit
     and set a visible, accessible status explaining that the preference could
     not be saved.

7. **Storage and network isolation**
   - Verify browser storage receives only `light` or `dark`.
   - Verify no registration entry or identifier is passed to storage.
   - Verify the implementation contains no external URL, CDN, analytics, or
     third-party request path and makes no network request for theme changes.
   - Invalid or unavailable storage must not create alternate stored values.

## Files expected to change

- `docs/data-inventory.md` - record the approved browser-local field
- `src/index.html` - theme control and stylesheet link
- `src/app.js` - initialize and connect the theme feature
- `src/theme.css` - light/dark whole-app styles
- `src/theme.js` - native theme resolution, persistence, and UI state
- `tests/theme.test.js` - acceptance criteria 1-7 and edge behavior
- `tests/register.test.js` - guard registration behavior covered by criterion 3

No new package or package manifest change is expected.

## Risks and mitigations

- **Storage throws or is disabled:** resolve against the device setting, keep
  an in-memory theme, and show an accessible save warning.
- **Invalid saved value:** validate with an exact allowlist of `light` and
  `dark`; never persist or apply the invalid value.
- **Flash of wrong theme:** add a small inline initialization hook in the page
  head or initialize the module before app content interaction; CSS must still
  work with native browser assets.
- **Unintended registration changes:** isolate theme state and storage from
  `register()`, `store.js`, and `app.js` form handling; run the full existing
  test suite plus the new focused tests.
- **Accessibility regressions:** use a native labeled button, visible focus,
  and text/state updates for both current theme and available action.

## Verification

Implementation is complete only after:

- `docs/data-inventory.md` is updated before source changes
- `npm test` passes
- `npm run build` succeeds and copies the native theme assets
- `npm run scan` reports no personal-data findings
- All seven acceptance-criteria tests are present and pass
- The page is manually checked with pointer and keyboard input, conflicting
  device/saved preferences, unavailable local storage, and both light/dark
  device settings

Status: Approved by Jiaan Ortilliano (Project Lead) on 2026-12-04.
