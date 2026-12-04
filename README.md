# Registration App (training starter)

A small, **fictional** event registration app (think: signing up for a convention workshop), set up for safe AI-assisted (agentic) development. It is the hands-on project for the training *AI-Assisted SDLC: Agentic Development with Privacy by Design*.

All data in this repo is **synthetic**. Never add real personal information.

> **Sample only.** This is a fictional training project, not an MICT system. The rules, roles, constitution and processes in these files are examples written for the training. They are not official MICT policy and have not been formally approved.

## Start here

1. Click **Use this template** → **Create a new repository** to get your own copy.
2. Open your copy in VS Code with GitHub Copilot (turn model training off in your Copilot settings).
3. Run the tests: `npm test`, then the app: `npm start` and open http://localhost:3000
4. Pick a feature with your group, and take it through the phases below.

## The phases, and who decides

| Step | Who | Output |
| --- | --- | --- |
| Write the spec | Spec Writer agent (`/new-feature`) | `specs/<id>/spec.md` |
| New personal data? | **Person: privacy reviewer** (only if the spec adds a field) | sign-off in the spec |
| Plan the build | Planner agent | `specs/<id>/plan.md` |
| Approve the plan | **Person: project lead** | status line in the plan |
| Build with fake data | Builder agent | code and tests |
| Test and review | Reviewer agent (`/review-diff`) | `specs/<id>/review.md` |
| Scan for secrets and personal data | Privacy & Security Checker agent | `specs/<id>/privacy-check.md` |
| Decide the merge | **Person: named reviewer** | the merge |
| Record what happened | **Person** | `docs/audit-log.md` |

In Copilot Chat, choose an agent from the agent picker (Spec Writer, Planner, Builder, Reviewer, Privacy & Security Checker), or type `/` and choose a skill such as `/new-feature`. When an agent finishes, pick the next agent yourself and tell it which `specs/<id>/` folder to use.

## Where the rules live

- `docs/constitution.md`: the rule of rules. If anything conflicts with it, it wins.
- `docs/data-inventory.md`: every piece of personal data the app holds, why, and for how long.
- `.github/instructions/`: rules for privacy, secrets, test data and approved tools.
- `.github/agents/`: one agent per job (spec, plan, build, review, check), each with only the tools it needs.
- `.github/skills/`: reusable commands you run by typing `/` (`/new-feature`, `/fix-bug`, `/synthetic-data`, `/review-diff`).

## Commands

| Command | What it does |
| --- | --- |
| `npm test` | Runs the tests |
| `npm run scan` | Scans code and tests for mobile numbers and emails |
| `npm run build` | Copies the app into `dist/` |
| `npm start` | Runs the app at http://localhost:3000 (no install needed) |

Pull requests also run the tests, a secret scan (gitleaks) and the personal data scan.

## Trainee exercises

Work through these as a group. Assign the three person roles from the table above (privacy reviewer, project lead and named reviewer) to members of your group. Take exercises 1–4 through every phase above, starting with a spec (`/new-feature`). Yes, even the new agent in exercise 3 gets a spec first. Exercise 5 is about writing a prompt.

1. **Enhancement: add color themes.** Let users switch the app between a light and a dark theme.
2. **New feature: require an email address.** Make email a required field on the registration form. Check `docs/data-inventory.md` and spec 001 first: what does this new field mean for privacy?
3. **New agent: Security.** Create `.github/agents/security.agent.md`, an agent that enforces the security rules whenever a new page is added under `/admin`: only signed-in organizers can open it, no personal data in URLs, logs or error messages, and everything in `docs/constitution.md`.
4. **New feature: an `/admin` page.** Build a page where organizers can see the names of everyone currently registered. The Security agent from exercise 3 must review it before it's merged.
5. **Prompt challenge: documents for three audiences.** Your manager asks you for three documents about the Registration App:
   - a **flowchart** of how registration works, to present to the CEO;
   - a **sequence diagram** (who sends what to whom, step by step) for the Security Lead;
   - a **CMMI Level 3 process document** (how the team's development process is defined and followed) for the client.

   All three must be PDFs saved in a `documents/` folder. Write the prompt you would give the AI, then run it and check the PDFs. What does each audience need to see, where should the AI get its facts, and what should it never put in a document that leaves the team?

Exercises 1–4 each hide a trap, usually about privacy or security. Find it in your spec before you build.

### Brainstorm: how much documentation should AI-assisted development keep?

Discuss this in your group. Two common styles:

- **Document-first (traditional):** every step starts with a written document (requirements, design, test plan) before anyone writes code.
- **Code-first (Agile):** the code is the main documentation. Comments explain only what the code can't show on its own: logic that's hard to follow, or *why* a decision was made. Files like specs and plans live in the repo as part of the codebase, reviewed and changed like code.

Some ideas to get the conversation going:
- In exercise 5, the AI produced documents from what was already in the repo: the code, the comments and the `.md` files. What did it need for each one? Was anything missing?
- If documents like these can be generated whenever they're needed, does writing them up front still pay off? Or does the effort shift to keeping the code, comments and specs accurate enough to generate from?
- The specs and plans in this repo are small, one per feature, and change along with the code. Is that closer to document-first or code-first?
- Which decisions can't be seen in the code alone? Where should they be written so that people, and AI, can find them later?
- If a generated document turns out to be wrong, where do you fix it: in the PDF, or in the code and `.md` files it came from?
- You inherit a legacy project built the traditional, document-first way: every change starts with a requirements or design document, and the team, its managers and its clients are used to reviewing those documents before anything is built. You're asked to move the project to AI-assisted (agentic) development. Can AI help you strike a balance, for example by drafting the documents people expect from the code and specs, so the project gains speed without disrupting the team's culture?

## Learn more

See the [trainee cheatsheets](_trainee-cheatsheets/README.md) to learn more about hand-offs, constitutions, entry points, specs, plans, agents and skills.
