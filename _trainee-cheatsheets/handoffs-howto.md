# Understanding the Hand-offs: How the `.md` Files Pass Work Along

You'll see a lot of `.md` files in this repo: `spec.md`, `plan.md`, `review.md`, `privacy-check.md`, `bug.md`, `audit-log.md`. Here's the key idea that makes them make sense:

**No program uses these files.** No code imports them, the tests don't read them, and the GitHub checks don't open them. They are a **shared notebook passed from one step to the next**: each AI agent writes its page, a person reads and approves it, and the next agent picks it up before doing its own job.

> **Rule of thumb:** It's a relay race. The `.md` file is the baton. An agent runs its leg, a person checks the baton, and hands it to the next agent.

**What connects them?** Plain-English instructions inside the agent files. The Planner's file says *"Confirm spec.md says 'Privacy review: not needed'…"*, so it reads the spec. The Builder's file says *"Follow plan.md step by step"*, so it reads the plan. There's no hidden machinery: just sentences Copilot reads when you pick that agent (see `agents-howto.md` and `skills-howto.md`).

---

## Where Each File Comes From, and Who Reads It

| File | Created by | Triggered by | Read by |
| :--- | :--- | :--- | :--- |
| `specs/<id>/spec.md` | **Spec Writer** agent (`.github/agents/spec-writer.agent.md`) | You type `/new-feature` in Copilot Chat | You (to approve), **Planner**, **Reviewer**, `/review-diff` |
| `specs/<id>/plan.md` | **Planner** agent | You pick "Planner" in Copilot's agent list and name the spec folder | Project lead (to approve), **Builder** |
| code in `src/`, tests in `tests/` | **Builder** agent | You pick "Builder" | Reviewer, Checker, the tests on GitHub |
| `specs/<id>/review.md` | **Reviewer** agent | You pick "Reviewer" or type `/review-diff` | You; the Builder fixes what it lists |
| `specs/<id>/privacy-check.md` | **Privacy & Security Checker** agent | You pick that agent | **A named person**, who decides the merge |
| `docs/audit-log.md` | Checker drafts the entry | Same as above | A person confirms it; anyone checking later |
| `specs/<id>/bug.md` | A person, or the AI from a bug report | Someone reports a bug | **Builder**, via `/fix-bug` |

Two files are read by almost everyone but written by people only: `docs/constitution.md` (the rules) and `docs/data-inventory.md` (every piece of personal data, why, and for how long).

---

## What Actually Happens, Click by Click

Example: a new feature, "guests can join a waitlist".

```text
YOU type in Copilot Chat:  /new-feature  "guests can join a waitlist"
   │  Copilot loads .github/skills/new-feature/SKILL.md → "work as the Spec Writer"
   │  Spec Writer asks you questions, then WRITES  specs/003-waitlist/spec.md
   ▼
YOU read spec.md, edit it, approve it
   │  (new personal data? the privacy reviewer signs off in the spec first)
   ▼
YOU pick "Planner" from the agent list: "plan specs/003-waitlist"
   │  Planner READS spec.md (its instructions tell it to) + the code
   │  Planner WRITES  specs/003-waitlist/plan.md
   ▼
YOU (project lead) read plan.md, add "Status: APPROVED"
   ▼
YOU pick "Builder": "build specs/003-waitlist"
   │  Builder READS plan.md, WRITES code in src/ and tests in tests/
   ▼
YOU pick "Reviewer" (or type /review-diff)
   │  Reviewer READS spec.md + the code, runs npm test, WRITES review.md
   ▼
YOU pick "Privacy & Security Checker"
   │  Checker runs npm run scan, WRITES privacy-check.md (PASS or BLOCK)
   ▼
A PERSON reads privacy-check.md and decides the merge
```

**Nothing moves on its own.** Copilot doesn't jump from Spec Writer to Planner to Builder by itself. *You* pick each agent and tell it which `specs/<id>/` folder to use. Those manual hand-offs are exactly where a person decides.

---

## Follow One Requirement Into the Code

The files in `specs/001-event-registration/` are pre-filled examples that came with this starter repo, showing what the agents produce. Follow acceptance criterion 2 from start to finish:

| Stage | Where | What it says |
| :--- | :--- | :--- |
| Spec | `spec.md`, acceptance criterion 2 | "Registration closes when the event is full." |
| Plan | `plan.md`, step 2 | "event capacity check. Tests: … exactly full, one over" |
| Code | `src/register.js`, line 12 | `if (store.count(entry.event) >= capacity) {` |
| Tests | `tests/register.test.js`, lines 18–27 | "rejects when the event is exactly full", "rejects one over capacity" |
| Review | `review.md`, finding 1 | "capacity check used `>` instead of `>=`, letting one extra guest in. FIXED; test added." |

The spec said *what*, the plan asked for an "exactly full" test, the test caught the bug, and the review recorded the fix. Every link in the chain is a file you can open.

---

## Training Sample vs. Real-World Teams

| Dimension | This Training Repo | Real-World Production Teams |
| :--- | :--- | :--- |
| **Hand-offs** | You pick each agent by hand | Often the same, on purpose; some teams let an agent suggest the next one, but a person still clicks |
| **Where the "baton" lives** | `.md` files in `specs/<id>/` | The same, or a pull request description and its comments, or an issue tracker |
| **Approvals** | A status line typed into the file | The same, plus required pull request reviews that GitHub enforces |
| **Proof it was done** | `review.md` and `privacy-check.md` | The same files, plus CI that blocks the merge if checks fail |

---

## Checklist Before You Pass the Baton
- **Read what the agent wrote:** Polished doesn't mean correct. Approving it means you own it.
- **Check it points back:** Does the plan name the spec's requirements? Does every plan step have a test?
- **Name the folder:** Always tell the next agent which `specs/<id>/` to use, so it reads the right baton.
- **Write the decision down:** Approvals, privacy sign-offs and merge decisions go in the file, with who and when.
- **One feature, one folder:** Never mix two features in one `specs/<id>/`. Start a new folder instead.
