# Workshop-Plan: Spec-Driven Development mit Velocity Royale

Stand: 26.11.2026 · Entscheidungen aus „SDD-Workshop – Offene Fragen“ sind eingearbeitet. Alle Schritt-Branches sind gebaut; offene Prüfungen stehen in [`facilitator/test-plan.md`](facilitator/test-plan.md).

## Rahmen

| Thema           | Festlegung                                                                                |
| --------------- | ----------------------------------------------------------------------------------------- |
| Format          | Ein Tag, 09:00–17:30, Hands-on, 4–8 Teilnehmende, 2 Trainer                               |
| Beispielprojekt | Velocity Royale (`specs/requirements/prd.md`, `specs/architecture/architecture.md`)       |
| Erster Track    | GitHub Copilot + OpenSpec (`copilot-openspec`)                                            |
| Sprache         | Material auf Deutsch; Code, Bezeichner, Commit-Messages und Change-IDs auf Englisch       |
| Theorie         | 25 % der Netto-Zeit (105 von 420 Minuten); Inhalte nicht Teil dieses Plans                |
| Ausgangslage    | Brownfield: `session`, `stories`, `voting` sind fertig und als Specs archiviert           |
| Roter Faden     | Die Teilnehmenden führen die Capability `result` (US-7/US-8, R2, R4–R7) durch alle Phasen |

## Trennung von Inhalt und Technik

Drei Schichten, jede verweist nur nach oben:

1. **Phaseninhalt** (`workshop/phases/`): Was und warum. Ziel, Lernziele, Input, Output, Übung, Definition of Done, Diskussionsfragen. Keine Werkzeugnamen.
2. **Spec-Methode** (heute OpenSpec): Artefakte und CLI.
3. **Agent-Tooling** (heute Copilot): Agent Skills, Custom Instructions, Agent Mode; Copilot CLI optional.

Ein **Track** kombiniert Methode und Tooling. Innerhalb eines Track-Guides sind die Abschnitte „OpenSpec“ und „Copilot“ getrennt; sie werden erst in `methods/` und `agents/` ausgelagert, wenn ein zweiter Track kommt.

```
workshop/
├─ README.md                 # Überblick, Agenda, Arbeiten mit den Branches
├─ PLAN.md                   # dieses Dokument
├─ facilitator/              # Trainer-Notizen, Timing, Fallbacks, Demo-Drehbuch Integration
├─ prework/                  # Pre-Work-Mail, Setup-Check-Skript
├─ phases/                   # Schicht 1, werkzeugneutral
│  ├─ 00-setup/README.md
│  ├─ 01-product-vision/README.md
│  ├─ 02-requirements/README.md
│  ├─ 03-implementation/README.md
│  ├─ 04-review-qa/README.md
│  ├─ 05-integration/README.md
│  ├─ 06-release/README.md
│  └─ 07-operations/README.md
├─ tracks/
│  └─ copilot-openspec/
│     ├─ track.yaml          # gepinnte Versionen, Branch-Präfix, Voraussetzungen
│     ├─ setup.md
│     ├─ 01-product-vision.md … 07-operations.md
│     └─ overlay/            # .github/copilot-instructions.md, .github/prompts/, .devcontainer/, .vscode/
└─ scripts/
   ├─ cascade.sh             # Fix in Schritt N in alle Folgeschritte (und Demo-Branches) mergen
   └─ verify-steps.sh        # jeden Schritt-Branch auschecken und prüfen
```

## Branches

| Branch                                                                                      | Inhalt                                                                                |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `workshop/guide`                                                                            | Workshop-Material und Wartungsskripte (Basis: `main`)                                 |
| `workshop/copilot-openspec/00-setup` … `07-operations`                                      | Projektstand am Ende der Phase = Start der nächsten                                   |
| `workshop/copilot-openspec/demo/integration-a`, `…/integration-b`, `…/integration-resolved` | Zwei überlappende Changes für die Trainer-Demo in Phase 5 und der aufgelöste Endstand |

- Jeder Schritt-Branch enthält eine kurze `WORKSHOP.md`: aktueller Stand, Link zum Guide.
- Phase überspringen: `git switch -c my-work origin/workshop/copilot-openspec/03-implementation`
- Teilnehmende legen ihr Repo per **„Use this template“ mit „Include all branches“** an, nicht per Fork (in Forks sind Actions standardmäßig aus).
- CI auf `workshop/guide` prüft per Matrix jeden Schritt-Branch: `npm run verify` und `openspec validate --all --strict`.
- `hc-main`, `horseless-carriage/` und `.idea/` bleiben außen vor.

