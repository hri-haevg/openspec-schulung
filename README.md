# Velocity Royale – Workshop Spec-Driven Development

Material für einen eintägigen Hands-on-Workshop zu **Spec-Driven Development (SDD)** entlang des gesamten Software-Lebenszyklus. Beispielprojekt ist **Velocity Royale**, ein Planning Poker im Browser: Ein Team schätzt User Stories verdeckt und deckt gemeinsam auf – ohne Registrierung, per Einladungslink.

Im Workshop bringen die Teilnehmenden eine neue Capability – `result`, die Auswertung einer Schätzrunde – von der Produktvision über Anforderungen, Umsetzung, Review, Integration und Release bis in den Betrieb. Jede Phase arbeitet spec-getrieben, mit einer Spec-Methode und einem KI-Agenten.

## Wo finde ich was?

| Was | Wo |
| --- | --- |
| Workshop-Überblick, Ablauf, Arbeiten mit den Branches | [`workshop/README.md`](workshop/README.md) |
| Was und warum je Phase (werkzeugneutral) | [`workshop/phases/`](workshop/phases/) |
| Wie mit GitHub Copilot + OpenSpec: Prompts, Befehle, Dateien | [`workshop/tracks/copilot-openspec/`](workshop/tracks/copilot-openspec/) |
| Vorbereitung und Setup-Check für den Vortag | [`workshop/prework/`](workshop/prework/) |
| Produktanforderungen (PRD) | [`specs/requirements/prd.md`](specs/requirements/prd.md) |
| Architekturvision | [`specs/architecture/architecture.md`](specs/architecture/architecture.md) |
| Trainer-Notizen, Testplan, Demo-Drehbücher | [`workshop/facilitator/`](workshop/facilitator/) |

Der Code der App liegt **nicht** auf `main`, sondern in den Schritt-Branches (siehe unten).

## Als Teilnehmende loslegen

1. **Eigenes Repo anlegen:** Einladung zum Template annehmen, auf GitHub **„Use this template“** wählen und **„Include all branches“** anhaken. Bitte nicht forken – in Forks sind GitHub Actions standardmäßig aus. Schritt für Schritt: [`workshop/prework/repo-zugang.md`](workshop/prework/repo-zugang.md).
2. **Umgebung prüfen:** die Schritte aus [`workshop/prework/`](workshop/prework/) am Vortag durchgehen, inklusive Setup-Check.
3. **Startstand auschecken** und loslegen:

   ```bash
   git clone <url-deines-repos> velocity-royale
   cd velocity-royale
   git switch -c my-work origin/workshop/copilot-openspec/00-setup
   npm ci
   npm run doctor
   ```

   Alternativ einen **Codespace** auf dem Branch `workshop/copilot-openspec/00-setup` starten; der Devcontainer richtet alles ein.

4. **Der Anleitung folgen:** [Phase 0 – Setup](workshop/phases/00-setup/README.md) und [Track-Setup](workshop/tracks/copilot-openspec/setup.md).

### Anleitung neben dem Code lesen

Auf den Schritt-Branches liegt nur die App, die Anleitung liegt auf `main`. Statt den Branch zu wechseln, die Anleitung entweder hier auf GitHub lesen oder einmalig als zweiten Ordner auschecken:

```bash
git worktree add ../velocity-royale-guide origin/main
```

Den Ordner `../velocity-royale-guide` in VS Code zusätzlich öffnen (*Datei → Ordner zum Arbeitsbereich hinzufügen*). Aktualisieren mit `git fetch origin && git -C ../velocity-royale-guide checkout --detach origin/main`.

## Branches

| Branch | Inhalt |
| --- | --- |
| `main` | Workshop-Material, Anforderungen, Wartungsskripte – kein App-Code |
| `workshop/copilot-openspec/00-setup` | Startstand: lauffähige App mit `session`, `stories` und `voting` |
| `workshop/copilot-openspec/01-product-vision` … `07-operations` | Stand am Ende der jeweiligen Phase = Startpunkt der nächsten |
| `workshop/copilot-openspec/demo/*` | Zwei überlappende Changes und ihr aufgelöster Stand für die Integrations-Demo in Phase 5 |

Jeder Schritt-Branch enthält eine `WORKSHOP.md` mit dem Stand und einem Link zur nächsten Phase. Wer eine Phase nicht abschließen konnte, holt sich den fertigen Stand der vorigen:

```bash
git fetch origin
git switch -C my-work origin/workshop/copilot-openspec/02-requirements
```

Die Schritt-Branches werden nie nach `main` gemergt.

## Tracks

Ein Track kombiniert eine Spec-Methode mit einem Agent-Werkzeug; die Phaseninhalte sind für alle Tracks gleich.

| Track | Spec-Methode | Agent | Branch-Präfix |
| --- | --- | --- | --- |
| [`copilot-openspec`](workshop/tracks/copilot-openspec/) | OpenSpec 2.2 | GitHub Copilot (Business) in VS Code, optional Copilot CLI | `workshop/copilot-openspec/` |

## Für Trainer

- Plan und Entscheidungen: [`workshop/PLAN.md`](workshop/PLAN.md)
- Testplan vor einem Termin: [`workshop/facilitator/test-plan.md`](workshop/facilitator/test-plan.md)
- Fix in einem Schritt in alle Folgeschritte übertragen: `workshop/scripts/cascade.sh <track> <ab-schritt>` (zieht ab `05-integration` auch die Demo-Branches nach; nur Demo: `<ab-schritt>` = `demo`)
- Alle Schritte prüfen: `workshop/scripts/verify-steps.sh <track>` (läuft auch in der CI, Workflow „Verify workshop steps“)
- Stand eines Termins als Tags einfrieren: `workshop/scripts/tag-run.sh <track> <JJJJ-MM-TT> [--push]`
