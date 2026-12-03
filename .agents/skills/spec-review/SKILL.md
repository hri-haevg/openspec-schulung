---
name: spec-review
description: Review the implementation of an OpenSpec change against its specs - traceability from every scenario to tests and code, behaviour without spec, task status. Use when the user asks for a spec review, a traceability check, or to review a change before opening or merging a pull request. Read-only unless the user asks for fixes.
---

Review an OpenSpec change against its implementation. The spec is the yardstick: every scenario needs a test, every behaviour in the code needs a reason in the spec.

**Input**: a change id (e.g. `add-round-evaluation`). If none is given, run `npx openspec list --json` and pick the only active change, or ask.

**Do not edit files** during the review. Only report. Fix findings only when the user asks afterwards.

## Steps

1. **Load the change**
   - `npx openspec status --change "<id>"` and `npx openspec validate "<id>" --strict`
   - Read `proposal.md`, `design.md`, `tasks.md` and every delta spec under `openspec/changes/<id>/specs/`.
   - Read `.github/copilot-instructions.md` for project conventions.

2. **Find the implementation**
   - `git diff --stat origin/main...HEAD` (fall back to `main...HEAD`) to see changed files.
   - Read the changed source and test files.

3. **Traceability: scenario → test**
   For every `#### Scenario:` in the delta specs, find the test(s) that check exactly this behaviour (unit, server or E2E). A test counts only if it asserts the THEN part, not just runs the code.

4. **Reverse check: code → spec**
   Look for behaviour in the changed code that no requirement or scenario covers (extra rules, defaults, error cases, UI behaviour that contradicts a scenario).

5. **Tasks and conventions**
   - Are all tasks ticked, and is each ticked task really done?
   - Layering and conventions from `.github/copilot-instructions.md` respected (pure domain core, no secret values in snapshots, tests named with rule ids, UI not relying on colour only)?

6. **Run the checks**: `npm run test:coverage` and `npm run test:e2e` if the user agrees (E2E takes about a minute).

## Output

Answer in German. First the traceability table:

| Anforderung | Szenario | Test(s) | Status |
| --- | --- | --- | --- |
| … | … | `datei:zeile` – Testname | ✓ / ✗ fehlt / ~ prüft THEN nicht |

Then the findings, most important first. Classify each one:

- **Bug** – code contradicts the spec → fix the code
- **Spec-Lücke** – the spec is silent or ambiguous, the code had to guess → extend the change (`openspec-update-change`), then code and tests
- **Testlücke** – behaviour is right but not tested
- **Hinweis** – convention or readability, optional

For each finding: file and line, what is wrong, which scenario or rule it concerns, suggested fix. End with a one-line verdict: *bereit für den Pull Request* or *erst Findings beheben*.
