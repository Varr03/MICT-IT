# Understanding & Writing a Real-World Plan (`plan.md`)

A **plan** describes **how** an approved spec will be built: the technical approach, the files to touch, the build steps in order, the tests, and the risks. It sits next to the spec in the same folder (`specs/001-feature-name/plan.md`). There is no special `.plan` file type: it's ordinary Markdown. In GitHub's **Spec-Kit** it is written by the `/speckit.plan` command; in this repo, by the Planner agent.

In real-world repositories, a plan serves two primary purposes:

1. **A decision point before code:** A person (the project lead) reads and approves the plan *before* any code is written. Changing a plan costs minutes; changing built code costs days.
2. **A map for the builder:** The AI builds one step at a time, in order, and each step says exactly what "done" looks like (usually a passing test).

> **Rule of thumb:** If the spec is the family's wish list, the plan is the architect's blueprint plus the order of construction: foundation first, roof last. And `tasks.md` (see below) is the crew's daily checklist.

Before AI, the same document was called a *technical design doc*, *design proposal*, or *RFC* (request for comments).

Unlike training samples, a production plan is **traceable and reversible**: every step points back to a requirement in the spec, and every risky step says how to undo it.

---

## Real-World Examples

### Example 1: Feature Plan (Spec-Kit Style)
*Note the "Constitution Check" table: the plan must prove it follows the rules before anyone approves it. Each step names the requirement (`FR-…`) it covers and the test that proves it.*

```markdown
# 003 — Plan: Waitlist when an event is full

**Spec:** specs/003-waitlist/spec.md · **Status:** Awaiting approval

## Technical Context
- Language/runtime: Node.js 22 (existing) · Storage: existing store.js
- New packages: none · Affects: src/register.js, src/store.js, src/waitlist.js (new)

## Constitution Check
| Article | Result |
| :--- | :--- |
| 2. Collect only what the spec justifies | ✅ No new personal fields |
| 3. Synthetic data only | ✅ Tests use data/seed.js |
| 5. No personal data in logs | ✅ Logs use request id |
| 6. Approved tools only | ✅ No new packages |
| 8. Privacy review | ✅ Not needed (spec confirms no new personal data) |

## Steps
1. Waitlist store (src/waitlist.js): add, remove, next-in-line. Covers FR-001, FR-003.
   Tests: order by join time; leaving removes the entry; empty list returns none.
2. Promotion on cancel (src/register.js). Covers FR-002.
   Tests: one cancel promotes first in line; two cancels at once promote two in order.
3. 24-hour confirmation window. Covers acceptance scenario 3.
   Tests: expired promotion passes to next; exactly-24-hours boundary.
4. SMS message text (no name in the message body). Covers FR-002.

## Risks
- Two cancellations at the same moment could promote the same guest twice → step 2 test covers it.

## Not in this plan
- FR-004 (waitlist cap) is waiting on [NEEDS CLARIFICATION] in the spec.
```

### Example 2: Plan With a Database Change
*Real systems have real data, so changes are rolled out in safe stages and always come with a way back.*

```markdown
# 006 — Plan: Store event capacity in the database

## Steps
1. Migration `202612041000_add_capacity.sql`: add nullable column `capacity`.
   Rollback: drop the column (no data lost; nothing reads it yet).
2. Backfill: copy capacity from config into the new column. Run on a copy with synthetic data first.
3. Code reads the column, falling back to config if empty. Ship behind a feature flag (off).
4. Turn the flag on for one event; compare counts for one day.
5. Make the column required; remove the config fallback.

## Rollback
Any step before 5: turn the flag off. Data stays; nothing breaks.

## Approval needed
Step 1 touches the production database → needs the Project Lead's approval
and a run during the low-traffic window.
```

### Example 3: Plan With a Justified Exception
*Sometimes a plan must bend a rule. Real plans never hide it: they record the exception, why simpler options fail, and who approved it. Spec-Kit calls this section "Complexity Tracking".*

```markdown
# 007 — Plan: QR code tickets

## Constitution Check
| Article | Result |
| :--- | :--- |
| 6. Approved tools only | ⚠️ EXCEPTION: needs a QR code package not on the approved list |

## Complexity & Exceptions
| What | Why it's needed | Simpler option rejected because |
| :--- | :--- | :--- |
| Add package `qrcode` (pinned to an exact version) | Generate a QR code per ticket | Writing our own QR encoder is error-prone and untested |

- Checks done before approval: age and maintenance history, weekly downloads,
  known vulnerabilities (`npm audit`), license compatibility.
- Approval: added to docs/approved-tools.md by PR #42, approved by Project Lead, 2026-12-03.
- The QR code holds only a random ticket id, never a name or number.
```

---

## Where `tasks.md` Fits

Spec-Kit adds a third file: **`tasks.md`**, the plan cut into small checkboxes, written by `/speckit.tasks`. Each task is small enough for one sitting; `[P]` marks tasks that can be done at the same time.

```markdown
- [ ] T001 Create src/waitlist.js with add/remove/next (FR-001, FR-003)
- [ ] T002 [P] Tests for waitlist order and leaving
- [ ] T003 [P] Tests for empty waitlist
- [ ] T004 Promote next guest on cancel in src/register.js (FR-002)
- [ ] T005 Test: two cancels at the same moment
```

Small projects (like this repo) often skip `tasks.md`: numbered plan steps are enough.

---

## Key Differences: Training Sample vs. Real-World Plans

This repo's `specs/001-event-registration/plan.md` already does two things well: it has an approval line (`Status: APPROVED by the project lead`) and a test for every step, including the "exactly full / one over" boundary. Real-world plans add:

| Dimension | Training / Toy Example | Real-World Production Repo |
| :--- | :--- | :--- |
| **Link to the spec** | Same folder, by convention | Each step names the requirement it covers (`FR-002`), so nothing is skipped or invented |
| **Rule check** | Implied | An explicit Constitution Check table, filled in before approval |
| **Technical context** | Assumed | Stack, files affected and new packages listed up front |
| **Risks & rollback** | Not stated | Each risky step says what could go wrong and how to undo it |
| **Exceptions** | Not possible | Recorded with the reason and the approver, never hidden |

---

## Checklist for Writing Your Own
- **Spec first:** Don't plan an unapproved spec. If the plan needs a new requirement, update the spec first.
- **Small, ordered steps:** Each step should be reviewable on its own and leave the app working.
- **A test for every step:** Write what proves the step is done, including boundary cases (empty, exactly at the limit, one over).
- **Point back to the spec:** Tag each step with the requirement it covers. A step that covers nothing shouldn't exist.
- **Fill in the Constitution Check:** One line per relevant article: ✅ passes or ⚠️ exception with reason.
- **Name every new package:** And check it's on the approved list before approval, not after the build.
- **Plan the way back:** Anything touching real data or production needs a rollback line.
- **A person approves it:** Write the approval as a status line (who, when) in the plan itself. The AI doesn't build until it's there.
