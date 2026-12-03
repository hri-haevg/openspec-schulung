# Phase 2: Business Analysis und Requirements Engineering

> Dauer: 55 Minuten · Startstand: `01-product-vision` · Endstand: `02-requirements`

## Worum es geht

Aus User Stories und Fachregeln wird ein prüfbarer Change: Warum, was ändert sich, welche Anforderungen mit welchen Szenarien, wie wird es gebaut, in welchen Schritten. Der Mensch bleibt verantwortlich für Vollständigkeit und Fachlichkeit; die KI liefert Entwurf und Struktur.

## Lernziele

- Einen Change mit Proposal, Spec-Delta, Design und Tasks anlegen.
- Anforderungen als testbare Szenarien (WHEN/THEN) formulieren.
- Systematisch nach Lücken und Grenzfällen suchen.
- Neue Capability (ADDED) von geänderter Capability (MODIFIED) unterscheiden.

## Input

- PRD: US-7, US-8, Regeln R2, R4–R7, R9
- Projektkontext aus Phase 1
- Bestehende Specs `voting` und `stories`

## Output

- Change `add-round-evaluation` mit
  - Proposal (Warum, Was, Capabilities, Auswirkungen)
  - Spec-Delta für die neue Capability `result` (Auswertung, Neu schätzen, Endwert)
  - Design (Entscheidungen, z. B. Median über Kartenposition)
  - Tasks (umsetzbare Schritte, Tests zuerst)
- Strenge Validierung ohne Fehler

## Übung

1. Den Change vom KI-Assistenten entwerfen lassen.
2. Proposal lesen: Stimmen Umfang und Abgrenzung? Ist klar, was nicht dazugehört (Rundenhistorie, Auto-Aufdecken)?
3. Szenarien gegen die PRD-Beispiele prüfen: `3, 5, ?` → Auswertung über 3 und 5; `3, 5, 8, 13` → Median 8; `5, 5, 8` → knapper Konsens; `2, 5, 13` → Ausreißer 2 und 13; nur `?`/Kaffee → kein Vorschlag.
4. Grenzfälle ergänzen: eine einzige Karte, T-Shirt-Kartensatz, Konsens ohne Ausreißer, Neu schätzen nach dem Aufdecken.
5. Validieren und Fehler beheben.
6. Peer-Review: Sitznachbar liest die Szenarien – fehlt etwas?

## Definition of Done

- [ ] Jede Regel R2, R4–R7, R9 ist durch mindestens ein Szenario abgedeckt
- [ ] Jedes PRD-Beispiel ist ein Szenario
- [ ] Tasks sind klein und enthalten Tests
- [ ] Strenge Validierung grün

## Diskussion

- Wer reviewt Specs im echten Projekt – und wann?
- Woran erkennt man eine Spec, die zu viel Implementierung vorschreibt?

## Hängen geblieben?

`git switch -C my-work origin/workshop/<track>/02-requirements`
