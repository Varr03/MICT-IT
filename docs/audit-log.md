# Audit log

> **Sample for training only.** This file is an example written for the training. It is not official MICT policy and has not been formally approved.

Newest first. One entry per merged change. Drafted by the
Privacy & Security Checker, confirmed by the person who merged.

## 2026-12-04 — 004 Required email and registration verification

- Agents used: Spec Writer, Planner, Builder, Reviewer, Privacy & Security Checker
- Commands run by agents: npm run build, npm test, npm run scan (verified in local cmd: 0 test failures, 0 scan findings)
- Personal data touched: adds required email address, verification state, and single-use expiring confirmation token (24h pending expiry; 30-day confirmed retention; recorded in docs/data-inventory.md; excluded from logs, URLs, and errors)
- Approved by: Michael Bacus (Privacy Reviewer), Jiaan Ortilliano (Project Lead), Karl Saberona (Reviewer / merge)

## 2026-12-04 — 003 Light and dark color themes

- Agents used: Spec Writer, Planner, Builder, Reviewer, Privacy & Security Checker
- Commands run by agents: npm run build, npm test, npm run scan (verified in local cmd: 0 test failures, 0 scan findings)
- Personal data touched: adds browser-local theme preference (`light` or `dark`), not sent to server and not linked to registration data (recorded in docs/data-inventory.md)
- Approved by: Michael Bacus (Privacy Reviewer), Jiaan Ortilliano (Project Lead), Karl Saberona (Reviewer / merge)

## 2026-11-30 — 002 Remove email from server logs

- Agents used: Builder, Reviewer, Privacy & Security Checker
- Commands run by agents: npm test, npm run scan
- Personal data touched: removed email from logs; nothing new collected
- Approved by: project lead

## 2026-11-28 — 001 Event registration form

- Agents used: Spec Writer, Planner, Builder, Reviewer,
  Privacy & Security Checker
- Commands run by agents: npm run build, npm test, npm run scan
- Personal data touched: collects name, mobile number, event
  (all already in docs/data-inventory.md)
- Approved by: project lead (plan and merge)
