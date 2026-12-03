# Phase 1: Product Vision – GitHub Copilot + OpenSpec

> 20 Minuten · Start: `00-setup` · Musterlösung: `01-product-vision` · Inhalt und Lernziele: [Phase 1](../../phases/01-product-vision/)

Ergebnis dieser Phase sind drei Dateien:

| Datei                                       | Für wen         | Wirkt wo                                                                  |
| ------------------------------------------- | --------------- | ------------------------------------------------------------------------- |
| `specs/requirements/decisions.md`           | Team            | Entscheidungen zu den offenen PRD-Fragen                                  |
| `openspec/config.yaml` (`context`, `rules`) | OpenSpec-Skills | Fließt in jedes Proposal, jede Spec, jedes Design und jede Task-Liste ein |
| `.github/copilot-instructions.md`           | Copilot         | Wird bei jeder Chat-Anfrage im Repo automatisch mitgeschickt              |

## 0. Arbeitsbranch anlegen (1 Min.)

Den ganzen Tag arbeitest du auf einem Branch, der in Phase 4 zum Pull Request wird:

```bash
git switch -c my-work
```

## 1. PRD kritisch prüfen lassen (5 Min.)

Copilot Chat öffnen, Modus **Ask**, die Dateien `specs/requirements/prd.md` und `specs/architecture/architecture.md` als Kontext anhängen (Büroklammer oder `#file`).

> Du bist erfahrene Business Analystin. Prüfe das PRD auf Lücken, Widersprüche und Mehrdeutigkeiten, die die Umsetzung von US-7 und US-8 (Capability `result`) und die Regeln R2 und R4 bis R7 betreffen. Gib höchstens acht Punkte aus, je Punkt: Fundstelle, Problem, Vorschlag. Beantworte außerdem die drei offenen Fragen am Ende des PRD jeweils mit einer Empfehlung und Begründung.

Lies die Antwort kritisch. Typische gute Funde: Median bei T-Shirt-Größen, was „benachbarte Karten“ bei `?`/Kaffee bedeutet, ob Ausreißer bei knappem Konsens angezeigt werden.

## 2. Offene Fragen entscheiden (4 Min.)

Entscheidet am Tisch – nicht Copilot. Lege `specs/requirements/decisions.md` an:

```markdown
# Produktentscheidungen

| ID   | Datum | Frage                               | Entscheidung | Begründung |
| ---- | ----- | ----------------------------------- | ------------ | ---------- |
| PE-1 | …     | Endwert außerhalb des Kartensatzes? | …            | …          |
| PE-2 | …     | Oberfläche auch auf Englisch?       | …            | …          |
| PE-3 | …     | „Kaffee“ als Pause oder Enthaltung? | …            | …          |
```

Copilot darf die Tabelle formulieren, die Entscheidung trefft ihr.

## 3. Projektkontext für OpenSpec (5 Min.)

Modus **Agent**:

> Ergänze in `openspec/config.yaml` das Feld `context` um den Projektkontext für Velocity Royale. Quellen: `specs/requirements/prd.md`, `specs/requirements/decisions.md`, `specs/architecture/architecture.md`, `openspec/specs/`. Inhalt: Zweck des Produkts in zwei Sätzen, Fachbegriffe mit je einer Zeile (Session, Moderator, Teilnehmer, Story mit Status, Runde, Kartensatz, Auswertung, Endwert), die vier wichtigsten Leitprinzipien, vorhandene und geplante Capabilities, was nicht im Scope ist. Höchstens 40 Zeilen. Die drei vorhandenen Sprachzeilen bleiben am Anfang stehen.
>
> Ergänze außerdem `rules` für die Artefakte `proposal`, `specs`, `design` und `tasks`: PRD-IDs nennen, Abgrenzung, PRD-Beispiele als Szenarien, Tests zuerst, Schichtung Domäne → Server → Web → E2E. Jede Regel ist ein String in doppelten Anführungszeichen.

Danach selbst kürzen: Alles, was nicht jede künftige Spec beeinflusst, fliegt raus.

Prüfen, ob OpenSpec den Kontext liest:

```bash
npx openspec new change probe
npx openspec instructions proposal --change probe --json | head -40
rm -rf openspec/changes/probe
```

Wird im Ergebnis `"rules"` als Warnung ignoriert, ist eine Regel kein String – Anführungszeichen setzen.

## 4. Arbeitsanweisungen für Copilot (4 Min.)

> Erstelle `.github/copilot-instructions.md` für dieses Repo. Leite sie aus `specs/architecture/architecture.md`, `package.json`, `tsconfig.base.json`, `eslint.config.js` und dem vorhandenen Code ab. Abschnitte: Spec-getrieben arbeiten (Verhalten nur über OpenSpec-Changes ändern, `npx openspec`, Tasks abhaken, bei Abweichungen nachfragen), Techstack und Schichtung (inkl. Node Type Stripping: keine Enums, keine Parameter-Properties, Imports mit `.ts`), Tests (Coverage-Ziel, Testnamen mit Regel-ID), Sprache und Stil (Code Englisch, Specs und UI Deutsch). Kurz und konkret, höchstens 50 Zeilen, keine allgemeinen Programmiertipps.

## 5. Gegenprobe (1 Min.)

Neuen Chat starten (damit nur die Anweisungen wirken), Modus **Ask**:

> Ich möchte eine Exportfunktion für Ergebnisse als CSV einbauen. Wie gehe ich vor?

Erwartet: Copilot verweist auf einen OpenSpec-Change statt direkt Code vorzuschlagen und merkt an, dass CSV-Export laut PRD eine spätere Ausbaustufe ist.

## 6. Committen

```bash
npm run spec:validate
git add -A && git commit -m "Add project context, Copilot instructions and product decisions"
```

## Vergleich mit der Musterlösung

```bash
git diff origin/workshop/copilot-openspec/01-product-vision -- openspec/config.yaml .github/copilot-instructions.md specs/requirements/decisions.md
```

## Hängen geblieben?

```bash
git switch -C my-work origin/workshop/copilot-openspec/01-product-vision
```
