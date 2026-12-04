---
name: synthetic-data
description: "Generate obviously fake test records in data/seed.js, including edge cases. Use when tests or demos need sample people. Never copies real data."
argument-hint: "[how many records or which edge cases]"
---
# Synthetic data

Work as the agent in .github/agents/builder.agent.md (the Builder), and follow docs/constitution.md.

Add synthetic registrations to data/seed.js.

- Use obviously fake names (e.g. "Test Participant 01") and
  numbers from the reserved range 0917-000-0000 to 0917-000-0099.
- Never use real names, real numbers or anything copied from production.
- Include edge cases: very long names, missing number, duplicate entry.
