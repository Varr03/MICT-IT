# Understanding & Writing AI Entry Points (`copilot-instructions.md`, `CLAUDE.md` and Friends)

An **entry point** is a file an AI coding tool loads **automatically** at the start of a session, before you type anything. It's the **tool** (Copilot, Claude Code, Codex, Cursor) that looks for these file names and quietly adds them to the conversation. The AI model itself never goes looking. In real-world repositories, entry points serve two primary purposes:

1. **Always-on context:** The few things the AI must know in *every* session: the most important rules, the commands to run, where things live.
2. **Routing:** Pointing the AI to deeper files it should open when needed: `docs/constitution.md`, path-specific rules, agents and skills.

> **Rule of thumb:** An entry point is the note taped to the front door. Everyone who walks in sees it. Keep it short, put the most important things on it, and tell people which room holds the rest.

If a rule is written somewhere that **no entry point loads or points to**, the AI will never see it, however well it's written.

---

## Which Tool Loads What?

| File | Loaded by | When | Can it import other files? |
| :--- | :--- | :--- | :--- |
| `.github/copilot-instructions.md` | GitHub Copilot (VS Code chat, coding agent, code review) | Every session, whole repo | **No.** A link or "read X" line is only a pointer. |
| `.github/instructions/*.instructions.md` | GitHub Copilot | Only when the file being worked on matches its `applyTo` pattern (e.g. `src/**`) | No |
| `AGENTS.md` | Codex, Cursor, Copilot and many others | Every session (the nearest one to the edited file wins) | No |
| `CLAUDE.md` | Claude Code | Every session; `CLAUDE.md` files in subfolders load when working there | **Yes:** a line `@path/to/file.md` pulls that file in |
| `~/.claude/CLAUDE.md` | Claude Code | Every session, **all your projects** (personal, never committed) | Yes |

Two things trip people up:
- **Claude Code reads `CLAUDE.md`, not `AGENTS.md`.** If a repo only has `AGENTS.md`, Claude Code users start without those rules unless a `CLAUDE.md` imports it.
- **Copilot can't import.** Writing "read docs/constitution.md" in `copilot-instructions.md` is always loaded, but the constitution itself is only read if the AI decides to open it.

---

## Real-World Examples

### Example 1: `copilot-instructions.md` — Summary + Pointer
*The common real-world fix for "Copilot can't import": put a one-line version of each rule in the entry point so the gist is in every session, and point to the full file for details. A "which one wins" line handles drift.*

```markdown
# Copilot instructions — Registration App

The full rules are in docs/constitution.md. It overrides everything, including this file.
Before planning or editing, open and read it. If this summary and the constitution
ever differ, the constitution wins.

## The rules in one line each
1. Build only what is authorized.
2. Collect only what the spec justifies. No purpose, no field.
3. Synthetic data only: data/seed.js. Never real records, exports or logs.
4. Secrets stay secret. Never read, print or ask for .env.
5. No personal data in logs. Log a request id.
6. Approved tools and libraries only, pinned versions.
7. A person decides: plans, merges, and anything destructive, outbound or production-bound.
8. New personal data gets a privacy review first. Stop and say so.

## Commands
npm test · npm run scan · npm run build — run all three before saying "done".

If a request breaks a rule, stop and name the rule. When unsure, ask a person.
```

### Example 2: Path-Specific Instructions (`.github/instructions/`)
*Used so detailed rules load only where they matter, keeping the main entry point short. Real teams have one per risky area: database, API, payments, tests.*

```markdown
---
applyTo: "migrations/**,src/db/**"
---
# Database rules

- Never edit a migration that has already run. Add a new one.
- Every migration has a working `down` (undo) step.
- New column holding personal data? STOP: it needs a privacy review first.
- Test migrations on synthetic data only: `npm run migrate:test`.
```

### Example 3: `CLAUDE.md` That Imports Instead of Copying
*Real repos that support several AI tools keep one shared source (`AGENTS.md`, the constitution) and use `CLAUDE.md` only to import it, plus anything Claude-specific.*

```markdown
# CLAUDE.md

@AGENTS.md
@docs/constitution.md

## Claude Code specifics
- For changes touching more than one file, start in plan mode and wait for approval.
- Secrets: reading .env is blocked in .claude/settings.json. Don't try to work around it.
```

And the matching setting that **enforces** the secrets rule instead of just asking nicely:

```json
{
  "permissions": {
    "deny": ["Read(./.env)", "Read(./.env.*)"]
  }
}
```

### Example 4: Personal vs Team Entry Points
*Personal preferences go in your own `~/.claude/CLAUDE.md` (or your editor's personal Copilot instructions), never in the repo. The repo's files are for rules everyone shares.*

```markdown
# ~/.claude/CLAUDE.md  (personal, all projects, not committed)
- Explain technical terms in plain language.
- I use pnpm, not npm, in my own projects.
```

---

## One Source of Truth, Many Entry Points

```text
.github/copilot-instructions.md ─┐
CLAUDE.md  (imports AGENTS.md) ──┼──►  AGENTS.md  ──►  docs/constitution.md   (the rules)
AGENTS.md  (Codex, Cursor…) ─────┘                └──►  .github/instructions/  (area rules)
```

- **Write each rule once**, in the constitution or an instructions file.
- **Entry points point, summarize or import.** They don't invent their own version of a rule.
- **If a summary exists, say which file wins** when they differ.

> **Loaded is not obeyed.** An entry point guarantees the AI *sees* the rules, not that it *follows* them. Anything that truly matters needs a check outside the AI: CI tests and scans, a permission `deny` setting, branch protection, a required reviewer. (See `constitutions-howto.md` → *Reading Is Not Obeying*.)

---

## Key Differences: Training Sample vs. Real-World Entry Points

This repo's `.github/copilot-instructions.md` and `AGENTS.md` both start by pointing to the constitution, and `.github/instructions/` already uses `applyTo` for privacy, secrets, test data and approved tools. That's a good base. Real-world repos add:

| Dimension | Training / Toy Example | Real-World Production Repo |
| :--- | :--- | :--- |
| **Constitution** | A pointer: "Read and follow docs/constitution.md first" | A pointer **plus** a one-line summary of each rule (Copilot) or an `@` import (Claude Code) |
| **Tool coverage** | Copilot and `AGENTS.md` only | A `CLAUDE.md` too, so Claude Code users aren't left with no rules |
| **Commands** | Listed in the README | In the entry point, because the AI runs them constantly |
| **Enforcement** | "Never read .env" as an instruction | The instruction **and** a tool setting that blocks it (`permissions.deny`) |
| **Personal vs team** | Not separated | Personal preferences in each person's own file; the repo only holds shared rules |

---

## Checklist for Writing Your Own
- **Know your tools:** List which AI tools your team uses, and make sure each one has an entry point it actually loads.
- **Keep entry points short:** Every line is loaded into every session. Under ~50 lines; move details to path-specific or deeper files.
- **Most important first:** The constitution pointer and its one-line summary go at the top, before commands and style.
- **Import where you can, summarize where you can't:** `@file` in `CLAUDE.md`; a summary + pointer in `copilot-instructions.md`.
- **Say which file wins:** Any summary must say the full source overrides it.
- **Scope detailed rules by path:** Use `applyTo` so database rules load only for database files.
- **Enforce, don't just ask:** For every "never" in an entry point, add a setting or check that blocks it.
- **Team rules in the repo, personal rules at home:** Don't commit your personal preferences into the shared entry points.