## Zeitplan

| Zeit  | Block                                                 | Min. |
| ----- | ----------------------------------------------------- | ---- |
| 09:00 | Begrüßung und Ziele (Theorie)                         | 15   |
| 09:15 | 0 Setup (Helfer lösen Nachzügler während der Theorie) | 25   |
| 09:40 | Theorie: SDD, OpenSpec, Copilot-Ökosystem             | 90   |
| 11:10 | Pause                                                 | 15   |
| 11:25 | 1 Product Vision                                      | 20   |
| 11:45 | 2 Business Analysis und Requirements Engineering      | 55   |
| 12:40 | Mittagspause                                          | 60   |
| 13:40 | 3 Implementation                                      | 75   |
| 14:55 | 4 Review und QA                                       | 40   |
| 15:35 | Pause                                                 | 15   |
| 15:50 | 5 Integration (eigener PR + Trainer-Demo Teamarbeit)  | 30   |
| 16:20 | 6 Release Management und Deployment                   | 25   |
| 16:45 | 7 Operations, Security und Observability              | 30   |
| 17:15 | Abschluss und Retro                                   | 15   |

Theorie: 105 von 420 Minuten. Weil die Integrationsübung eine Trainer-Demo ist, gehen 10 Minuten zurück an Implementation (+5) und Review (+5).

## Phasen

| #   | Phase                               | Input → Output                                                                                                                                             | Copilot / OpenSpec                                                                                                                                | Checkpoint                                        |
| --- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| 0   | Setup                               | Template-Repo → laufende App, Werkzeuge geprüft                                                                                                            | Devcontainer/Codespace als Fallback, Agent Mode, OpenSpec-CLI gepinnt                                                                             | `npm run doctor` grün                             |
| 1   | Product Vision                      | PRD + Architektur → Projektkontext in `openspec/config.yaml`, `copilot-instructions.md`, Entscheidung zu offenen PRD-Fragen                                | Ask-/Plan-Modus zur PRD-Kritik, Custom Instructions aus der Architektur                                                                           | Review mit Trainer-Checkliste                     |
| 2   | Business Analysis und RE            | US-7/8 + Regeln → Change `add-round-evaluation`: Proposal, `result`-Spec-Delta mit Szenarien, Tasks, Design                                                | Proposal-Prompt; Mensch sucht Lücken (gerade Anzahl, nur „?“/Kaffee, T-Shirt-Satz)                                                                | `openspec validate --strict`                      |
| 3   | Implementation                      | Change → `evaluate()` + Ergebnisanzeige, ein Test je Szenario                                                                                              | Apply im Agent Mode, Tests zuerst aus den Szenarien, Tasks abhaken                                                                                | `npm test` grün, alle Tasks erledigt              |
| 4   | Review und QA                       | Umsetzung → PR mit behobenen Findings, E2E-Test                                                                                                            | eigener Skill `spec-review` (Szenario ↔ Test), läuft in VS Code und CLI, Playwright-Test aus einem Szenario, 100 % Branch-Coverage im Domänenkern | CI grün, Traceability-Check bestanden             |
| 5   | Integration                         | PR → gemergt, Change archiviert, `openspec/specs/result` aktuell                                                                                           | Archivieren als letzter Commit; Trainer-Demo zweier überlappender Changes                                                                         | `main` grün, kein offener erledigter Change       |
| 6   | Release und Deployment              | Change `add-continuous-deployment` → `deploy.yml`, Image in GHCR, Release Notes aus archivierten Changes                                                   | Agent Mode schreibt Pipeline aus der Spec, SemVer-Tag                                                                                             | Smoke-Test auf `/health` der lokalen „Produktion“ |
| 7   | Operations, Security, Observability | Change `add-observability-hardening` → Pino-Logs, Metriken (aktive Sessions/Verbindungen), Rate Limits, Test „verdeckte Karten verlassen den Server nicht“ | CodeQL, Dependabot, Secret Scanning                                                                                                               | Szenarien mit grünen Tests                        |

## Phase 5 im Detail: Integration und Teamarbeit

**Hands-on (15 Min.):** Jede Person integriert ihren eigenen Change: auf `main` rebasen, `openspec archive add-round-evaluation` als letzter Commit, `openspec validate --all --strict`, CI grün, mergen.

**Trainer-Demo (15 Min.):** Zwei vorbereitete Branches kollidieren.

