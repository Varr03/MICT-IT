# Trainee Cheatsheets

Short, standalone notes for trainees of *AI-Assisted SDLC: Agentic Development with Privacy by Design*.
Each one explains one kind of file you'll meet in this repo, shows what it looks like in **real-world** projects, and ends with a checklist for writing your own.

> **Learning material only.** These notes are not part of the Registration App and not official MICT policy. The app's real rules live in `docs/constitution.md`.

---

## Read in This Order

| # | Cheatsheet | Answers | Takes |
| :--- | :--- | :--- | :--- |
| 1 | [`handoffs-howto.md`](handoffs-howto.md) | **Start here.** Where do all the `.md` files come from, who reads them, and what happens click by click? | 8 min |
| 2 | [`constitutions-howto.md`](constitutions-howto.md) | What are the rules nobody may break, how does the AI get them, and why reading them isn't the same as obeying them? | 10 min |
| ↳ | [`constitution-demo1.md`](constitution-demo1.md) | A full real-world-style constitution to compare with `docs/constitution.md` | 5 min |
| 3 | [`entrypoints-howto.md`](entrypoints-howto.md) | Which files does each AI tool load **automatically** (`copilot-instructions.md`, `CLAUDE.md`, `AGENTS.md`), and how do they lead it to the rules? | 8 min |
| 4 | [`specs-howto.md`](specs-howto.md) | **What** are we building, for whom, and why? | 8 min |
| 5 | [`plans-howto.md`](plans-howto.md) | **How** will we build it, step by step? | 8 min |
| 6 | [`agents-howto.md`](agents-howto.md) | What does every AI need to know (`AGENTS.md`), and **who** does each job (individual agents)? | 10 min |
| 7 | [`skills-howto.md`](skills-howto.md) | **How** is a repeatable task done (`/new-feature`, `/review-diff`)? | 7 min |

---

## How the Pieces Fit Together

This is the order things are **loaded and used** in a session:

```text
YOU open Copilot Chat or Claude Code
        │
        ▼
Entry points              Loaded AUTOMATICALLY by the tool at the start:
                          .github/copilot-instructions.md (Copilot) · AGENTS.md · CLAUDE.md (Claude Code)
        │  they point to
        ▼
docs/constitution.md      The rules. Read only because an entry point says "read this first".
.github/instructions/     Area rules, loaded automatically for matching files (applyTo).
        │
        ▼
YOU pick an agent or type a /skill
  .github/agents/         WHO does each job (Spec Writer, Planner, Builder, Reviewer, Checker).
  .github/skills/         HOW repeatable tasks are done (/new-feature, /fix-bug, /review-diff).
        │
        ▼
specs/<id>/spec.md        WHAT and WHY  ── approved by a person
specs/<id>/plan.md        HOW           ── approved by a person
        │
        ▼
code + tests  →  checks (tests, scans)  →  a person decides the merge
```

**Loading order is not authority.** The entry points are read *first*, but the constitution has the *final say*: if an entry point, agent, skill or prompt ever conflicts with `docs/constitution.md`, the constitution wins. Think of a new employee: the welcome note on their desk is the first thing they read, but the company policy it points to is what actually rules.

---

## Three Things to Remember

1. **Rules first, then what, then how.** Constitution → spec → plan → code. Skipping a step means the AI fills the gap by guessing.
2. **Loaded is not obeyed.** An AI can read every rule and still break one. That's why each important rule is backed by a check (tests, scans, required reviewers).
3. **A person decides.** Agents draft specs, plans and code. People approve the spec, the plan and the merge.
