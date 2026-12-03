## Why

Haben alle abgestimmt, wartet das Team oft auf den Moderator. Das PRD sieht als nächste Erweiterung ein automatisches Aufdecken vor (Abschnitt „Nächste Erweiterungen“, ändert R3).

## What Changes

- Haben alle Online-Teilnehmenden abgestimmt, läuft ein Countdown von 3 Sekunden, danach wird automatisch aufgedeckt.
- Der Moderator kann den Countdown abbrechen; zieht jemand seine Karte zurück, endet der Countdown.

**Nicht Teil dieses Changes:** einstellbare Countdown-Dauer, Auto-Aufdecken ohne Moderator im Raum.

## Capabilities

### New Capabilities

### Modified Capabilities

- `voting`: Der Hinweis bei vollständiger Abstimmung startet zusätzlich das automatische Aufdecken (R3).

## Impact

- Web: Countdown und Abbrechen im Bereich „Schätzung“ beim Moderator.
- Domänenkern und Server unverändert: Das Aufdecken nutzt den bestehenden Befehl.
