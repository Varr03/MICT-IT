# Understanding & Writing a Real-World Spec (`spec.md`)

A **spec** (short for *specification*) describes **what** we are building, **for whom**, and **why**, before anyone decides *how*. In real-world repositories, a spec serves two primary purposes:

1. **Agreement before code:** The requester, the team and the privacy reviewer agree on the outcome while changes are still cheap (editing a sentence, not rewriting code).
2. **Instructions for the builder:** In AI-assisted development, the agent builds *exactly* from the spec. A vague spec gets you confidently built wrong software.

> **Rule of thumb:** The spec is the family telling the architect what they need ("three bedrooms, a ramp for Lola, done before the rainy season"). It never says what brand of cement to use.

Before AI, the same document went by other names: *requirements document*, *PRD* (product requirements document), *user stories*. GitHub's **Spec-Kit** made `spec.md` the standard name, one per feature folder (`specs/001-feature-name/spec.md`), written with `/speckit.specify` or, in this repo, `/new-feature`.

Unlike training samples, a production spec is **testable and traceable**: every requirement has an ID, every requirement can be checked, and every open question is marked instead of guessed.

---

## Real-World Examples

### Example 1: Feature Spec (Spec-Kit Style)
*The common production shape. Notice the requirement IDs (`FR-001`), the Given/When/Then scenarios a tester can follow, and the `[NEEDS CLARIFICATION]` marker: the AI is told to mark unknowns, not invent answers.*

```markdown
# 003 — Waitlist when an event is full

**Status:** Draft · **Requester:** Events team · **Approver:** Project Lead

## Problem
When a workshop fills up, guests leave and organizers lose them. Seats freed by
cancellations stay empty.

## User Stories
1. (P1) As a guest, I want to join a waitlist when an event is full,
   so I can still get a seat if someone cancels.
2. (P2) As an organizer, I want waitlisted guests promoted automatically,
   so freed seats don't stay empty.

## Acceptance Scenarios
- Given an event is full, When a guest registers, Then they are offered the waitlist.
- Given a guest cancels, When a waitlisted guest exists, Then the first one in line gets the seat.
- Given a guest is promoted, When they don't confirm within 24 hours, Then the seat goes to the next in line.

## Functional Requirements
- FR-001: The system MUST keep waitlist order by time of joining.
- FR-002: The system MUST notify a promoted guest by SMS.
- FR-003: A guest MUST be able to leave the waitlist at any time.
- FR-004: Waitlist size per event is [NEEDS CLARIFICATION: unlimited or capped?]

## Edge Cases
- Two cancellations at the same second · a guest on the waitlist of two events · event cancelled entirely.

## Data (no purpose, no field)
| Field | Purpose | New? |
| :--- | :--- | :--- |
| Waitlist position | Fair order | Yes (not personal) |
| Mobile number | Promotion SMS | No, already in inventory |

## Out of Scope
- Paid priority on the waitlist · waitlist across different events.

## Success Criteria
- SC-001: At least 80% of freed seats are refilled before the event starts.
```

### Example 2: Bug Report Spec
*Bugs get specs too, just shorter. The key real-world addition is "Regression test": the fix isn't done until a test proves the bug can't come back.*

```markdown
# 004 — Bug: capacity check lets one extra guest in

**Severity:** Medium · **Found in:** v1.2.0 · **Reported by:** Organizer, Workshop B

## Steps to Reproduce
1. Create an event with capacity 30.
2. Register 30 guests. 3. Register a 31st guest.

## Expected
Registration 31 is rejected: "This event is full. Join the waitlist?"

## Actual
Registration 31 is accepted. Event shows 31/30.

## Impact
One guest without a seat. No personal-data impact.

## Done When
- [ ] A failing test for "exactly full" and "one over" exists before the fix.
- [ ] The fix makes both tests pass.
- [ ] No other test was changed or skipped.
```

### Example 3: Spec Where the Privacy Trap Was Caught
*The most valuable kind of spec: the risky part is stopped on paper, where it costs nothing. The decision and who made it are written down.*

```markdown
# 005 — Guest list export

## Request (as received)
"Organizers want to download the full guest list as Excel to share with ushers."

## Data Review
| Field | Purpose | Decision |
| :--- | :--- | :--- |
| Full name | Ushers check guests in | KEEP |
| Mobile number | (none stated for ushers) | REMOVED: ushers don't call guests |
| Event | Which room | KEEP |

## Privacy Review: REQUIRED (new export of personal data, Article 8)
- Reviewer: Data Protection Officer · Decision: APPROVED WITH CHANGES, 2026-12-02
- Changes: no Excel file. Ushers get a printable check-in sheet in the app,
  names only, visible to the organizer role, never sent by link or chat.

## Revised Requirement
- FR-001: Organizers MUST be able to print a check-in sheet (name + event) for one event.
- FR-002: The system MUST NOT offer any file download of guest data.
```

---

## Key Differences: Training Sample vs. Real-World Specs

This repo's `specs/001-event-registration/spec.md` is already a good start: it has a goal, users, a data table with purposes, a "will NOT collect" list, acceptance criteria and a privacy check. Real-world specs add:

| Dimension | Training / Toy Example | Real-World Production Repo |
| :--- | :--- | :--- |
| **Identity** | Title only | Status, requester, approver, and a version or date |
| **Requirements** | A numbered list | IDs (`FR-001`) so plans, tests and reviews can point to them |
| **Testability** | "A guest can register" | Given / When / Then scenarios a tester can follow step by step |
| **Unknowns** | Quietly filled in by whoever writes it | Marked `[NEEDS CLARIFICATION]` and answered by a person |
| **Edge cases & scope** | Implied | Listed explicitly, plus an "Out of Scope" section |
| **Success** | "It works" | Measurable success criteria (`SC-001`) |

---

## Checklist for Writing Your Own
- **No "how" in the spec:** If you wrote a framework, table or file name, move it to the plan.
- **No purpose, no field:** Every piece of personal data has a written reason, or it goes on the "will NOT collect" list.
- **Write testable sentences:** If a tester can't answer *pass* or *fail*, rewrite it (Given / When / Then helps).
- **Give requirements IDs:** `FR-001`, `FR-002`… so the plan and tests can say which requirement they cover.
- **Mark, don't guess:** Let the AI write `[NEEDS CLARIFICATION]` and have a person answer it. A guessed requirement is a hidden bug.
- **Say what's out of scope:** It stops the AI (and people) from "helpfully" building extras.
- **Hunt the privacy trap first:** Every feature idea in this repo hides one. Find it in the spec, where fixing it costs a sentence.
- **Get it approved before planning:** A spec nobody approved is just a wish list.
