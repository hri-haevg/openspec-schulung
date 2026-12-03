# Workshop: Spec-Driven Development entlang des SDLC

Ein Tag, hands-on. Am Beispielprojekt **Velocity Royale** (Planning Poker) führen die Teilnehmenden eine neue Capability – `result`, die Auswertung einer Schätzrunde – durch alle Phasen des Software-Lebenszyklus, von der Produktvision bis zum Betrieb. Jede Phase arbeitet spec-getrieben.

## So ist das Material aufgebaut

| Ordner                         | Inhalt                                                                            | Werkzeugneutral? |
| ------------------------------ | --------------------------------------------------------------------------------- | ---------------- |
| [`phases/`](phases/)           | Was und warum je Phase: Ziel, Lernziele, Input, Output, Übung, Definition of Done | Ja               |
| [`tracks/`](tracks/)           | Wie mit einem konkreten Werkzeug-Set: exakte Prompts, Befehle, Dateien            | Nein, je Track   |
| [`prework/`](prework/)         | Einladung und Setup-Check für den Vortag                                          | Je Track         |
| [`facilitator/`](facilitator/) | Trainer-Notizen, Timing, Demo-Drehbücher                                          | Teils            |
| [`scripts/`](scripts/)         | Wartung der Schritt-Branches                                                      | –                |

Ein **Track** kombiniert eine Spec-Methode mit einem Agent-Werkzeug. Verfügbar:

| Track                                          | Spec-Methode | Agent                                | Branch-Präfix                |
| ---------------------------------------------- | ------------ | ------------------------------------ | ---------------------------- |
| [`copilot-openspec`](tracks/copilot-openspec/) | OpenSpec 2.2 | GitHub Copilot (Business) in VS Code | `workshop/copilot-openspec/` |

Neue Tracks (z. B. Claude Code + OpenSpec, Copilot + Spec Kit) bekommen einen eigenen Ordner unter `tracks/` und eine eigene Branch-Kette; die Phaseninhalte bleiben gleich.

## Ablauf

| Zeit  | Block                                                                       | Min. |
| ----- | --------------------------------------------------------------------------- | ---- |
| 09:00 | Begrüßung und Ziele                                                         | 15   |
| 09:15 | [0 Setup](phases/00-setup/)                                                 | 25   |
| 09:40 | Theorie: SDD, Spec-Methode, Agent-Ökosystem                                 | 90   |
| 11:10 | Pause                                                                       | 15   |
| 11:25 | [1 Product Vision](phases/01-product-vision/)                               | 20   |
| 11:45 | [2 Business Analysis und Requirements Engineering](phases/02-requirements/) | 55   |
| 12:40 | Mittagspause                                                                | 60   |
| 13:40 | [3 Implementation](phases/03-implementation/)                               | 75   |
| 14:55 | [4 Review und QA](phases/04-review-qa/)                                     | 40   |
| 15:35 | Pause                                                                       | 15   |
| 15:50 | [5 Integration](phases/05-integration/)                                     | 30   |
| 16:20 | [6 Release Management und Deployment](phases/06-release/)                   | 25   |
| 16:45 | [7 Operations, Security und Observability](phases/07-operations/)           | 30   |
| 17:15 | Abschluss und Retro                                                         | 15   |

## Arbeiten mit den Schritt-Branches

Jede Phase hat einen Branch mit dem Stand **am Ende** der Phase. Er ist zugleich der Startpunkt der nächsten Phase.

```
workshop/copilot-openspec/00-setup            Startstand
workshop/copilot-openspec/01-product-vision
workshop/copilot-openspec/02-requirements
workshop/copilot-openspec/03-implementation
workshop/copilot-openspec/04-review-qa
workshop/copilot-openspec/05-integration
workshop/copilot-openspec/06-release
workshop/copilot-openspec/07-operations       Endstand
```

Wer eine Phase nicht abschließen konnte, startet die nächste mit dem fertigen Stand der vorigen:

```bash
git fetch origin
git switch -C my-work origin/workshop/copilot-openspec/02-requirements
```

Die Schritt-Branches werden nie nach `main` gemergt. Ihre Pull Requests im Quell-Repo dienen nur dem Review und tragen das Label `DO_NOT_MERGE`.

Das eigene Repo wird per **„Use this template“ mit „Include all branches“** angelegt, nicht per Fork: In Forks sind GitHub Actions standardmäßig deaktiviert.

## Für Trainer

- Plan und Entscheidungen: [`PLAN.md`](PLAN.md)
- Trainer-Notizen: [`facilitator/`](facilitator/)
