# Track: GitHub Copilot + OpenSpec

Dieser Track setzt die [Phasen](../../phases/) mit **OpenSpec 2.2** und **GitHub Copilot (Business)** in VS Code um. Versionen und Voraussetzungen stehen in [`track.yaml`](track.yaml).

| Phase                                 | Guide                                        |
| ------------------------------------- | -------------------------------------------- |
| 0 Setup                               | [setup.md](setup.md)                         |
| 1 Product Vision                      | [01-product-vision.md](01-product-vision.md) |
| 2 Business Analysis und RE            | [02-requirements.md](02-requirements.md)     |
| 3 Implementation                      | [03-implementation.md](03-implementation.md) |
| 4 Review und QA                       | [04-review-qa.md](04-review-qa.md)           |
| 5 Integration                         | [05-integration.md](05-integration.md)       |
| 6 Release und Deployment              | [06-release.md](06-release.md)               |
| 7 Operations, Security, Observability | [07-operations.md](07-operations.md)         |

## OpenSpec in diesem Track

- **Specs** in `openspec/specs/<capability>/spec.md` sind die verbindliche Beschreibung des Systemverhaltens.
- **Changes** in `openspec/changes/<change-id>/` enthalten `proposal.md`, `design.md`, `tasks.md` und Spec-Deltas (`## ADDED|MODIFIED|REMOVED|RENAMED Requirements`).
- **Projektkontext** steht in `openspec/config.yaml` (Feld `context`); er fließt in jedes Artefakt ein.
- **Archivieren** (`npx openspec archive <id>`) überträgt die Deltas in die Specs und verschiebt den Change nach `openspec/changes/archive/`.
- Wichtige Befehle: `npx openspec list`, `npx openspec list --specs`, `npx openspec show <id>`, `npx openspec status --change <id>`, `npx openspec validate --all --strict`.

## Copilot in diesem Track

- **Agent-Modus** im Copilot Chat für alle Phasen.
- **Agent Skills** von OpenSpec in `.agents/skills/`: `openspec-propose`, `openspec-apply-change`, `openspec-archive-change`, `openspec-explore`, `openspec-update-change`, `openspec-sync-specs`.
- **Custom Instructions** in `.github/copilot-instructions.md` (entsteht in Phase 1).
- **Eigene Skills** neben den OpenSpec-Skills, z. B. `spec-review` (entsteht in Phase 4). Prompt-Dateien in `.github/prompts/` werden als Alternative erklärt.
- **Copilot CLI** (optional) als Alternative zum VS-Code-Chat; liest dieselben Skills und Anweisungen, siehe [setup.md](setup.md#5-optional-github-copilot-cli).
- Nur am Rande, weil nicht in jeder Lizenz bzw. Org-Policy verfügbar: Copilot Code Review im Pull Request, Coding Agent, MCP-Server, Copilot Autofix. Jede Übung hat einen Weg ohne diese Funktionen.
