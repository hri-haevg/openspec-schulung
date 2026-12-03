# Phase 4: Review und QA

> Dauer: 40 Minuten · Startstand: `03-implementation` · Endstand: `04-review-qa`

## Worum es geht

Review prüft nicht nur Code, sondern die Übereinstimmung von Spec, Tests und Code. Die Spec ist der Maßstab: Jedes Szenario braucht einen Test, jeder Code-Pfad einen Grund in der Spec.

## Lernziele

- Ein spec-basiertes Review durchführen (Traceability: Szenario ↔ Test ↔ Code).
- Einen Ende-zu-Ende-Test aus einem Szenario ableiten.
- KI-Review-Ergebnisse bewerten statt sie blind umzusetzen.

## Input

- Umsetzung aus Phase 3
- Change `add-round-evaluation`

## Output

- Pull Request mit Beschreibung, die auf den Change verweist
- Behobene Review-Findings
- Erweiterter E2E-Test: aufdecken, Auswertung sehen, Endwert festlegen
- CI grün

## Übung

1. Review mit dem KI-Assistenten gegen den Change: Welche Szenarien haben keinen Test? Was tut der Code, das nicht in der Spec steht?
2. Findings bewerten: beheben, verwerfen oder als Spec-Lücke zurück in den Change.
3. E2E-Test für den Kernablauf mit Auswertung ergänzen lassen.
4. Pull Request öffnen, CI abwarten.

## Definition of Done

- [ ] Jedes Szenario ist einem Test zugeordnet
- [ ] Findings sind bearbeitet und begründet
- [ ] E2E-Test deckt Aufdecken, Auswertung und Endwert ab
- [ ] CI im Pull Request grün

## Diskussion

- Was findet ein Spec-Review, was ein reines Code-Review übersieht?
- Wer entscheidet, ob ein Finding ein Bug oder eine Spec-Lücke ist?

## Hängen geblieben?

`git switch -C my-work origin/workshop/<track>/04-review-qa`
