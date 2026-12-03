## Why

Kern des Produkts: Alle schätzen verdeckt, aufgedeckt wird gleichzeitig, damit sich niemand beeinflusst (PRD, US-4 bis US-6).

## What Changes

- Moderator startet eine Schätzrunde für eine offene Story.
- Teilnehmende wählen verdeckt eine Karte, ändern oder ziehen sie bis zum Aufdecken zurück.
- Moderator deckt auf, sobald mindestens eine Karte liegt; Hinweis, wenn alle Online-Teilnehmenden abgestimmt haben.

## Capabilities

### New Capabilities

- `voting`: Schätzrunden mit verdeckten Karten und gemeinsamem Aufdecken.

### Modified Capabilities

## Impact

- Domänenkern: `startRound`, `vote`, `retractVote`, `reveal`, `view` (verdeckte Karten entfernen).
- Server: Snapshot je Betrachter.
- Web: Kartenauswahl, Abstimmungsstand, Aufdecken.
