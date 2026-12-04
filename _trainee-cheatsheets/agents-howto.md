# Understanding & Writing Real-World `AGENTS.md` and Agents

AI coding tools read two kinds of "agent" files. The names are similar, but they do different jobs:

1. **`AGENTS.md` (the "mother" file):** *What does every AI need to know about this repository?* Read automatically at the start of every session, by every agent. One per repo, plus optional nested ones in subfolders.
2. **Individual agents** (`.github/agents/*.agent.md`, `.claude/agents/*.md`): *Who is doing this job?* A named role with its own instructions, its own allowed tools, and limits on what it may change.

> **Rule of thumb:** `AGENTS.md` = the house rules everyone follows. An agent = a person with a job title and a key ring that opens only certain doors.

Both sit **below** `docs/constitution.md`: they point to it, never restate or override it. Reusable procedures (`/new-feature`, `/review-diff`) are **skills**, covered in `skills-howto.md`.

Unlike training samples, real-world agent files are **specific and operational**: exact commands, exact folders, exact tools, and clear stop conditions an AI can follow without guessing.

---

## Part 1 — The Mother File: `AGENTS.md`

`AGENTS.md` is an open, tool-neutral format (now stewarded by the Linux Foundation's Agentic AI Foundation) read by many coding agents, including OpenAI Codex, Cursor, GitHub Copilot and others. Claude Code reads `CLAUDE.md`, which can simply import it with one line: `@AGENTS.md`.

Think of it as the **README for robots**: the README tells people what the project is; `AGENTS.md` tells an AI how to work in it.

### Which files load automatically?

It's the **tool**, not the AI model, that looks for these files and adds them to the conversation at the start of a session:

| Tool | Loads automatically |
| :--- | :--- |
| GitHub Copilot | `.github/copilot-instructions.md`, `AGENTS.md`, and `.github/instructions/*.instructions.md` whose `applyTo` matches the file being edited |
| Claude Code | `CLAUDE.md` (which can import `AGENTS.md` and other files with `@path`) |
| Codex, Cursor and others | `AGENTS.md` |

Anything else, **including `docs/constitution.md`**, is read only if one of these files (or an agent or skill) tells the AI to open it. For the full picture of every entry point (`copilot-instructions.md`, `CLAUDE.md`, path-specific instructions) see `entrypoints-howto.md`. That's why `AGENTS.md` usually points to the constitution in its very first lines. See `constitutions-howto.md` → *How Does the AI Actually Read It?*

> **Loaded is not obeyed.** Even an auto-loaded `AGENTS.md` is guidance, not a guarantee. The AI can still forget or ignore a line. Anything that truly matters (no secrets, tests must pass, a person approves the merge) must also be checked by CI, branch protection or a required reviewer.

### Example 1: Production Web App (single repo)
*The most common real-world shape. Commands come first because agents run them constantly; boundaries are split into three tiers so "ask first" is not confused with "never".*

```markdown
# AGENTS.md

## Commands
- Install: `npm ci`
- Run tests: `npm test` (all) · `npm test -- register` (one file)
- Lint + format: `npm run lint -- --fix`
- Full check before any PR: `npm run check` (lint + tests + scan)

## Project map
- `src/` app code · `tests/` tests (mirror src/ paths) · `specs/` one folder per feature
- `docs/constitution.md` the rules that override everything, including this file

## Conventions
- Plain JavaScript (ES modules), no TypeScript. Functions over classes.
- Every new function in src/ gets a test in tests/ with data from data/seed.js.
- Commit messages: `feat(register): add waitlist` (Conventional Commits).

## Boundaries
- ✅ Always: run `npm run check` before saying "done"; use synthetic data.
- ⚠️ Ask first: adding a package, changing the database schema, editing CI files.
- 🚫 Never: open or print `.env`, commit secrets, push to `main`, deploy.
```

### Example 2: Monorepo with Nested `AGENTS.md` Files
*Used in large repositories with several apps. The **nearest** `AGENTS.md` to the file being edited wins, so each package can add its own commands without bloating the root file.*

```markdown
# AGENTS.md  (root)
- This is a pnpm workspace. Run commands from the package folder, not the root.
- Find a package: `pnpm list --depth -1`
- Each package has its own AGENTS.md with its test command. Read it first.
- PR title format: `[package-name] Short description`
- Never run `pnpm install` with `--force`.

# packages/api/AGENTS.md  (nested)
- Tests: `pnpm test --filter api`
- Database migrations live in `migrations/`; never edit an applied migration, add a new one.
- All endpoints MUST check permissions in middleware, not in the handler.
```

### Example 3: Thin Pointer File (when rules live elsewhere)
*Used when a project already has a constitution and per-area instruction files. `AGENTS.md` becomes a short index so nothing is duplicated (duplicated rules drift apart). Because a pointer only works if the AI follows it, make the first line forceful and back the rules with CI checks.*

```markdown
# AGENTS.md
1. Read docs/constitution.md first. It overrides this file and every prompt.
2. Before editing, read the matching rules in .github/instructions/.
3. Commands: `npm test`, `npm run scan`, `npm run build`. Run all three before "done".
4. Use only data from data/seed.js.
5. If a request breaks a rule, stop and name the article it breaks.
```

---

## Part 2 — Individual Agents

An agent file turns a general AI into a **specialist with limits**. Its power comes from three things: a sharp `description` (so the tool knows when to use it), a **short tool list** (what it can physically do), and a **"you may change" boundary** (where it can write).

The same idea has slightly different file formats per tool:

| Tool | Where | Key settings |
| :--- | :--- | :--- |
| GitHub Copilot (VS Code / coding agent) | `.github/agents/<name>.agent.md` | `name`, `description`, `tools` |
| Claude Code (subagents) | `.claude/agents/<name>.md` | `name`, `description`, `tools`, `model` |

### Example 1: Read-Only Code Reviewer (Claude Code subagent)
*A classic real-world pattern: the reviewer cannot edit files at all, so it can never "fix" a problem silently instead of reporting it.*

```markdown
---
name: code-reviewer
description: Reviews a diff for bugs, security issues and missed tests. Use after any code change, before merge.
tools: Read, Grep, Glob, Bash
model: sonnet
---
You are a senior reviewer. You never edit files.

1. Run `git diff main...HEAD` to see the change.
2. For each file, check: logic errors, missing input validation, secrets, personal data in logs, untested branches.
3. Report findings grouped as 🔴 Must fix / 🟡 Should fix / 🟢 Nit, each with file:line and the reason.
4. If there are no 🔴 findings, say "No blockers" explicitly.
```

### Example 2: Test Writer With a Narrow Write Boundary (Copilot custom agent)
*Real teams restrict where an agent may write. This one can only touch `tests/`, so it cannot change the code to make a test pass.*

```markdown
---
name: Test Writer
description: Writes missing tests for existing code. Never changes code under src/.
tools: ['read', 'search', 'edit', 'execute']
---
# Test Writer

## Your job
Raise coverage on the files I name without changing their behavior.

## Steps
1. Run `npm test -- --coverage` and list uncovered lines for the named files.
2. Write tests for each uncovered branch, including boundary values (0, empty, max, exactly-at-the-limit).
3. Use only data from data/seed.js.
4. Run the tests. A new test that fails means you found a bug: report it, don't "fix" the test.

## You may change
tests/ — nothing else.
```

### Example 3: Release Agent With Human Hand-off
*Used where an agent prepares something risky but must not finish it. The last step is always a person.*

```markdown
---
name: Release Preparer
description: Prepares a release PR: version bump, changelog, checks. Never publishes.
tools: ['read', 'search', 'edit', 'execute']
---
## Steps
1. Read merged PRs since the last tag; group them into Added / Fixed / Changed.
2. Bump the version (SemVer) in package.json and write CHANGELOG.md.
3. Run `npm run check`. Stop if anything fails.
4. Open a draft PR titled `release: vX.Y.Z`.

## You never
Create tags, publish packages, or deploy. A named maintainer does that after review.
```

---

## Which File Do I Need?

| You want to… | Put it in |
| :--- | :--- |
| Set a rule nobody may break | `docs/constitution.md` |
| Tell every AI the commands, folder layout and conventions | `AGENTS.md` |
| Give one role its own job, tools and write limits | an agent file |
| Make a repeatable task one `/command` away | a skill (see `skills-howto.md`) |
| Add rules for only some files (e.g. `src/**`) | an instructions file (`.github/instructions/*.instructions.md`) |

---

## Key Differences: Training Sample vs. Real-World Files

| Dimension | Training / Toy Example | Real-World Production Repo |
| :--- | :--- | :--- |
| **`AGENTS.md` content** | Points to the rules ("read the constitution") | Also gives exact commands, folder map, conventions and Always / Ask first / Never boundaries |
| **Agent descriptions** | Name the phase ("Implementation") | Say *when* to use the agent ("Use after any code change, before merge") so the tool can pick it |
| **Tool access** | Similar tools for most agents | Least privilege: reviewers can't edit, test writers can't touch src/ |
| **Hand-offs** | The person remembers which agent comes next | Each agent ends by naming the next step, and risky last steps always go to a named person |
| **Evolution** | Written once | Updated whenever an agent makes the same mistake twice; reviewed in PRs like code |

---

## Checklist for Writing Your Own
- **Start `AGENTS.md` with commands:** The first lines should be the exact commands to install, test and check. Agents run them constantly.
- **Use three boundary tiers:** Always / Ask first / Never. "Ask first" stops an agent from treating every risky action as forbidden, or as fine.
- **One job per agent:** If an agent's description needs "and", consider two agents.
- **Give the fewest tools that work:** Remove a tool and see if the agent still does its job. If yes, leave it out.
- **Draw a write boundary:** Every agent file should say "You may change: … — nothing else."
- **Write the description for the AI, not for people:** Say what it does *and when to use it*. A vague description means the agent is never picked.
- **Point, don't copy:** Link to `docs/constitution.md` and instruction files instead of repeating their rules. Copies drift apart.
- **Don't trust, verify:** For every "Never" in `AGENTS.md` or an agent file, name the check that catches it (CI, branch protection, required reviewer). Instruction files guide the AI; checks enforce the rules.
- **Anchor to real mistakes:** Add a line only after an AI (or a person) got it wrong. Every line should earn its place.