- `integration-a`: `add-auto-reveal` (ändert die Anforderung „Hinweis bei vollständiger Abstimmung“ in `voting`), archiviert.
- `integration-b`: `add-observer-role` (ändert dieselbe Anforderung und denselben UI-Block), nicht archiviert.
- A wird gemergt. B rebased: Git meldet den Code-Konflikt, OpenSpec 2.2 meldet bei `validate`/`archive` die verlorenen Szenarien. Nicht erkannt wird ein verlorener Satz im Anforderungstext – daher Konvention 5. Drehbuch: [`facilitator/integration-demo.md`](facilitator/integration-demo.md).

**Konventionen, die vermittelt werden:**

1. Vor dem Start `openspec list`: Berührt ein laufender Change dieselbe Anforderung, zuerst abstimmen.
2. Ein Change = ein Branch = ein PR. Change-ID eindeutig, kebab-case, mit Verb (`add-round-evaluation`).
3. Draft-PR nur mit Proposal und Spec-Deltas; Fachseite reviewt das Verhalten vor dem Code.
4. Archivieren am Ende des PRs, nach dem Rebase, als letzter Commit (Entscheidung). Hält das Konfliktfenster in `openspec/specs/` kurz.
5. Ein `MODIFIED`-Delta enthält immer die ganze Anforderung und wird nach jedem Rebase gegen die aktuelle Spec abgeglichen.
6. CODEOWNERS je `openspec/specs/<capability>/`.
7. PR-Template mit Checkliste: Change-ID, validate, Tasks, Szenarien getestet.
8. CI: `openspec validate --all --strict`, `npm run spec:check-archived` (erledigte, nicht archivierte Changes), Job „Spec-Gate“.
9. Code-Änderungen ohne Change-Ordner nur mit Label `no-spec` und Begründung.
10. Projektkontext und Copilot-Instructions sind Team-Artefakte: Änderung nur per PR.

## Werkzeuge und Lizenzen

- **Copilot Business als Minimum.** Alle Übungen funktionieren mit Agent Mode, Custom Instructions und Agent Skills (`.agents/skills/`). Die Skills gelten in VS Code und in der optionalen Copilot CLI gleichermaßen; deshalb ist auch das Spec-Review ein Skill statt einer Prompt-Datei.
- Am Rande erwähnt, nicht vorausgesetzt: Copilot Code Review im PR, Coding Agent, MCP-Server, Copilot Autofix. Jede Übung, die davon profitieren würde, hat einen Weg ohne sie (z. B. Skill `spec-review` statt PR-Review).
- **OpenSpec:** aktuelles Stable-Release pinnen. Gepinnt ist `@fission-ai/openspec@2.2.0` als Dev-Abhängigkeit (`npx openspec`). In 2.x liegt der Projektkontext in `openspec/config.yaml`, die Copilot-Integration besteht aus Agent Skills in `.agents/skills/` (`openspec init --tools github-copilot --scope project`). Vor jedem Termin auf Patch-Releases prüfen.
- **Deployment:** Pipeline pusht ins GHCR des eigenen Repos; Docker lokal oder im Codespace ist die „Produktion“. Ein echtes Cloud-Deployment zeigt der Trainer einmal.

## Setup und Pre-Work

- Pre-Work-Mail am Vortag mit Setup-Check-Skript (`workshop/prework/check-setup.sh`, plus PowerShell-Variante): GitHub-Login, Copilot aktiv, Node LTS, Docker, Git, OpenSpec-CLI, Playwright-Browser.
- Fallback: Codespace mit Devcontainer, in dem alles vorinstalliert ist.
- Bei 4–8 Personen und zwei Trainern reichen 25 Minuten Setup vor Ort; ein Trainer übernimmt Nachzügler während der Theorie.

## Stand und Review

| Teil              | Branch                                                 | Pull Request                                      |
| ----------------- | ------------------------------------------------------ | ------------------------------------------------- |
| Material          | `workshop/guide`                                       | #1 (wird gemergt)                                 |
| Schritte 00–07    | `workshop/copilot-openspec/00-setup` … `07-operations` | #2–#7, #10, #11 – gestapelt, Label `DO_NOT_MERGE` |
| Integrations-Demo | `workshop/copilot-openspec/demo/*`                     | #8, #9 – Label `DO_NOT_MERGE`                     |

Die Schritt-PRs dienen nur dem Review; die Branches bleiben als Checkpoints bestehen. Fixes in einem Schritt werden mit `workshop/scripts/cascade.sh` in die Folgeschritte und – sobald `05-integration` betroffen ist – in die Demo-Branches übertragen; je Termin friert `workshop/scripts/tag-run.sh` den Stand als Tags ein.
