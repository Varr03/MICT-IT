---
name: fix-bug
description: "Fix a reported bug safely: reproduce it with a failing test first, fix the cause, never hide the error or weaken a test. Use when someone reports a bug or names a bug.md."
argument-hint: "[path to bug.md or a short description]"
---
# Fix bug

Work as the agent in .github/agents/builder.agent.md (the Builder), and follow docs/constitution.md.

Fix the bug described in the bug.md I name.

1. Reproduce it first with a failing test in tests/.
2. Fix the cause, not the symptom.
3. Do not hide the error, catch-and-ignore it, or weaken a test.
4. Note in bug.md whether the fix touches personal data.
