# Phase 2: Business Analysis und Requirements Engineering – GitHub Copilot + OpenSpec

> 55 Minuten · Start: `01-product-vision` · Musterlösung: `02-requirements` · Inhalt und Lernziele: [Phase 2](../../phases/02-requirements/)

Ergebnis ist der Change `openspec/changes/add-round-evaluation/` mit vier Artefakten:

| Datei                  | Frage                                                | Wer verantwortet |
| ---------------------- | ---------------------------------------------------- | ---------------- |
| `proposal.md`          | Warum, was, was nicht?                               | Product Owner    |
| `specs/result/spec.md` | Welches Verhalten genau? (Anforderungen + Szenarien) | Business Analyse |
| `design.md`            | Wie, und welche Entscheidungen?                      | Entwicklung      |
| `tasks.md`             | In welchen Schritten?                                | Entwicklung      |

## 1. Erkunden statt sofort schreiben (10 Min.)

Copilot Chat, Modus **Agent** (CLI: `copilot` im Repo). Der Skill `openspec-explore` ist ein Denkpartner, der noch nichts anlegt:

> openspec explore: Wir wollen US-7 und US-8 aus dem PRD umsetzen (Auswertung, Neu schätzen, Endwert). Lies die Regeln R2, R4 bis R7 und R9, unsere Entscheidungen in `specs/requirements/decisions.md` und die bestehenden Specs `voting` und `stories`. Welche Fragen müssen wir klären, bevor wir die Spec schreiben? Höchstens sechs Fragen, jeweils mit deiner Empfehlung.

Mögliche Fragen, die ihr am Tisch entscheiden solltet:

- Werden Ausreißer auch bei knappem Konsens hervorgehoben?
- Was ist der Median bei T-Shirt-Größen?
- Was passiert, wenn mehrere Personen den niedrigsten Wert haben?
- Darf ein festgelegter Endwert noch geändert werden?

## 2. Change anlegen lassen (10 Min.)

> openspec propose: Lege den Change `add-round-evaluation` für die neue Capability `result` an. Umfang: US-7 und US-8, Regeln R2, R4 bis R7 und R9, Entscheidungen PE-1 und PE-3. Unsere Antworten auf die offenen Fragen: <eure Entscheidungen aus Schritt 1>. Nicht im Umfang: Rundenhistorie, Auto-Aufdecken, Beobachter-Rolle, freie Endwerte.

Der Skill führt `npx openspec new change`, `status` und `instructions` aus und schreibt die Artefakte der Reihe nach. Freigaben für `npx openspec …` bestätigen. Er hört nach der Planung auf und setzt nichts um – das ist Absicht.

```bash
npx openspec status --change add-round-evaluation   # alle vier Artefakte [x]
```

## 3. Proposal prüfen (5 Min.)

`proposal.md` lesen:

- [ ] Nennt es US-7, US-8 und die betroffenen Regeln mit ID?
- [ ] Ist ausdrücklich abgegrenzt, was nicht dazugehört?
- [ ] Steht unter _New Capabilities_ genau `result`?

## 4. Szenarien gegen das PRD prüfen (15 Min.)

Das ist der wichtigste Schritt der Phase. Jedes Beispiel aus der Regeltabelle des PRD muss als Szenario vorkommen:

| Regel | Beispiel aus dem PRD              | Szenario vorhanden? |
| ----- | --------------------------------- | ------------------- |
| R2    | 3, 5, ? → Auswertung über 3 und 5 | ☐                   |
| R4    | 3, 5, 8, 13 → Median 8            | ☐                   |
| R5    | nur ?, Kaffee → kein Vorschlag    | ☐                   |
| R6    | 5, 5, 8 → knapper Konsens         | ☐                   |
| R7    | 2, 5, 13 → Ausreißer 2 und 13     | ☐                   |
| R9    | Neu schätzen löscht alle Karten   | ☐                   |

Dann Grenzfälle suchen lassen:

> Prüfe `openspec/changes/add-round-evaluation/specs/result/spec.md` gegen das PRD und `decisions.md`. Liste Regeln oder Grenzfälle, für die ein Szenario fehlt: ungerade Anzahl, T-Shirt-Kartensatz, nur eine Karte, mehrere Personen mit Extremwert, Rechte (nur Moderator), Neu schätzen vor dem Aufdecken, ungültiger Endwert. Ergänze nur fehlende Szenarien, ändere keine bestehenden.

Achtet darauf, dass die Spec Verhalten beschreibt und keine Funktionsnamen oder Datenstrukturen vorgibt.

## 5. Validieren (5 Min.)

```bash
npx openspec validate add-round-evaluation --strict
npx openspec show add-round-evaluation --json --deltas-only | head -40
```

Typische Fehler und Abhilfe:

| Meldung                   | Ursache                                                               |
| ------------------------- | --------------------------------------------------------------------- |
| Scenario ohne WHEN/THEN   | Bullet-Format `- **WHEN** …` / `- **THEN** …` fehlt                   |
| Requirement ohne Scenario | Jede Anforderung braucht mindestens ein `#### Scenario:` (vier `#`)   |
| Purpose zu kurz           | Neue Capability braucht `## Purpose` mit mindestens 50 Zeichen        |
| Beschreibung zu lang      | Anforderungstext über 500 Zeichen: Beispiele in Szenarien verschieben |

## 6. Peer-Review und Commit (10 Min.)

Mit dem Sitznachbarn die Spec tauschen: Fehlt ein Szenario? Ist eines missverständlich? Danach:

```bash
npm run spec:validate
git add -A && git commit -m "Add change add-round-evaluation"
```

## Vergleich mit der Musterlösung

```bash
git diff origin/workshop/copilot-openspec/02-requirements -- openspec/changes/add-round-evaluation
```

Die Musterlösung hat 8 Anforderungen mit 23 Szenarien. Abweichungen sind erwünscht, solange jede Regel abgedeckt ist – sprecht darüber in der Diskussion.

## Hängen geblieben?

```bash
git switch -C my-work origin/workshop/copilot-openspec/02-requirements
```
