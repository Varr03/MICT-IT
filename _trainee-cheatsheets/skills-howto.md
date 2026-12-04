# Understanding & Writing Real-World Skills (`SKILL.md`)

A **skill** is a reusable procedure an AI coding tool can pick up when a task calls for it, or when you type `/skill-name`. In real-world repositories, skills serve two main purposes:

1. **Repeatable workflows:** Tasks the team does the same way every time (start a feature, write release notes, create a database migration), so nobody has to retype a long prompt.
2. **Captured team knowledge:** The "we learned this the hard way" steps that a new teammate (or an AI) would otherwise miss.

> **Rule of thumb:** A skill = a recipe card anyone can pick up. An agent (see `agents-howto.md`) = *who* does the work; a skill = *how* a task is done.

Skills sit **below** `docs/constitution.md` and point to it; they never override it.

Skills are an open format (*Agent Skills*) supported by Claude Code, GitHub Copilot and other tools. Unlike a pasted prompt, a real-world skill is a **folder**: instructions plus the scripts and templates that make the risky parts exact.

---

## How a Skill Is Built

A skill is a **folder** with a `SKILL.md` inside. Only each skill's `name` and `description` are loaded at first; the full instructions are read **only when needed**. That's why you can have dozens of skills without filling up the AI's memory.

```text
.github/skills/release-notes/
├── SKILL.md            ← required: when to use it + the steps
├── template.md         ← optional: a file the steps refer to
└── scripts/
    └── list-merged.sh  ← optional: a script the AI runs instead of improvising
```

| Tool | Where |
| :--- | :--- |
| GitHub Copilot | `.github/skills/<name>/SKILL.md` |
| Claude Code | `.claude/skills/<name>/SKILL.md` |

Every `SKILL.md` starts with two required settings: `name` (becomes the `/command`) and `description` (tells the AI *when* to use it). Some tools also accept extras, such as `argument-hint` for the text shown after the `/command`.

---

## Real-World Examples

### Example 1: Procedure Skill With a Script
*The most useful real-world kind. Anything that must be done exactly the same way every time goes into a script; the skill tells the AI when and how to run it.*

```markdown
---
name: release-notes
description: Draft release notes from merged pull requests since the last tag. Use when someone asks for release notes or a changelog.
---
# Release notes

1. Run `scripts/list-merged.sh` to get merged PRs since the last tag.
2. Group them into Added / Fixed / Changed using template.md.
3. Rewrite each PR title for users, not developers ("Faster sign-up", not "refactor form state").
4. Leave out internal-only changes (CI, refactors, dependency bumps).
5. Show the draft. Do not publish it.
```

### Example 2: Checklist Skill (Database Migration)
*Captures hard-won team knowledge. Each step usually exists because something once went wrong.*

```markdown
---
name: db-migration
description: Create a safe database migration. Use whenever a table, column or index changes.
---
# Database migration

- Create a NEW file in migrations/ named `YYYYMMDDHHMM_short_name.sql`. Never edit an applied migration.
- Every migration has an `up` and a working `down`.
- Adding a column to a big table: make it nullable first; fill it in a separate step.
- New column holding personal data? STOP. It needs a privacy review (constitution Article 8).
- Run `npm run migrate:test` on a copy with synthetic data before asking for review.
```

### Example 3: Skill That Hands Work to an Agent
*Common in teams that use both: the skill is the shortcut people type; the agent is who does the work. This keeps the role's limits in one place.*

```markdown
---
name: new-feature
description: Start a feature the safe way, by interviewing the person and drafting a spec. Use when someone wants to add a feature.
---
Work as the agent in .github/agents/spec-writer.agent.md and follow docs/constitution.md.
Interview me ONE question at a time about the goal, the users, and every piece of data.
Then draft specs/<next id>/spec.md. Do not write code.
```

---

## Skill or Agent?

| Question | Skill | Agent |
| :--- | :--- | :--- |
| What is it? | A procedure (*how*) | A role (*who*) |
| How is it started? | Automatically when relevant, or by typing `/name` | Picked from the agent list, or handed work by a skill |
| Does it limit tools? | No: it uses whatever the current agent may use | Yes: its own tool list and write boundary |
| Best for | Repeatable tasks, checklists, scripts | Separating jobs so no one role can do everything |

---

## Key Differences: Training Sample vs. Real-World Skills

| Dimension | Training / Toy Example | Real-World Production Repo |
| :--- | :--- | :--- |
| **Shape** | A short prompt in `SKILL.md` | A folder: `SKILL.md` plus scripts, templates and reference files |
| **Description** | Says what it does | Says what it does *and when to use it*, so the AI picks it at the right moment |
| **Exactness** | The AI improvises each step | Steps that must be identical every time run as scripts |
| **Stop points** | Rarely stated | Explicit: "STOP if a new personal-data column appears", "Show the draft. Do not publish." |
| **Evolution** | Written once | Updated after each mistake; reviewed in PRs like code |

---

## Checklist for Writing Your Own
- **One task per skill:** If the name needs "and", make two skills.
- **Write the description for the AI:** What it does *and when to use it*. A vague description means the skill is never picked.
- **Number the steps:** Short, ordered, one action each. The AI follows them in order.
- **Script what must be exact:** Commands, file names and formats go in a script the skill runs, not in prose the AI might paraphrase.
- **Say where to stop:** End with what the skill must *not* do ("Do not write code", "Do not publish").
- **Hand off to an agent when limits matter:** "Work as the agent in .github/agents/…" keeps tool limits in one place.
- **Keep `SKILL.md` short:** Under ~100 lines. Move long details into extra files in the skill's folder; they're only read when needed.
- **Anchor to real pain:** Only turn something into a skill after the team has done it by hand a few times.
